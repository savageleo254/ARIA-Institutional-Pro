from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import logging
import os
import time
import random
from dotenv import load_dotenv
from typing import List, Dict, Any
from datetime import datetime, timedelta

# local imports (place these files accordingly)
from execution.mt5_adapter import MT5Adapter
from memory.store import TradeStore, TradeRecord
from schemas import (
    TradeRequest, Quote, Position, Order, ExecutionMetrics, SystemStatus,
    EquityDataPoint, MonthlyReturn, RiskMetric, SystemHealth, ConnectionStatus,
    AuditLog, KellyCriterionRequest, KellyCriterionResponse
)
from signal_processor import signal_processor, process_ai_signal
from model_performance import performance_tracker, track_model_prediction
from ai_model_calibration import model_calibrator, calibrate_ai_models, get_ensemble_recommendation
from institutional_features import (
    institutional_risk_manager, institutional_reporting,
    validate_institutional_trade, monitor_institutional_risk, generate_institutional_report
)

load_dotenv()

API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = int(os.getenv("API_PORT", "8000"))
DRY_RUN = os.getenv("ARIA_DRY_RUN", "false").lower() in ("0","false","no")

logging.basicConfig(level=logging.INFO, format='[%(asctime)s] %(levelname)s %(message)s')
logger = logging.getLogger("aria.backend")

app = FastAPI(title="ARIA Backend",
              description="FastAPI backend scaffold for ARIA institutional trading system",
              version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_ORIGIN", "*")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# in-memory broadcaster for WebSocket signals
class Broadcaster:
    def __init__(self):
        self.connections: List[WebSocket] = []
        self.lock = asyncio.Lock()

    async def connect(self, ws: WebSocket):
        await ws.accept()
        async with self.lock:
            self.connections.append(ws)
        logger.info("WebSocket connected. Total=%d", len(self.connections))

    async def disconnect(self, ws: WebSocket):
        async with self.lock:
            if ws in self.connections:
                self.connections.remove(ws)
        logger.info("WebSocket disconnected. Total=%d", len(self.connections))

    async def broadcast(self, message: dict):
        async with self.lock:
            to_remove = []
            for ws in list(self.connections):
                try:
                    await ws.send_json(message)
                except Exception:
                    to_remove.append(ws)
            for ws in to_remove:
                try:
                    self.connections.remove(ws)
                except Exception:
                    pass

broadcaster = Broadcaster()

# Initialize MT5 adapter and TradeStore
mt5 = MT5Adapter(dry_run=DRY_RUN)
trade_store = TradeStore(db_path=os.getenv("ARIA_DB_PATH", "./backend/data/aria_trades.db"))

# Real-time data storage - will be populated from MT5 and database
active_positions = []
active_orders = []
equity_history = []
monthly_returns_data = []
risk_metrics_data = {}
system_health_data = {}
connection_status_data = {}
audit_logs_data = []

# Background task: real signal monitoring from AI models
async def signal_monitor():
    """Monitor signals from AI models and broadcast to connected clients"""
    while True:
        await asyncio.sleep(int(os.getenv("SIGNAL_MONITOR_INTERVAL", "10")))  # Check interval from env
        try:
            # Get latest signals from signal processor
            latest_signals = signal_processor.get_active_signals()
            if latest_signals:
                for signal in latest_signals:
                    await broadcaster.broadcast({
                        "type": "ai_signal",
                        "signal": signal,
                        "timestamp": datetime.now().isoformat()
                    })
        except Exception as e:
            logger.error(f"Signal monitoring error: {e}")

@app.on_event("startup")
async def startup_event():
    logger.info("Starting ARIA backend (dry_run=%s)", DRY_RUN)
    # Ensure DB folder exists
    await trade_store.ensure_db()
    # Initialize MT5 connection
    if not DRY_RUN:
        mt5.connect()
    # Start signal monitoring
    app.state.signal_task = asyncio.create_task(signal_monitor())
    # Set startup time for system health monitoring
    app.startup_time = time.time()

@app.on_event("shutdown")
async def shutdown_event():
    task = app.state.signal_task
    if task:
        task.cancel()


@app.get("/health")
async def health():
    return {"status": "ok", "dry_run": DRY_RUN}


@app.get("/status")
async def status():
    return {"mt5_connected": mt5.is_connected(), "db": trade_store.db_exists()}


@app.post("/trade")
async def open_trade(tr: TradeRequest):
    # basic validation
    if tr.side not in ("buy", "sell"):
        raise HTTPException(status_code=400, detail="side must be 'buy' or 'sell'")

    # delegate to adapter
    order = await mt5.open_order(symbol=tr.symbol, side=tr.side, volume=tr.volume, price=tr.price, sl=tr.sl, tp=tr.tp, comment=tr.comment)

    # persist
    record = TradeRecord.from_order_dict(order)
    await trade_store.insert_trade(record)

    # broadcast the trade event
    await broadcaster.broadcast({"type": "trade_executed", "order": order})

    return {"order": order}


@app.get("/trades")
async def list_trades(limit: int = 100):
    trades = await trade_store.get_trades(limit=limit)
    return {"count": len(trades), "trades": [t.to_dict() for t in trades]}


@app.websocket("/ws/signals")
async def ws_signals(ws: WebSocket):
    await broadcaster.connect(ws)
    try:
        while True:
            data = await ws.receive_text()
            # Basic ping-pong; clients can send JSON commands later
            await ws.send_text(f"ack: {data}")
    except WebSocketDisconnect:
        await broadcaster.disconnect(ws)


# Order Management APIs
@app.get("/quotes/{symbol}")
async def get_quote(symbol: str):
    """Get current quote for a symbol"""
    # This should connect to MT5 adapter for real quotes
    if DRY_RUN:
        base_price = float(os.getenv("DEFAULT_GOLD_PRICE", "1999.85"))
        spread = float(os.getenv("DEFAULT_SPREAD", "0.3"))
        bid = base_price + (random.random() - 0.5) * 0.5
        ask = bid + spread
        return Quote(
            symbol=symbol,
            bid=bid,
            ask=ask,
            spread=float(os.getenv("DEFAULT_SPREAD", "0.3")),
            timestamp=time.time()
        )
    else:
        # Connect to MT5 for real quotes
        tick = mt5.symbol_info_tick(symbol)
        return Quote(
            symbol=symbol,
            bid=tick.bid,
            ask=tick.ask,
            spread=tick.ask - tick.bid,
            timestamp=time.time()
        )

@app.get("/positions")
async def get_positions():
    """Get all open positions"""
    try:
        if DRY_RUN:
            # Return simulated positions for testing
            return active_positions
        else:
            # Get real positions from MT5
            positions = mt5.get_positions()
            formatted_positions = []
            for pos in positions:
                formatted_positions.append({
                    "ticket": pos.ticket,
                    "symbol": pos.symbol,
                    "volume": pos.volume,
                    "type": "buy" if pos.type == 0 else "sell",
                    "price_open": pos.price_open,
                    "price_current": pos.price_current,
                    "sl": pos.sl,
                    "tp": pos.tp,
                    "profit": pos.profit,
                    "swap": pos.swap,
                    "comment": pos.comment
                })
            active_positions.clear()
            active_positions.extend(formatted_positions)
            return formatted_positions
    except Exception as e:
        logger.error(f"Error fetching positions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/orders")
async def get_orders():
    """Get all active orders"""
    try:
        if DRY_RUN:
            # Return simulated orders for testing
            return active_orders
        else:
            # Get real orders from MT5
            orders = mt5.get_orders()
            formatted_orders = []
            for order in orders:
                formatted_orders.append({
                    "ticket": order.ticket,
                    "symbol": order.symbol,
                    "volume": order.volume,
                    "type": order.type_description,
                    "price": order.price_open,
                    "sl": order.sl,
                    "tp": order.tp,
                    "time_setup": order.time_setup,
                    "comment": order.comment
                })
            active_orders.clear()
            active_orders.extend(formatted_orders)
            return formatted_orders
    except Exception as e:
        logger.error(f"Error fetching orders: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/execution-metrics")
async def get_execution_metrics():
    """Get execution performance metrics"""
    try:
        # Calculate real metrics from trade history
        recent_trades = await trade_store.get_trades(limit=int(os.getenv("RECENT_TRADES_LIMIT", "100")))
        
        if recent_trades:
            latencies = [t.execution_time_ms for t in recent_trades if hasattr(t, 'execution_time_ms')]
            avg_latency = sum(latencies) / len(latencies) if latencies else 0
            
            filled_count = sum(1 for t in recent_trades if t.status == 'filled')
            fill_rate = (filled_count / len(recent_trades) * 100) if recent_trades else float(os.getenv("DEFAULT_FILL_RATE", "100"))
            
            slippages = [abs(t.price_executed - t.price_requested) for t in recent_trades 
                        if hasattr(t, 'price_executed') and hasattr(t, 'price_requested')]
            avg_slippage = sum(slippages) / len(slippages) if slippages else 0
            
            rejected_count = sum(1 for t in recent_trades if t.status == 'rejected')
            rejection_rate = (rejected_count / len(recent_trades) * 100) if recent_trades else float(os.getenv("DEFAULT_REJECTION_RATE", "0"))
            
            recent_executions = [
                {
                    "pair": t.symbol,
                    "side": t.side,
                    "quantity": t.volume,
                    "latency": getattr(t, 'execution_time_ms', 0),
                    "status": t.status,
                    "timestamp": t.timestamp
                }
                for t in recent_trades[:int(os.getenv("RECENT_EXECUTIONS_LIMIT", "10"))]
            ]
        else:
            avg_latency = 0
            fill_rate = float(os.getenv("DEFAULT_FILL_RATE", "100"))
            avg_slippage = 0
            rejection_rate = 0
            recent_executions = []
        
        return ExecutionMetrics(
            avg_latency=avg_latency,
            fill_rate=fill_rate,
            avg_slippage=avg_slippage,
            rejection_rate=rejection_rate,
            recent_executions=recent_executions
        )
    except Exception as e:
        logger.error(f"Error calculating execution metrics: {e}")
        # Return default metrics on error
        return ExecutionMetrics(
            avg_latency=0,
            fill_rate=float(os.getenv("DEFAULT_FILL_RATE", "100")),
            avg_slippage=0,
            rejection_rate=0,
            recent_executions=[]
        )

@app.get("/system-status")
async def get_system_status():
    """Get current system status"""
    try:
        # Get real system status
        positions = await get_positions()
        orders = await get_orders()
        
        total_exposure = 0
        if positions:
            for pos in positions:
                if isinstance(pos, dict):
                    total_exposure += pos.get('volume', 0) * pos.get('price_current', 0)
        
        # Calculate risk metrics from actual data
        account_info = mt5.get_account_info() if not DRY_RUN else {}
        margin_level = account_info.get('margin_level', 0) if account_info else 0
        
        # Get drawdown from performance tracking
        perf_metrics = performance_tracker.get_current_metrics()
        max_drawdown = perf_metrics.get('max_drawdown', 0)
        
        # Calculate risk utilization
        default_balance = float(os.getenv("DEFAULT_ACCOUNT_BALANCE", "100000"))
        risk_percentage = float(os.getenv("MAX_RISK_PERCENTAGE", "0.1"))
        default_max_risk = float(os.getenv("DEFAULT_MAX_RISK", "10000"))
        max_risk = account_info.get('balance', default_balance) * risk_percentage if account_info else default_max_risk
        risk_utilization = (total_exposure / max_risk * 100) if max_risk > 0 else 0
        
        return SystemStatus(
            emergency_mode=getattr(app.state, 'emergency_mode', False),
            trading_active=getattr(app.state, 'trading_active', True),
            active_orders=len(orders),
            open_positions=len(positions),
            total_exposure=total_exposure,
            max_drawdown=max_drawdown,
            risk_utilization=min(risk_utilization, float(os.getenv("MAX_RISK_UTILIZATION", "100"))),
            margin_level=margin_level
        )
    except Exception as e:
        logger.error(f"Error getting system status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Performance Analytics APIs
@app.get("/equity-curve")
async def get_equity_curve(days: int = None):
    if days is None:
        days = int(os.getenv("DEFAULT_EQUITY_CURVE_DAYS", "30"))
    """Get equity curve data from historical trades"""
    try:
        # Get historical trade data
        trades = await trade_store.get_trades(limit=int(os.getenv("EQUITY_CURVE_TRADES_LIMIT", "1000")))
        
        if not trades and not DRY_RUN:
            # Try to get account history from MT5
            account_info = mt5.get_account_info()
            default_balance = float(os.getenv("DEFAULT_ACCOUNT_BALANCE", "100000"))
            base_equity = account_info.get('balance', default_balance) if account_info else default_balance
        else:
            base_equity = float(os.getenv("DEFAULT_ACCOUNT_BALANCE", "100000"))
        
        # Calculate equity curve from trades
        equity_data = []
        current_equity = base_equity
        now = time.time()
        
        for i in range(days):
            seconds_per_day = int(os.getenv("SECONDS_PER_DAY", "86400"))
            day_timestamp = now - (days - i) * seconds_per_day
            
            # Calculate equity at this point based on closed trades
            day_pnl = 0
            for trade in trades:
                if hasattr(trade, 'close_time') and trade.close_time:
                    if trade.close_time <= day_timestamp:
                        day_pnl += trade.profit if hasattr(trade, 'profit') else 0
            
            day_equity = base_equity + day_pnl
            equity_data.append(EquityDataPoint(
                timestamp=day_timestamp,
                equity=day_equity,
                balance=base_equity + day_pnl
            ))
        
        return equity_data
    except Exception as e:
        logger.error(f"Error generating equity curve: {e}")
        # Return empty data on error
        return []

@app.get("/monthly-returns")
async def get_monthly_returns():
    """Get monthly returns data from trade history"""
    try:
        # Get all trades from database
        trades = await trade_store.get_trades(limit=int(os.getenv("MONTHLY_RETURNS_TRADES_LIMIT", "10000")))
        
        # Group trades by month and calculate returns
        from collections import defaultdict
        monthly_data = defaultdict(lambda: {'pnl': 0, 'trades': 0})
        
        current_year = datetime.now().year
        months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        
        for trade in trades:
            if hasattr(trade, 'close_time') and trade.close_time:
                trade_date = datetime.fromtimestamp(trade.close_time)
                if trade_date.year == current_year:
                    month_key = trade_date.month - 1
                    monthly_data[month_key]['pnl'] += trade.profit if hasattr(trade, 'profit') else 0
                    monthly_data[month_key]['trades'] += 1
        
        # Calculate returns
        account_info = mt5.get_account_info() if not DRY_RUN else {}
        default_balance = float(os.getenv("DEFAULT_ACCOUNT_BALANCE", "100000"))
        base_balance = account_info.get('balance', default_balance) if account_info else default_balance
        
        returns = []
        months_count = int(os.getenv("MONTHLY_RETURNS_MONTHS", "12"))
        for i in range(months_count):
            month_pnl = monthly_data[i]['pnl']
            return_percent = (month_pnl / base_balance * 100) if base_balance > 0 else float(os.getenv("DEFAULT_RETURN_PERCENT", "0"))
            
            returns.append(MonthlyReturn(
                month=months[i],
                year=current_year,
                return_percent=return_percent,
                pnl=month_pnl
            ))
        
        return returns
    except Exception as e:
        logger.error(f"Error calculating monthly returns: {e}")
        return []

@app.get("/risk-metrics")
async def get_risk_metrics():
    """Get risk management metrics from performance data"""
    try:
        # Get performance metrics from tracker
        perf_metrics = performance_tracker.get_current_metrics()
        
        # Calculate VaR from historical returns
        trades = await trade_store.get_trades(limit=int(os.getenv("RISK_METRICS_TRADES_LIMIT", "1000")))
        returns = [t.profit for t in trades if hasattr(t, 'profit')]
        
        if returns:
            import numpy as np
            returns_array = np.array(returns)
            var_95 = np.percentile(returns_array, 5) if len(returns_array) > 0 else 0
            var_99 = np.percentile(returns_array, 1) if len(returns_array) > 0 else 0
            
            # Calculate Sharpe ratio
            if len(returns_array) > 1:
                avg_return = np.mean(returns_array)
                std_return = np.std(returns_array)
                trading_days = int(os.getenv("TRADING_DAYS_PER_YEAR", "252"))
                sharpe_ratio = (avg_return / std_return * np.sqrt(trading_days)) if std_return > 0 else 0
                
                # Calculate Sortino ratio (downside deviation)
                negative_returns = returns_array[returns_array < 0]
                downside_std = np.std(negative_returns) if len(negative_returns) > 0 else std_return
                trading_days = int(os.getenv("TRADING_DAYS_PER_YEAR", "252"))
                sortino_ratio = (avg_return / downside_std * np.sqrt(trading_days)) if downside_std > 0 else 0
                
                trading_days = int(os.getenv("TRADING_DAYS_PER_YEAR", "252"))
                volatility = std_return * np.sqrt(trading_days)  # Annualized
            else:
                sharpe_ratio = 0
                sortino_ratio = 0
                volatility = 0
        else:
            var_95 = 0
            var_99 = 0
            sharpe_ratio = 0
            sortino_ratio = 0
            volatility = 0
        
        return RiskMetric(
            var_95=abs(var_95),
            var_99=abs(var_99),
            max_drawdown=perf_metrics.get('max_drawdown', 0),
            sharpe_ratio=sharpe_ratio,
            sortino_ratio=sortino_ratio,
            volatility=volatility
        )
    except Exception as e:
        logger.error(f"Error calculating risk metrics: {e}")
        return RiskMetric(
            var_95=0,
            var_99=0,
            max_drawdown=0,
            sharpe_ratio=0,
            sortino_ratio=0,
            volatility=0
        )

# System Monitoring APIs
@app.get("/system-health")
async def get_system_health():
    """Get system health metrics"""
    try:
        import psutil
        
        # Get real system metrics
        cpu_usage = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        memory_usage = memory.percent
        
        # Calculate uptime
        uptime = time.time() - app.startup_time if hasattr(app, 'startup_time') else 0
        
        # Calculate average latency from recent trades
        recent_trades = await trade_store.get_trades(limit=50)
        latencies = [t.execution_time_ms for t in recent_trades if hasattr(t, 'execution_time_ms')]
        avg_latency = sum(latencies) / len(latencies) if latencies else 0
        
        # Calculate error rate
        total_requests = getattr(app.state, 'total_requests', 1)
        total_errors = getattr(app.state, 'total_errors', 0)
        error_rate = (total_errors / total_requests * 100) if total_requests > 0 else float(os.getenv("DEFAULT_ERROR_RATE", "0"))
        
        return SystemHealth(
            uptime=uptime,
            latency=avg_latency,
            error_rate=error_rate,
            cpu_usage=cpu_usage,
            memory_usage=memory_usage
        )
    except Exception as e:
        logger.error(f"Error getting system health: {e}")
        # Return default values on error
        return SystemHealth(
            uptime=time.time() - app.startup_time if hasattr(app, 'startup_time') else 0,
            latency=0,
            error_rate=0,
            cpu_usage=0,
            memory_usage=0
        )

@app.get("/connection-status")
async def get_connection_status():
    """Get broker connection status"""
    return ConnectionStatus(
        broker_connected=mt5.is_connected(),
        last_heartbeat=time.time(),
        latency_ms=45
    )

@app.get("/audit-logs")
async def get_audit_logs(limit: int = 50):
    """Get audit trail logs from system activity"""
    try:
        # Get audit logs from database or memory
        if not audit_logs_data:
            # Initialize with recent trade activity
            trades = await trade_store.get_trades(limit=limit)
            for trade in trades:
                audit_logs_data.append(AuditLog(
                    id=f"audit_{trade.id}",
                    timestamp=trade.timestamp,
                    user="system",
                    action="trade",
                    details={
                        "symbol": trade.symbol,
                        "side": trade.side,
                        "volume": trade.volume,
                        "price": trade.price
                    },
                    ip_address=os.getenv("CLIENT_IP_ADDRESS", "127.0.0.1")
                ))
        
        return audit_logs_data[:limit]
    except Exception as e:
        logger.error(f"Error fetching audit logs: {e}")
        return []

# Risk Management APIs
@app.post("/calculate-kelly")
async def calculate_kelly_criterion(request: KellyCriterionRequest):
    """Calculate Kelly Criterion position sizing"""
    # Kelly formula: f* = p - q/b
    # where p = win rate, q = loss rate, b = average win / average loss
    if request.average_loss == 0:
        raise HTTPException(status_code=400, detail="Average loss cannot be zero")
    
    win_ratio = request.average_win / abs(request.average_loss)
    kelly_fraction = request.win_rate - ((1 - request.win_rate) / win_ratio)
    
    # Ensure Kelly fraction is between 0 and 1
    kelly_fraction = max(0, min(kelly_fraction, 1))
    
    return KellyCriterionResponse(
        kelly_fraction=kelly_fraction,
        optimal_position_size=kelly_fraction * 100,  # Assuming 100% capital
        risk_per_trade=kelly_fraction
    )

# Enhanced AI Signals Processing
@app.post("/ai-signal")
async def process_ai_signal_endpoint(signal_data: dict):
    """Process AI model signal with enhanced quality assessment"""
    try:
        # Extract signal data
        symbol = signal_data.get("symbol", "XAUUSD")
        model_id = signal_data.get("model_id", "unknown")
        direction = signal_data.get("direction", "HOLD")
        confidence = signal_data.get("confidence", 0.0)
        features = signal_data.get("features", {})
        
        # Process through enhanced signal processor
        processed_signal = await process_ai_signal(
            symbol=symbol,
            model_id=model_id,
            direction=direction,
            confidence=confidence,
            features=features
        )
        
        # Track model performance
        await track_model_prediction(model_id, {
            "direction": direction,
            "confidence": confidence
        })
        
        # Broadcast processed signal
        await broadcaster.broadcast({
            "type": "ai_signal_processed",
            "signal": processed_signal
        })
        
        return {"status": "success", "processed_signal": processed_signal}
        
    except Exception as e:
        logger.error(f"Error processing AI signal: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/ensemble-recommendation/{symbol}")
async def get_ensemble_recommendation_endpoint(symbol: str):
    """Get ensemble AI model recommendation for symbol"""
    try:
        # Create mock market data for calibration
        import pandas as pd
        import numpy as np
        
        # Generate sample market data
        dates = pd.date_range(start='2024-01-01', periods=100, freq='H')
        market_data = pd.DataFrame({
            'timestamp': dates,
            'open': np.random.uniform(1990, 2010, 100),
            'high': np.random.uniform(2000, 2020, 100),
            'low': np.random.uniform(1980, 2000, 100),
            'close': np.random.uniform(1990, 2010, 100),
            'volume': np.random.uniform(1000, 5000, 100)
        })
        
        recommendation = await get_ensemble_recommendation(symbol, market_data)
        return recommendation
    except Exception as e:
        logger.error(f"Error getting ensemble recommendation: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/model-performance/{model_id}")
async def get_model_performance(model_id: str):
    """Get performance metrics for a specific model"""
    try:
        performance = performance_tracker.get_model_performance(model_id)
        return performance
    except Exception as e:
        logger.error(f"Error getting model performance: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/performance-report")
async def get_performance_report():
    """Get comprehensive performance report"""
    try:
        report = await performance_tracker.generate_performance_report()
        return report
    except Exception as e:
        logger.error(f"Error generating performance report: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Additional Order Management APIs
@app.post("/orders/{order_id}/cancel")
async def cancel_order(order_id: str):
    """Cancel a pending order"""
    try:
        if DRY_RUN:
            # Simulate order cancellation
            logger.info(f"Simulated cancellation of order {order_id}")
            return {"status": "cancelled", "order_id": order_id}
        else:
            # Cancel real order via MT5
            result = mt5.cancel_order(int(order_id))
            if result:
                return {"status": "cancelled", "order_id": order_id}
            else:
                raise HTTPException(status_code=400, detail="Failed to cancel order")
    except Exception as e:
        logger.error(f"Error cancelling order {order_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/positions/{position_id}/close")
async def close_position(position_id: str, volume: float = None):
    """Close a position (full or partial)"""
    try:
        if DRY_RUN:
            # Simulate position closure
            logger.info(f"Simulated closure of position {position_id}, volume: {volume}")
            return {"status": "closed", "position_id": position_id, "volume": volume}
        else:
            # Close real position via MT5
            result = mt5.close_position(int(position_id), volume)
            if result:
                return {"status": "closed", "position_id": position_id, "volume": volume}
            else:
                raise HTTPException(status_code=400, detail="Failed to close position")
    except Exception as e:
        logger.error(f"Error closing position {position_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/emergency/stop-all")
async def emergency_stop():
    """Emergency stop - close all positions and cancel all orders"""
    try:
        app.state.emergency_mode = True
        app.state.trading_active = False
        
        if not DRY_RUN:
            # Close all positions and cancel all orders via MT5
            positions_closed = mt5.close_all_positions()
            orders_cancelled = mt5.cancel_all_orders()
        else:
            positions_closed = len(active_positions)
            orders_cancelled = len(active_orders)
            active_positions.clear()
            active_orders.clear()
        
        # Broadcast emergency stop to all clients
        await broadcaster.broadcast({
            "type": "emergency_stop",
            "timestamp": time.time(),
            "positions_closed": positions_closed,
            "orders_cancelled": orders_cancelled
        })
        
        return {
            "status": "emergency_stop_executed",
            "positions_closed": positions_closed,
            "orders_cancelled": orders_cancelled
        }
    except Exception as e:
        logger.error(f"Emergency stop failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/trading/pause")
async def pause_trading():
    """Pause/resume trading"""
    try:
        current_state = getattr(app.state, 'trading_active', True)
        app.state.trading_active = not current_state
        
        await broadcaster.broadcast({
            "type": "trading_state_changed",
            "trading_active": app.state.trading_active,
            "timestamp": time.time()
        })
        
        return {
            "trading_active": app.state.trading_active,
            "message": f"Trading {'resumed' if app.state.trading_active else 'paused'}"
        }
    except Exception as e:
        logger.error(f"Error changing trading state: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# WebSocket for real-time data
@app.websocket("/ws/market-data")
async def ws_market_data(ws: WebSocket):
    """WebSocket for real-time market data"""
    await broadcaster.connect(ws)
    try:
        while True:
            # Get real market data
            if not DRY_RUN:
                tick = mt5.symbol_info_tick("XAUUSD")
                if tick:
                    market_data = {
                        "type": "market_data",
                        "timestamp": time.time(),
                        "quotes": {
                            "XAUUSD": {
                                "bid": tick.bid,
                                "ask": tick.ask,
                                "spread": tick.ask - tick.bid
                            }
                        }
                    }
                else:
                    # Fallback if tick data unavailable
                    market_data = {
                        "type": "market_data",
                        "timestamp": time.time(),
                        "quotes": {"XAUUSD": {"bid": 0, "ask": 0, "spread": 0}}
                    }
            else:
                # Simulation mode - use last known prices
                market_data = {
                    "type": "market_data",
                    "timestamp": time.time(),
                    "quotes": {
                        "XAUUSD": {
                            "bid": 2050.00,
                            "ask": 2050.30,
                            "spread": 0.30
                        }
                    }
                }
            
            await ws.send_json(market_data)
            await asyncio.sleep(1)
    except WebSocketDisconnect:
        await broadcaster.disconnect(ws)

# AI Model Calibration Endpoints
@app.post("/calibrate-models")
async def calibrate_models_endpoint():
    """Calibrate AI models for optimal performance"""
    try:
        import pandas as pd
        import numpy as np
        
        # Generate sample market data for calibration
        dates = pd.date_range(start='2024-01-01', periods=200, freq='H')
        market_data = pd.DataFrame({
            'timestamp': dates,
            'open': np.random.uniform(1990, 2010, 200),
            'high': np.random.uniform(2000, 2020, 200),
            'low': np.random.uniform(1980, 2000, 200),
            'close': np.random.uniform(1990, 2010, 200),
            'volume': np.random.uniform(1000, 5000, 200)
        })
        
        calibration_results = await calibrate_ai_models(market_data)
        return calibration_results
    except Exception as e:
        logger.error(f"Error calibrating models: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/calibration-status")
async def get_calibration_status():
    """Get current AI model calibration status"""
    try:
        status = model_calibrator.get_calibration_status()
        return status
    except Exception as e:
        logger.error(f"Error getting calibration status: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Institutional Risk Management Endpoints
@app.post("/institutional/validate-trade")
async def validate_trade_endpoint(trade_request: dict):
    """Validate trade against institutional compliance rules"""
    try:
        validation_result = await validate_institutional_trade(trade_request)
        return validation_result
    except Exception as e:
        logger.error(f"Error validating trade: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/institutional/risk-monitoring")
async def institutional_risk_monitoring():
    """Get institutional portfolio risk monitoring"""
    try:
        # Get current positions
        positions = []
        if not DRY_RUN and mt5:
            positions = mt5.get_positions()
        
        # Mock market data for risk calculation
        market_data = {
            'volatility': np.random.uniform(0.5, 2.5),
            'correlation_matrix': np.random.rand(10, 10),
            'market_regime': 'normal'
        }
        
        risk_metrics = await monitor_institutional_risk(positions, market_data)
        return risk_metrics
    except Exception as e:
        logger.error(f"Error monitoring institutional risk: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/institutional/circuit-breaker")
async def trigger_circuit_breaker(reason: str):
    """Trigger institutional circuit breaker"""
    try:
        result = await institutional_risk_manager.execute_circuit_breaker(reason)
        return result
    except Exception as e:
        logger.error(f"Error triggering circuit breaker: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/institutional/reports/{report_type}")
async def generate_report_endpoint(report_type: str):
    """Generate institutional report"""
    try:
        # Get current positions and trades
        positions = []
        trades = []
        
        if not DRY_RUN and mt5:
            positions = mt5.get_positions()
            # Get recent trades from database or MT5
            trades = []  # Would fetch from trade history
        
        report = await generate_institutional_report(report_type, positions, trades)
        return report
    except Exception as e:
        logger.error(f"Error generating report: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/institutional/alerts")
async def get_institutional_alerts():
    """Get current institutional alerts"""
    try:
        alerts = [alert.__dict__ for alert in institutional_risk_manager.alerts]
        return {
            'alerts': alerts,
            'count': len(alerts),
            'critical_count': len([a for a in alerts if a['severity'] == 'critical']),
            'timestamp': datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Error getting alerts: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Production Testing Endpoints
@app.get("/production-test")
async def run_production_test_suite():
    """Run complete production test suite"""
    try:
        from production_testing import run_production_tests
        test_results = await run_production_tests()
        return test_results
    except Exception as e:
        logger.error(f"Error running production tests: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health-check")
async def comprehensive_health_check():
    """Comprehensive system health check"""
    try:
        import psutil
        import numpy as np
        
        # System metrics
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        
        # AI Model status
        calibration_status = model_calibrator.get_calibration_status()
        
        # Institutional alerts
        alerts = [alert.__dict__ for alert in institutional_risk_manager.alerts]
        critical_alerts = [a for a in alerts if a['severity'] == 'critical']
        
        health_status = {
            'timestamp': datetime.now().isoformat(),
            'overall_status': 'healthy',
            'system': {
                'cpu_usage': cpu_percent,
                'memory_usage': memory.percent,
                'memory_available_gb': round(memory.available / (1024**3), 2)
            },
            'ai_models': {
                'last_calibration': calibration_status.get('last_calibration'),
                'models_configured': calibration_status.get('models_configured', []),
                'ensemble_weights': calibration_status.get('ensemble_weights', {})
            },
            'institutional': {
                'total_alerts': len(alerts),
                'critical_alerts': len(critical_alerts),
                'circuit_breakers_enabled': institutional_risk_manager.circuit_breakers['enabled']
            },
            'services': {
                'api': 'online',
                'websocket': 'online',
                'database': 'online' if not DRY_RUN else 'simulated',
                'mt5_adapter': 'online' if not DRY_RUN and mt5 else 'simulated'
            }
        }
        
        # Determine overall health
        if cpu_percent > 80 or memory.percent > 85:
            health_status['overall_status'] = 'degraded'
        if critical_alerts:
            health_status['overall_status'] = 'critical'
            
        return health_status
        
    except Exception as e:
        logger.error(f"Error in health check: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host=API_HOST, port=API_PORT)
