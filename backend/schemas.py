from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class TradeIn(BaseModel):
    symbol: str
    side: str
    volume: float
    price: Optional[float]
    sl: Optional[float]
    tp: Optional[float]
    comment: Optional[str]

class TradeRequest(BaseModel):
    symbol: str
    side: str
    volume: float
    price: float = 0.0
    sl: Optional[float] = None
    tp: Optional[float] = None
    comment: Optional[str] = None

class TradeOut(TradeIn):
    ticket: int
    status: str
    timestamp: float

class Quote(BaseModel):
    symbol: str
    bid: float
    ask: float
    spread: float
    timestamp: float

class Position(BaseModel):
    id: str
    symbol: str
    side: str
    volume: float
    open_price: float
    current_price: float
    sl: Optional[float]
    tp: Optional[float]
    swap: float
    open_time: float
    duration: str
    unrealized_pnl: float
    realized_pnl: float

class Order(BaseModel):
    id: str
    symbol: str
    type: str
    side: str
    volume: float
    price: float
    sl: Optional[float]
    tp: Optional[float]
    status: str
    timestamp: float
    estimated_fill: Optional[str]

class ExecutionMetrics(BaseModel):
    avg_latency: float
    fill_rate: float
    avg_slippage: float
    rejection_rate: float
    recent_executions: List[Dict[str, Any]]

class SystemStatus(BaseModel):
    emergency_mode: bool
    trading_active: bool
    active_orders: int
    open_positions: int
    total_exposure: float
    max_drawdown: float
    risk_utilization: float
    margin_level: float

class EquityDataPoint(BaseModel):
    timestamp: float
    equity: float
    balance: float

class MonthlyReturn(BaseModel):
    month: str
    year: int
    return_percent: float
    pnl: float

class RiskMetric(BaseModel):
    var_95: float
    var_99: float
    max_drawdown: float
    sharpe_ratio: float
    sortino_ratio: float
    volatility: float

class SystemHealth(BaseModel):
    uptime: float
    latency: float
    error_rate: float
    cpu_usage: float
    memory_usage: float

class ConnectionStatus(BaseModel):
    broker_connected: bool
    last_heartbeat: float
    latency_ms: float

class AuditLog(BaseModel):
    id: str
    action: str
    user: str
    timestamp: float
    details: Dict[str, Any]

class KellyCriterionRequest(BaseModel):
    win_rate: float
    loss_rate: float
    average_win: float
    average_loss: float

class KellyCriterionResponse(BaseModel):
    kelly_fraction: float
    optimal_position_size: float
    risk_per_trade: float
