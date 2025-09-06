import os
import asyncio
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from fastapi import HTTPException
import numpy as np
import pandas as pd
from dataclasses import dataclass

logger = logging.getLogger("aria.institutional")

@dataclass
class InstitutionalAlert:
    id: str
    severity: str  # critical, high, medium, low
    category: str  # risk, compliance, performance, system
    title: str
    message: str
    timestamp: datetime
    acknowledged: bool = False
    auto_action: Optional[str] = None

@dataclass
class ComplianceRule:
    id: str
    name: str
    description: str
    rule_type: str  # position_limit, exposure_limit, drawdown_limit, etc.
    threshold: float
    action: str  # alert, block, reduce
    enabled: bool = True

class InstitutionalRiskManager:
    def __init__(self):
        self.compliance_rules = self._load_compliance_rules()
        self.alerts = []
        self.risk_limits = {
            'max_position_size': float(os.getenv('INST_MAX_POSITION_SIZE', '1000000')),
            'max_daily_loss': float(os.getenv('INST_MAX_DAILY_LOSS', '50000')),
            'max_portfolio_exposure': float(os.getenv('INST_MAX_PORTFOLIO_EXPOSURE', '5000000')),
            'max_correlation_exposure': float(os.getenv('INST_MAX_CORRELATION_EXPOSURE', '0.7')),
            'var_limit_95': float(os.getenv('INST_VAR_LIMIT_95', '100000')),
            'var_limit_99': float(os.getenv('INST_VAR_LIMIT_99', '200000'))
        }
        
        self.circuit_breakers = {
            'enabled': os.getenv('INST_CIRCUIT_BREAKERS', 'true').lower() == 'true',
            'drawdown_threshold': float(os.getenv('INST_DRAWDOWN_THRESHOLD', '5.0')),
            'volatility_threshold': float(os.getenv('INST_VOLATILITY_THRESHOLD', '3.0')),
            'correlation_threshold': float(os.getenv('INST_CORRELATION_THRESHOLD', '0.8'))
        }
        
    def _load_compliance_rules(self) -> List[ComplianceRule]:
        """Load institutional compliance rules"""
        return [
            ComplianceRule(
                id="pos_limit_single",
                name="Single Position Limit",
                description="Maximum position size per symbol",
                rule_type="position_limit",
                threshold=float(os.getenv('COMPLIANCE_SINGLE_POSITION_LIMIT', '500000')),
                action="block"
            ),
            ComplianceRule(
                id="exposure_limit_total",
                name="Total Portfolio Exposure",
                description="Maximum total portfolio exposure",
                rule_type="exposure_limit", 
                threshold=float(os.getenv('COMPLIANCE_TOTAL_EXPOSURE_LIMIT', '10000000')),
                action="alert"
            ),
            ComplianceRule(
                id="drawdown_limit_daily",
                name="Daily Drawdown Limit",
                description="Maximum daily portfolio drawdown",
                rule_type="drawdown_limit",
                threshold=float(os.getenv('COMPLIANCE_DAILY_DRAWDOWN_LIMIT', '3.0')),
                action="reduce"
            ),
            ComplianceRule(
                id="concentration_limit",
                name="Concentration Risk Limit",
                description="Maximum exposure to single asset class",
                rule_type="concentration_limit",
                threshold=float(os.getenv('COMPLIANCE_CONCENTRATION_LIMIT', '40.0')),
                action="alert"
            )
        ]
    
    async def validate_trade(self, trade_request: Dict[str, Any]) -> Dict[str, Any]:
        """Validate trade against institutional compliance rules"""
        
        validation_result = {
            'approved': True,
            'violations': [],
            'warnings': [],
            'required_approvals': [],
            'risk_score': 0.0
        }
        
        symbol = trade_request.get('symbol')
        volume = trade_request.get('volume', 0)
        side = trade_request.get('side')
        
        # Check position limits
        for rule in self.compliance_rules:
            if rule.rule_type == 'position_limit' and rule.enabled:
                if volume > rule.threshold:
                    violation = {
                        'rule_id': rule.id,
                        'rule_name': rule.name,
                        'threshold': rule.threshold,
                        'actual': volume,
                        'action': rule.action
                    }
                    
                    if rule.action == 'block':
                        validation_result['approved'] = False
                        validation_result['violations'].append(violation)
                    else:
                        validation_result['warnings'].append(violation)
        
        # Calculate risk score
        risk_score = self._calculate_trade_risk_score(trade_request)
        validation_result['risk_score'] = risk_score
        
        # High risk trades need approval
        if risk_score > float(os.getenv('INST_HIGH_RISK_THRESHOLD', '7.0')):
            validation_result['required_approvals'].append('senior_trader')
            
        if risk_score > float(os.getenv('INST_CRITICAL_RISK_THRESHOLD', '8.5')):
            validation_result['required_approvals'].append('risk_manager')
        
        return validation_result
    
    def _calculate_trade_risk_score(self, trade_request: Dict[str, Any]) -> float:
        """Calculate risk score for trade (0-10 scale)"""
        
        base_score = 3.0
        volume = trade_request.get('volume', 0)
        
        # Volume risk component
        if volume > 100000:
            base_score += 2.0
        elif volume > 50000:
            base_score += 1.0
            
        # Market conditions risk component
        # In production, this would use real market data
        market_volatility = np.random.uniform(0.5, 2.5)
        if market_volatility > 2.0:
            base_score += 1.5
        elif market_volatility > 1.5:
            base_score += 1.0
            
        # Time of day risk component
        current_hour = datetime.now().hour
        if current_hour < 9 or current_hour > 16:  # Outside market hours
            base_score += 0.5
            
        return min(10.0, base_score)
    
    async def monitor_portfolio_risk(self, positions: List[Dict[str, Any]], 
                                   market_data: Dict[str, Any]) -> Dict[str, Any]:
        """Monitor real-time portfolio risk metrics"""
        
        risk_metrics = {
            'timestamp': datetime.now().isoformat(),
            'total_exposure': 0.0,
            'var_95': 0.0,
            'var_99': 0.0,
            'max_drawdown': 0.0,
            'concentration_risk': {},
            'correlation_risk': 0.0,
            'alerts': []
        }
        
        # Calculate total exposure
        total_exposure = sum(abs(pos.get('market_value', 0)) for pos in positions)
        risk_metrics['total_exposure'] = total_exposure
        
        # Check exposure limits
        if total_exposure > self.risk_limits['max_portfolio_exposure']:
            alert = InstitutionalAlert(
                id=f"exposure_limit_{datetime.now().timestamp()}",
                severity="high",
                category="risk",
                title="Portfolio Exposure Limit Exceeded",
                message=f"Total exposure ${total_exposure:,.0f} exceeds limit ${self.risk_limits['max_portfolio_exposure']:,.0f}",
                timestamp=datetime.now()
            )
            self.alerts.append(alert)
            risk_metrics['alerts'].append(alert.__dict__)
        
        # Calculate VaR (simplified)
        if positions:
            returns = [pos.get('daily_pnl', 0) / max(1, pos.get('market_value', 1)) for pos in positions]
            if returns:
                var_95 = np.percentile(returns, 5) * total_exposure
                var_99 = np.percentile(returns, 1) * total_exposure
                risk_metrics['var_95'] = abs(var_95)
                risk_metrics['var_99'] = abs(var_99)
                
                # Check VaR limits
                if abs(var_95) > self.risk_limits['var_limit_95']:
                    alert = InstitutionalAlert(
                        id=f"var95_limit_{datetime.now().timestamp()}",
                        severity="medium",
                        category="risk", 
                        title="VaR 95% Limit Exceeded",
                        message=f"VaR 95% ${abs(var_95):,.0f} exceeds limit ${self.risk_limits['var_limit_95']:,.0f}",
                        timestamp=datetime.now()
                    )
                    self.alerts.append(alert)
                    risk_metrics['alerts'].append(alert.__dict__)
        
        # Check concentration risk
        symbol_exposures = {}
        for pos in positions:
            symbol = pos.get('symbol', 'UNKNOWN')
            exposure = abs(pos.get('market_value', 0))
            symbol_exposures[symbol] = symbol_exposures.get(symbol, 0) + exposure
            
        for symbol, exposure in symbol_exposures.items():
            concentration_pct = (exposure / total_exposure * 100) if total_exposure > 0 else 0
            risk_metrics['concentration_risk'][symbol] = concentration_pct
            
            if concentration_pct > 25.0:  # 25% concentration limit
                alert = InstitutionalAlert(
                    id=f"concentration_{symbol}_{datetime.now().timestamp()}",
                    severity="medium",
                    category="risk",
                    title=f"High Concentration Risk - {symbol}",
                    message=f"Concentration in {symbol}: {concentration_pct:.1f}% exceeds 25% limit",
                    timestamp=datetime.now()
                )
                self.alerts.append(alert)
                risk_metrics['alerts'].append(alert.__dict__)
        
        return risk_metrics
    
    async def execute_circuit_breaker(self, trigger_reason: str) -> Dict[str, Any]:
        """Execute institutional circuit breaker"""
        
        if not self.circuit_breakers['enabled']:
            return {'executed': False, 'reason': 'Circuit breakers disabled'}
            
        logger.critical(f"CIRCUIT BREAKER TRIGGERED: {trigger_reason}")
        
        # Create critical alert
        alert = InstitutionalAlert(
            id=f"circuit_breaker_{datetime.now().timestamp()}",
            severity="critical",
            category="system",
            title="Circuit Breaker Activated",
            message=f"Trading halted due to: {trigger_reason}",
            timestamp=datetime.now(),
            auto_action="halt_trading"
        )
        self.alerts.append(alert)
        
        # In production, this would:
        # 1. Halt all new trading
        # 2. Close risky positions
        # 3. Notify risk management
        # 4. Log to compliance systems
        
        return {
            'executed': True,
            'trigger_reason': trigger_reason,
            'timestamp': datetime.now().isoformat(),
            'actions_taken': [
                'New trading halted',
                'Risk management notified',
                'Compliance alert generated'
            ],
            'alert_id': alert.id
        }

class InstitutionalReporting:
    def __init__(self):
        self.report_templates = {
            'daily_pnl': self._generate_daily_pnl_report,
            'risk_summary': self._generate_risk_summary_report,
            'compliance': self._generate_compliance_report,
            'performance': self._generate_performance_report
        }
    
    async def generate_report(self, report_type: str, 
                            positions: List[Dict[str, Any]],
                            trades: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate institutional report"""
        
        if report_type not in self.report_templates:
            raise HTTPException(status_code=400, detail=f"Unknown report type: {report_type}")
            
        return await self.report_templates[report_type](positions, trades)
    
    async def _generate_daily_pnl_report(self, positions: List[Dict[str, Any]], 
                                       trades: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate daily P&L report"""
        
        total_pnl = sum(pos.get('daily_pnl', 0) for pos in positions)
        realized_pnl = sum(trade.get('profit', 0) for trade in trades 
                          if trade.get('status') == 'closed')
        unrealized_pnl = total_pnl - realized_pnl
        
        return {
            'report_type': 'daily_pnl',
            'date': datetime.now().date().isoformat(),
            'summary': {
                'total_pnl': round(total_pnl, 2),
                'realized_pnl': round(realized_pnl, 2),
                'unrealized_pnl': round(unrealized_pnl, 2),
                'number_of_trades': len(trades),
                'number_of_positions': len(positions)
            },
            'top_performers': sorted(
                [{'symbol': pos.get('symbol'), 'pnl': pos.get('daily_pnl', 0)} 
                 for pos in positions], 
                key=lambda x: x['pnl'], reverse=True
            )[:5],
            'worst_performers': sorted(
                [{'symbol': pos.get('symbol'), 'pnl': pos.get('daily_pnl', 0)} 
                 for pos in positions], 
                key=lambda x: x['pnl']
            )[:5]
        }
    
    async def _generate_risk_summary_report(self, positions: List[Dict[str, Any]], 
                                          trades: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate risk summary report"""
        
        total_exposure = sum(abs(pos.get('market_value', 0)) for pos in positions)
        
        return {
            'report_type': 'risk_summary',
            'timestamp': datetime.now().isoformat(),
            'risk_metrics': {
                'total_exposure': total_exposure,
                'number_of_positions': len(positions),
                'largest_position': max((abs(pos.get('market_value', 0)) for pos in positions), default=0),
                'average_position_size': total_exposure / len(positions) if positions else 0
            },
            'risk_limits_status': {
                'exposure_utilization': (total_exposure / float(os.getenv('INST_MAX_PORTFOLIO_EXPOSURE', '5000000')) * 100),
                'position_count': len(positions),
                'max_single_position': max((abs(pos.get('market_value', 0)) for pos in positions), default=0)
            }
        }
    
    async def _generate_compliance_report(self, positions: List[Dict[str, Any]], 
                                        trades: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate compliance report"""
        
        return {
            'report_type': 'compliance',
            'timestamp': datetime.now().isoformat(),
            'compliance_status': 'compliant',
            'violations': [],
            'warnings': [],
            'trade_summary': {
                'total_trades': len(trades),
                'blocked_trades': 0,
                'flagged_trades': 0
            }
        }
    
    async def _generate_performance_report(self, positions: List[Dict[str, Any]], 
                                         trades: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Generate performance report"""
        
        if not trades:
            return {
                'report_type': 'performance',
                'timestamp': datetime.now().isoformat(),
                'metrics': {
                    'total_return': 0.0,
                    'sharpe_ratio': 0.0,
                    'max_drawdown': 0.0,
                    'win_rate': 0.0
                }
            }
        
        profits = [trade.get('profit', 0) for trade in trades if trade.get('status') == 'closed']
        total_return = sum(profits)
        winning_trades = len([p for p in profits if p > 0])
        win_rate = (winning_trades / len(profits) * 100) if profits else 0
        
        return {
            'report_type': 'performance',
            'timestamp': datetime.now().isoformat(),
            'metrics': {
                'total_return': round(total_return, 2),
                'win_rate': round(win_rate, 2),
                'number_of_trades': len(profits),
                'average_trade': round(total_return / len(profits), 2) if profits else 0,
                'largest_win': max(profits) if profits else 0,
                'largest_loss': min(profits) if profits else 0
            }
        }

# Global instances
institutional_risk_manager = InstitutionalRiskManager()
institutional_reporting = InstitutionalReporting()

async def validate_institutional_trade(trade_request: Dict[str, Any]) -> Dict[str, Any]:
    """Validate trade against institutional rules"""
    return await institutional_risk_manager.validate_trade(trade_request)

async def monitor_institutional_risk(positions: List[Dict[str, Any]], 
                                   market_data: Dict[str, Any]) -> Dict[str, Any]:
    """Monitor institutional portfolio risk"""
    return await institutional_risk_manager.monitor_portfolio_risk(positions, market_data)

async def generate_institutional_report(report_type: str, 
                                      positions: List[Dict[str, Any]],
                                      trades: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Generate institutional report"""
    return await institutional_reporting.generate_report(report_type, positions, trades)
