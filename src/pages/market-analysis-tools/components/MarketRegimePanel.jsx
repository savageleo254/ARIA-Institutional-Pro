import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MarketRegimePanel = () => {
  const [currentRegime, setCurrentRegime] = useState('Trending');
  const [regimeStrength, setRegimeStrength] = useState(78);
  const [volatilityLevel, setVolatilityLevel] = useState('Medium');

  const regimeData = {
    trending: {
      strength: 78,
      direction: 'Bullish',
      duration: '4.2 hours',
      confidence: 85,
      characteristics: ['Strong momentum', 'Clear direction', 'Low noise']
    },
    ranging: {
      strength: 45,
      direction: 'Neutral',
      duration: '2.1 hours',
      confidence: 62,
      characteristics: ['Sideways movement', 'Support/resistance', 'Mean reversion']
    },
    volatile: {
      strength: 92,
      direction: 'Mixed',
      duration: '1.3 hours',
      confidence: 71,
      characteristics: ['High volatility', 'Rapid changes', 'News driven']
    }
  };

  const correlationData = [
    { pair: 'EUR/USD', correlation: 0.72, strength: 'Strong', direction: 'Positive' },
    { pair: 'GBP/USD', correlation: 0.68, strength: 'Strong', direction: 'Positive' },
    { pair: 'USD/JPY', correlation: -0.45, strength: 'Moderate', direction: 'Negative' },
    { pair: 'USD/CHF', correlation: -0.38, strength: 'Moderate', direction: 'Negative' },
    { pair: 'AUD/USD', correlation: 0.55, strength: 'Moderate', direction: 'Positive' },
    { pair: 'USD/CAD', correlation: -0.29, strength: 'Weak', direction: 'Negative' }
  ];

  const volatilityMetrics = [
    { metric: 'ATR (14)', value: '12.45', change: '+2.3%', status: 'increasing' },
    { metric: 'Volatility %', value: '1.24%', change: '+0.15%', status: 'increasing' },
    { metric: 'VIX Correlation', value: '0.67', change: '-0.05', status: 'decreasing' },
    { metric: 'Range Efficiency', value: '78%', change: '+5.2%', status: 'increasing' }
  ];

  const getRegimeColor = (regime) => {
    switch (regime?.toLowerCase()) {
      case 'trending': return 'text-success';
      case 'ranging': return 'text-warning';
      case 'volatile': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getCorrelationColor = (correlation) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.7) return 'text-success';
    if (abs >= 0.4) return 'text-warning';
    return 'text-muted-foreground';
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setRegimeStrength(prev => prev + (Math.random() - 0.5) * 5);
    }, parseInt(import.meta.env.VITE_REGIME_UPDATE_INTERVAL) || 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="Activity" size={24} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Market Regime Detection</h2>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">Live Analysis</span>
        </div>
      </div>
      {/* Current Regime Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-muted/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Current Regime</span>
            <Icon name="TrendingUp" size={16} className="text-primary" />
          </div>
          <div className={`text-2xl font-bold ${getRegimeColor(currentRegime)}`}>
            {currentRegime}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            Duration: {regimeData?.trending?.duration}
          </div>
        </div>

        <div className="bg-muted/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Regime Strength</span>
            <Icon name="Zap" size={16} className="text-warning" />
          </div>
          <div className="text-2xl font-bold font-data text-foreground">
            {Math.round(regimeStrength)}%
          </div>
          <div className="mt-2 w-full bg-muted rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-500"
              style={{ width: `${regimeStrength}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-muted/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Confidence Level</span>
            <Icon name="Target" size={16} className="text-success" />
          </div>
          <div className="text-2xl font-bold font-data text-foreground">
            {regimeData?.trending?.confidence}%
          </div>
          <div className="text-sm text-success mt-1">
            High Confidence
          </div>
        </div>
      </div>
      {/* Regime Characteristics */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Regime Characteristics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {regimeData?.trending?.characteristics?.map((characteristic, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-muted/20 rounded-lg">
              <Icon name="CheckCircle" size={16} className="text-success" />
              <span className="text-sm text-foreground">{characteristic}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Volatility Clustering */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Volatility Clustering</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {volatilityMetrics?.map((metric, index) => (
            <div key={index} className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{metric?.metric}</span>
                <Icon 
                  name={metric?.status === 'increasing' ? 'TrendingUp' : 'TrendingDown'} 
                  size={14} 
                  className={metric?.status === 'increasing' ? 'text-success' : 'text-destructive'} 
                />
              </div>
              <div className="text-lg font-bold font-data text-foreground">
                {metric?.value}
              </div>
              <div className={`text-sm ${
                metric?.status === 'increasing' ? 'text-success' : 'text-destructive'
              }`}>
                {metric?.change}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Cross-Market Correlation */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Cross-Market Correlation</h3>
          <Button variant="ghost" size="sm" iconName="RefreshCw">
            Update
          </Button>
        </div>
        <div className="space-y-3">
          {correlationData?.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg">
              <div className="flex items-center space-x-4">
                <span className="font-medium text-foreground">{item?.pair}</span>
                <span className="text-sm text-muted-foreground">{item?.strength}</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">Correlation:</span>
                  <span className={`font-data font-medium ${getCorrelationColor(item?.correlation)}`}>
                    {item?.correlation > 0 ? '+' : ''}{item?.correlation?.toFixed(2)}
                  </span>
                </div>
                <div className="w-20 bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      item?.correlation > 0 ? 'bg-success' : 'bg-destructive'
                    }`}
                    style={{ width: `${Math.abs(item?.correlation) * 100}%` }}
                  ></div>
                </div>
                <Icon 
                  name={item?.correlation > 0 ? 'ArrowUp' : 'ArrowDown'} 
                  size={16} 
                  className={item?.correlation > 0 ? 'text-success' : 'text-destructive'} 
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarketRegimePanel;