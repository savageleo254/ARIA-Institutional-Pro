// Enhanced signal processing utilities for the frontend
import api from './api';

class SignalProcessor {
    constructor() {
        this.signalCache = new Map();
        this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
        this.performanceData = {};
    }

    // Process and enhance AI signals with quality metrics
    async processSignal(signal) {
        try {
            const response = await api.post('/ai-signal', signal);
            return response.data.processed_signal;
        } catch (error) {
            console.error('Error processing signal:', error);
            return null;
        }
    }

    // Get ensemble recommendation for a symbol
    async getEnsembleRecommendation(symbol = 'XAUUSD') {
        try {
            const cacheKey = `ensemble_${symbol}`;
            const cached = this.signalCache.get(cacheKey);

            if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
                return cached.data;
            }

            const response = await api.get(`/ensemble-recommendation/${symbol}`);
            const data = response.data;

            // Cache the result
            this.signalCache.set(cacheKey, {
                data,
                timestamp: Date.now()
            });

            return data;
        } catch (error) {
            console.error('Error getting ensemble recommendation:', error);
            return { signal: 'HOLD', confidence: 0, reason: 'Data unavailable' };
        }
    }

    // Get model performance metrics
    async getModelPerformance(modelId) {
        try {
            const response = await api.get(`/model-performance/${modelId}`);
            return response.data;
        } catch (error) {
            console.error('Error getting model performance:', error);
            return null;
        }
    }

    // Get comprehensive performance report
    async getPerformanceReport() {
        try {
            const response = await api.get('/performance-report');
            return response.data;
        } catch (error) {
            console.error('Error getting performance report:', error);
            return null;
        }
    }

    // Calculate signal quality score
    calculateSignalQuality(signal) {
        if (!signal) return 0;

        const factors = {
            confidence: (signal.confidence || 0) / 100,
            quality_score: signal.metadata?.quality_score || 0.5,
            processing_speed: Math.max(0, 1 - (signal.processing_time || 0)),
            model_performance: this.getModelPerformanceScore(signal.model_id)
        };

        const weights = {
            confidence: 0.4,
            quality_score: 0.3,
            processing_speed: 0.1,
            model_performance: 0.2
        };

        return Object.keys(factors).reduce((score, factor) => {
            return score + (factors[factor] * weights[factor]);
        }, 0);
    }

    // Get model performance score
    getModelPerformanceScore(modelId) {
        const performance = this.performanceData[modelId];
        if (!performance) return 0.5;

        return performance.performance_score / 100;
    }

    // Update performance data cache
    updatePerformanceData(performanceData) {
        this.performanceData = { ...this.performanceData, ...performanceData };
    }

    // Filter high-quality signals
    filterHighQualitySignals(signals, minQuality = 0.7) {
        return signals.filter(signal =>
            this.calculateSignalQuality(signal) >= minQuality
        );
    }

    // Get conflicting signals
    getConflictingSignals(signals) {
        const buySignals = signals.filter(s => s.direction === 'BUY');
        const sellSignals = signals.filter(s => s.direction === 'SELL');

        // If we have significant signals in both directions, they're conflicting
        const totalConfidence = buySignals.reduce((sum, s) => sum + s.confidence, 0) +
            sellSignals.reduce((sum, s) => sum + s.confidence, 0);

        if (totalConfidence === 0) return [];

        const buyRatio = buySignals.reduce((sum, s) => sum + s.confidence, 0) / totalConfidence;
        const sellRatio = sellSignals.reduce((sum, s) => sum + s.confidence, 0) / totalConfidence;

        // If both ratios are above 0.3, we have conflicting signals
        if (buyRatio > 0.3 && sellRatio > 0.3) {
            return [...buySignals, ...sellSignals];
        }

        return [];
    }

    // Generate enhanced ensemble recommendation
    generateEnhancedEnsemble(signals) {
        if (!signals || signals.length === 0) {
            return { signal: 'HOLD', confidence: 0, reason: 'No signals available' };
        }

        // Weight signals by quality
        const weightedSignals = signals.map(signal => ({
            ...signal,
            qualityWeightedConfidence: signal.confidence * this.calculateSignalQuality(signal)
        }));

        // Calculate weighted consensus
        const buyVotes = weightedSignals
            .filter(s => s.direction === 'BUY')
            .reduce((sum, s) => sum + s.qualityWeightedConfidence, 0);

        const sellVotes = weightedSignals
            .filter(s => s.direction === 'SELL')
            .reduce((sum, s) => sum + s.qualityWeightedConfidence, 0);

        const totalVotes = buyVotes + sellVotes;

        if (totalVotes === 0) {
            return { signal: 'HOLD', confidence: 0, reason: 'Insufficient confidence' };
        }

        const consensusStrength = Math.abs(buyVotes - sellVotes) / totalVotes;

        if (buyVotes > sellVotes) {
            const confidence = Math.min(100, (buyVotes / totalVotes) * 100 * consensusStrength);
            return {
                signal: 'BUY',
                confidence,
                reason: `Bullish consensus (${Math.round(consensusStrength * 100)}% strength)`
            };
        } else {
            const confidence = Math.min(100, (sellVotes / totalVotes) * 100 * consensusStrength);
            return {
                signal: 'SELL',
                confidence,
                reason: `Bearish consensus (${Math.round(consensusStrength * 100)}% strength)`
            };
        }
    }
}

// Export singleton instance
export default new SignalProcessor();
