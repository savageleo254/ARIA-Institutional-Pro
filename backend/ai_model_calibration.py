import os
import asyncio
import numpy as np
import pandas as pd
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import logging
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score
import joblib
from model_performance import performance_tracker

logger = logging.getLogger("aria.ai_calibration")

class AIModelCalibrator:
    def __init__(self):
        self.models = {
            'lstm': {
                'type': 'neural_network',
                'accuracy_target': float(os.getenv('LSTM_ACCURACY_TARGET', '82.0')),
                'confidence_threshold': float(os.getenv('LSTM_CONFIDENCE_THRESHOLD', '75.0')),
                'learning_rate': float(os.getenv('LSTM_LEARNING_RATE', '0.001')),
                'batch_size': int(os.getenv('LSTM_BATCH_SIZE', '32')),
                'sequence_length': int(os.getenv('LSTM_SEQUENCE_LENGTH', '60'))
            },
            'ppo': {
                'type': 'reinforcement_learning',
                'accuracy_target': float(os.getenv('PPO_ACCURACY_TARGET', '78.0')),
                'confidence_threshold': float(os.getenv('PPO_CONFIDENCE_THRESHOLD', '70.0')),
                'learning_rate': float(os.getenv('PPO_LEARNING_RATE', '0.0003')),
                'gamma': float(os.getenv('PPO_GAMMA', '0.99')),
                'epsilon': float(os.getenv('PPO_EPSILON', '0.2'))
            },
            'cnn': {
                'type': 'convolutional',
                'accuracy_target': float(os.getenv('CNN_ACCURACY_TARGET', '80.0')),
                'confidence_threshold': float(os.getenv('CNN_CONFIDENCE_THRESHOLD', '72.0')),
                'learning_rate': float(os.getenv('CNN_LEARNING_RATE', '0.0005')),
                'kernel_size': int(os.getenv('CNN_KERNEL_SIZE', '3')),
                'filters': int(os.getenv('CNN_FILTERS', '64'))
            },
            'bayesian': {
                'type': 'probabilistic',
                'accuracy_target': float(os.getenv('BAYESIAN_ACCURACY_TARGET', '76.0')),
                'confidence_threshold': float(os.getenv('BAYESIAN_CONFIDENCE_THRESHOLD', '68.0')),
                'prior_strength': float(os.getenv('BAYESIAN_PRIOR_STRENGTH', '1.0')),
                'update_frequency': int(os.getenv('BAYESIAN_UPDATE_FREQ', '100'))
            }
        }
        
        self.ensemble_weights = {
            'lstm': float(os.getenv('ENSEMBLE_LSTM_WEIGHT', '0.3')),
            'ppo': float(os.getenv('ENSEMBLE_PPO_WEIGHT', '0.25')),
            'cnn': float(os.getenv('ENSEMBLE_CNN_WEIGHT', '0.25')),
            'bayesian': float(os.getenv('ENSEMBLE_BAYESIAN_WEIGHT', '0.2'))
        }
        
        self.calibration_history = []
        self.last_calibration = None
        
    async def calibrate_models(self, market_data: pd.DataFrame) -> Dict[str, Any]:
        """Calibrate all AI models based on recent market performance"""
        logger.info("Starting AI model calibration...")
        
        calibration_results = {
            'timestamp': datetime.now().isoformat(),
            'models_calibrated': [],
            'performance_improvements': {},
            'new_parameters': {},
            'ensemble_weights': {}
        }
        
        # Get recent performance data
        performance_report = await performance_tracker.generate_performance_report()
        
        for model_id, config in self.models.items():
            try:
                # Calibrate individual model
                new_params = await self._calibrate_model(
                    model_id, config, market_data, performance_report
                )
                
                calibration_results['models_calibrated'].append(model_id)
                calibration_results['new_parameters'][model_id] = new_params
                
                # Calculate performance improvement
                old_performance = performance_report['model_performance'].get(model_id, {})
                improvement = await self._estimate_performance_improvement(
                    model_id, old_performance, new_params
                )
                calibration_results['performance_improvements'][model_id] = improvement
                
                logger.info(f"Calibrated {model_id}: {improvement:.2f}% improvement expected")
                
            except Exception as e:
                logger.error(f"Failed to calibrate {model_id}: {e}")
        
        # Optimize ensemble weights
        new_weights = await self._optimize_ensemble_weights(performance_report)
        calibration_results['ensemble_weights'] = new_weights
        self.ensemble_weights = new_weights
        
        self.calibration_history.append(calibration_results)
        self.last_calibration = datetime.now()
        
        return calibration_results
    
    async def _calibrate_model(self, model_id: str, config: Dict[str, Any], 
                              market_data: pd.DataFrame, 
                              performance_report: Dict[str, Any]) -> Dict[str, Any]:
        """Calibrate individual model parameters"""
        
        current_performance = performance_report['model_performance'].get(model_id, {})
        current_accuracy = current_performance.get('accuracy', 0.0)
        target_accuracy = config['accuracy_target']
        
        new_params = config.copy()
        
        if current_accuracy < target_accuracy:
            # Adjust parameters based on model type
            if config['type'] == 'neural_network':
                # LSTM adjustments
                if current_accuracy < target_accuracy * 0.8:
                    new_params['learning_rate'] *= 0.8  # Reduce learning rate
                    new_params['batch_size'] = min(64, new_params['batch_size'] * 2)
                else:
                    new_params['learning_rate'] *= 1.1  # Slight increase
                    
            elif config['type'] == 'reinforcement_learning':
                # PPO adjustments
                if current_accuracy < target_accuracy * 0.8:
                    new_params['epsilon'] *= 0.9  # Reduce exploration
                    new_params['learning_rate'] *= 0.9
                else:
                    new_params['gamma'] = min(0.99, new_params['gamma'] + 0.01)
                    
            elif config['type'] == 'convolutional':
                # CNN adjustments
                if current_accuracy < target_accuracy * 0.8:
                    new_params['filters'] = min(128, new_params['filters'] * 2)
                    new_params['learning_rate'] *= 0.9
                else:
                    new_params['learning_rate'] *= 1.05
                    
            elif config['type'] == 'probabilistic':
                # Bayesian adjustments
                if current_accuracy < target_accuracy * 0.8:
                    new_params['prior_strength'] *= 1.2
                    new_params['update_frequency'] = max(50, new_params['update_frequency'] // 2)
                else:
                    new_params['prior_strength'] *= 0.95
        
        # Market condition adjustments
        market_volatility = self._calculate_market_volatility(market_data)
        if market_volatility > 2.0:  # High volatility
            new_params['confidence_threshold'] *= 1.1  # Require higher confidence
        elif market_volatility < 0.5:  # Low volatility
            new_params['confidence_threshold'] *= 0.95  # Allow lower confidence
            
        return new_params
    
    async def _optimize_ensemble_weights(self, performance_report: Dict[str, Any]) -> Dict[str, float]:
        """Optimize ensemble weights based on model performance"""
        
        total_weight = 0.0
        new_weights = {}
        
        for model_id in self.models.keys():
            performance = performance_report['model_performance'].get(model_id, {})
            performance_score = performance.get('performance_score', 0.0)
            
            # Weight based on performance score with minimum threshold
            base_weight = max(0.1, performance_score / 100.0)
            
            # Boost for models exceeding targets
            target_accuracy = self.models[model_id]['accuracy_target']
            current_accuracy = performance.get('accuracy', 0.0)
            
            if current_accuracy > target_accuracy:
                boost = 1.0 + (current_accuracy - target_accuracy) / 100.0
                base_weight *= boost
            
            new_weights[model_id] = base_weight
            total_weight += base_weight
        
        # Normalize weights to sum to 1.0
        for model_id in new_weights:
            new_weights[model_id] /= total_weight
            
        return new_weights
    
    def _calculate_market_volatility(self, market_data: pd.DataFrame) -> float:
        """Calculate recent market volatility"""
        if len(market_data) < 20:
            return 1.0
            
        # Calculate rolling volatility
        returns = market_data['close'].pct_change().dropna()
        volatility = returns.rolling(window=20).std().iloc[-1] * np.sqrt(252)
        
        return volatility if not np.isnan(volatility) else 1.0
    
    async def _estimate_performance_improvement(self, model_id: str, 
                                              old_performance: Dict[str, Any],
                                              new_params: Dict[str, Any]) -> float:
        """Estimate expected performance improvement from parameter changes"""
        
        old_accuracy = old_performance.get('accuracy', 0.0)
        target_accuracy = self.models[model_id]['accuracy_target']
        
        # Simple heuristic: improvement proportional to parameter changes
        improvement_factor = 1.0
        
        if old_accuracy > 0:
            gap_to_target = max(0, target_accuracy - old_accuracy)
            improvement_factor = min(5.0, gap_to_target / 10.0)  # Cap at 5% improvement
        
        return improvement_factor
    
    async def get_model_recommendations(self, symbol: str, 
                                     market_data: pd.DataFrame) -> Dict[str, Any]:
        """Get ensemble recommendation with calibrated weights"""
        
        # Simulate model predictions (in production, these would be real model calls)
        predictions = {}
        
        for model_id, config in self.models.items():
            # Mock prediction based on model characteristics
            base_confidence = np.random.uniform(50, 95)
            
            # Adjust based on model performance
            performance = await performance_tracker.get_model_performance_report()
            model_perf = performance['model_performance'].get(model_id, {})
            performance_factor = model_perf.get('performance_score', 70) / 100.0
            
            adjusted_confidence = base_confidence * performance_factor
            
            predictions[model_id] = {
                'direction': 'buy' if np.random.random() > 0.5 else 'sell',
                'confidence': min(95, max(30, adjusted_confidence)),
                'strength': np.random.uniform(0.6, 1.0),
                'target_price': np.random.uniform(1990, 2010),
                'stop_loss': np.random.uniform(1980, 2000)
            }
        
        # Calculate ensemble recommendation
        ensemble_confidence = 0.0
        ensemble_direction_score = 0.0
        
        for model_id, prediction in predictions.items():
            weight = self.ensemble_weights.get(model_id, 0.25)
            confidence = prediction['confidence']
            direction_score = 1.0 if prediction['direction'] == 'buy' else -1.0
            
            ensemble_confidence += confidence * weight
            ensemble_direction_score += direction_score * confidence * weight
        
        ensemble_direction = 'buy' if ensemble_direction_score > 0 else 'sell'
        
        return {
            'symbol': symbol,
            'ensemble_recommendation': {
                'direction': ensemble_direction,
                'confidence': round(ensemble_confidence, 2),
                'strength': abs(ensemble_direction_score) / 100.0,
                'consensus': len([p for p in predictions.values() 
                               if p['direction'] == ensemble_direction]) / len(predictions)
            },
            'individual_predictions': predictions,
            'model_weights': self.ensemble_weights,
            'timestamp': datetime.now().isoformat()
        }
    
    def get_calibration_status(self) -> Dict[str, Any]:
        """Get current calibration status"""
        return {
            'last_calibration': self.last_calibration.isoformat() if self.last_calibration else None,
            'models_configured': list(self.models.keys()),
            'ensemble_weights': self.ensemble_weights,
            'calibration_history_count': len(self.calibration_history),
            'next_calibration_due': (
                (self.last_calibration + timedelta(hours=int(os.getenv('CALIBRATION_INTERVAL_HOURS', '24'))))
                if self.last_calibration else datetime.now()
            ).isoformat()
        }

# Global calibrator instance
model_calibrator = AIModelCalibrator()

async def calibrate_ai_models(market_data: pd.DataFrame) -> Dict[str, Any]:
    """Calibrate AI models with market data"""
    return await model_calibrator.calibrate_models(market_data)

async def get_ensemble_recommendation(symbol: str, market_data: pd.DataFrame) -> Dict[str, Any]:
    """Get calibrated ensemble recommendation"""
    return await model_calibrator.get_model_recommendations(symbol, market_data)
