import asyncio
import time
import json
import os
import numpy as np
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import logging
from collections import defaultdict
import pandas as pd

logger = logging.getLogger("aria.model_performance")

class ModelPerformanceTracker:
    def __init__(self):
        self.model_stats = defaultdict(lambda: {
            'total_predictions': 0,
            'correct_predictions': 0,
            'recent_accuracy': [],
            'signal_strength': [],
            'execution_latency': [],
            'last_updated': time.time(),
            'weight_adjustments': []
        })
        
        self.market_conditions = {
            'volatility': 1.0,
            'volume': 1.0,
            'trend_strength': 0.0,
            'market_regime': 'normal'
        }
        
        self.performance_thresholds = {
            'min_accuracy': float(os.getenv('AI_MIN_ACCURACY', '75.0')),
            'max_drawdown': float(os.getenv('AI_MAX_DRAWDOWN', '15.0')),
            'min_sharpe': float(os.getenv('AI_MIN_SHARPE', '1.5')),
            'confidence_threshold': float(os.getenv('AI_CONFIDENCE_THRESHOLD', '80.0'))
        }
    
    async def track_prediction(self, model_id: str, prediction: Dict[str, Any], 
                             actual_outcome: Optional[Dict[str, Any]] = None):
        """Track model prediction and update performance metrics"""
        stats = self.model_stats[model_id]
        stats['total_predictions'] += 1
        
        # Update accuracy if outcome is available
        if actual_outcome:
            is_correct = self._assess_prediction_accuracy(prediction, actual_outcome)
            if is_correct:
                stats['correct_predictions'] += 1
            
            # Update rolling accuracy (last 100 predictions)
            recent_acc = stats['recent_accuracy']
            recent_acc.append(1.0 if is_correct else 0.0)
            if len(recent_acc) > 100:
                recent_acc.pop(0)
        
        # Track signal strength
        confidence = prediction.get('confidence', 0)
        stats['signal_strength'].append(confidence)
        if len(stats['signal_strength']) > 50:
            stats['signal_strength'].pop(0)
        
        stats['last_updated'] = time.time()
    
    def _assess_prediction_accuracy(self, prediction: Dict[str, Any], 
                                  outcome: Dict[str, Any]) -> bool:
        """Assess if prediction was accurate based on market outcome"""
        pred_direction = prediction.get('direction')
        actual_direction = outcome.get('direction')
        
        if not pred_direction or not actual_direction:
            return False
        
        # Simple directional accuracy check
        return pred_direction == actual_direction
    
    def get_model_performance(self, model_id: str) -> Dict[str, float]:
        """Get comprehensive performance metrics for a model"""
        stats = self.model_stats[model_id]
        
        if stats['total_predictions'] == 0:
            return {
                'accuracy': 0.0,
                'signal_strength': 0.0,
                'total_predictions': 0,
                'recent_accuracy': 0.0,
                'performance_score': 0.0
            }
        
        accuracy = (stats['correct_predictions'] / stats['total_predictions'] * 100 
                  if stats['correct_predictions'] > 0 else 0.0)
        
        recent_accuracy = (np.mean(stats['recent_accuracy']) * 100 
                          if stats['recent_accuracy'] else accuracy)
        
        avg_signal_strength = np.mean(stats['signal_strength']) if stats['signal_strength'] else 0.0
        
        # Performance score combining multiple factors
        performance_score = self._calculate_performance_score(
            accuracy, recent_accuracy, avg_signal_strength
        )
        
        return {
            'accuracy': round(accuracy, 2),
            'recent_accuracy': round(recent_accuracy, 2),
            'signal_strength': round(avg_signal_strength, 2),
            'total_predictions': stats['total_predictions'],
            'performance_score': round(performance_score, 2),
            'last_updated': stats['last_updated']
        }
    
    def _calculate_performance_score(self, accuracy: float, recent_accuracy: float, 
                                   signal_strength: float) -> float:
        """Calculate comprehensive performance score"""
        # Weight recent accuracy more heavily
        weights = {
            'accuracy': 0.3,
            'recent_accuracy': 0.4,
            'signal_strength': 0.3
        }
        
        # Normalize scores
        norm_accuracy = min(accuracy / 100, 1.0)
        norm_recent = min(recent_accuracy / 100, 1.0)
        norm_strength = min(signal_strength / 100, 1.0)
        
        return (norm_accuracy * weights['accuracy'] + 
                norm_recent * weights['recent_accuracy'] + 
                norm_strength * weights['signal_strength']) * 100
    
    async def optimize_model_weights(self, signal_processor) -> Dict[str, float]:
        """Optimize model weights based on performance"""
        new_weights = {}
        
        for model_id in self.model_stats:
            performance = self.get_model_performance(model_id)
            performance_score = performance['performance_score']
            
            # Dynamic weight adjustment based on performance
            high_threshold = float(os.getenv('AI_HIGH_PERFORMANCE_THRESHOLD', '85.0'))
            mid_threshold = float(os.getenv('AI_MID_PERFORMANCE_THRESHOLD', '70.0'))
            
            if performance_score >= high_threshold:
                weight = float(os.getenv('AI_HIGH_WEIGHT_BOOST', '1.3'))
            elif performance_score >= mid_threshold:
                weight = float(os.getenv('AI_MID_WEIGHT', '1.0'))
            else:
                weight = float(os.getenv('AI_LOW_WEIGHT_PENALTY', '0.7'))
            
            new_weights[model_id] = weight
        
        return new_weights
    
    def update_market_conditions(self, conditions: Dict[str, Any]):
        """Update current market conditions"""
        self.market_conditions.update(conditions)
    
    def get_market_adjusted_confidence(self, raw_confidence: float, 
                                    model_id: str) -> float:
        """Adjust confidence based on current market conditions"""
        stats = self.model_stats[model_id]
        
        # Market regime adjustment
        regime_factor = self._get_regime_factor(self.market_conditions['market_regime'])
        
        # Volatility adjustment (higher volatility requires higher confidence)
        volatility_factor = 1.0 / max(0.1, self.market_conditions['volatility'])
        
        # Recent performance adjustment
        performance = self.get_model_performance(model_id)
        performance_factor = performance['performance_score'] / 100
        
        adjusted_confidence = (raw_confidence * regime_factor * 
                              volatility_factor * performance_factor)
        
        return min(100.0, max(0.0, adjusted_confidence))
    
    def _get_regime_factor(self, regime: str) -> float:
        """Get confidence adjustment factor based on market regime"""
        factors = {
            'normal': 1.0,
            'high_volatility': 0.8,
            'low_volatility': 1.2,
            'trending': 1.1,
            'ranging': 0.9,
            'crisis': 0.6
        }
        return factors.get(regime, 1.0)
    
    async def generate_performance_report(self) -> Dict[str, Any]:
        """Generate comprehensive performance report"""
        report = {
            'timestamp': time.time(),
            'market_conditions': self.market_conditions,
            'model_performance': {},
            'overall_metrics': {
                'total_predictions': 0,
                'average_accuracy': 0.0,
                'best_performer': None,
                'worst_performer': None
            }
        }
        
        accuracies = []
        best_score = -1
        worst_score = 101
        
        for model_id in self.model_stats:
            performance = self.get_model_performance(model_id)
            report['model_performance'][model_id] = performance
            
            accuracies.append(performance['accuracy'])
            report['overall_metrics']['total_predictions'] += performance['total_predictions']
            
            if performance['performance_score'] > best_score:
                best_score = performance['performance_score']
                report['overall_metrics']['best_performer'] = model_id
            
            if performance['performance_score'] < worst_score:
                worst_score = performance['performance_score']
                report['overall_metrics']['worst_performer'] = model_id
        
        if accuracies:
            report['overall_metrics']['average_accuracy'] = round(np.mean(accuracies), 2)
        
        return report

# Global performance tracker instance
performance_tracker = ModelPerformanceTracker()

async def track_model_prediction(model_id: str, prediction: Dict[str, Any], 
                               outcome: Optional[Dict[str, Any]] = None):
    """Track model prediction with outcome validation"""
    await performance_tracker.track_prediction(model_id, prediction, outcome)

async def get_model_performance_report():
    """Get comprehensive performance report"""
    return await performance_tracker.generate_performance_report()

async def optimize_weights(signal_processor):
    """Optimize model weights based on performance"""
    return await performance_tracker.optimize_model_weights(signal_processor)
