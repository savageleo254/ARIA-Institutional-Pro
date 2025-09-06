import React, { useState } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const VolatilityStressIndicators = () => {
  const [selectedPair, setSelectedPair] = useState('EURUSD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1H');

  const currencyPairs = ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'NZDUSD'];
  const timeframes = ['1H', '4H', '1D', '1W'];

  const volatilityData = [
    { time: '00:00', realized: 12.5, implied: 14.2, atr: 0.0085, stress: 'low' },
    { time: '04:00', realized: 15.8, implied: 16.1, atr: 0.0092, stress: 'low' },
    { time: '08:00', realized: 22.3, implied: 24.5, atr: 0.0118, stress: 'medium' },
    { time: '12:00', realized: 28.7, implied: 31.2, atr: 0.0145, stress: 'medium' },
    { time: '16:00', realized: 35.4, implied: 38.9, atr: 0.0178, stress: 'high' },
    { time: '20:00', realized: 31.2, implied: 33.8, atr: 0.0162, stress: 'medium' },
    { time: '24:00', realized: 18.9, implied: 21.4, atr: 0.0105, stress: 'low' }
  ];

  const atrBasedSizing = [
    {
      pair: 'EURUSD',
      currentATR: 0.0085,
      avgATR: 0.0078,
      atrMultiplier: 2.5,
      recommendedSize: 1.2,
      maxSize: 2.0,
      currentSize: 1.5,
      status: 'optimal'
    },
    {
      pair: 'GBPUSD',
      currentATR: 0.0142,
      avgATR: 0.0125,
      atrMultiplier: 2.0,
      recommendedSize: 0.8,
      maxSize: 1.5,
      currentSize: 1.2,
      status: 'reduce'
    },
    {
      pair: 'USDJPY',
      currentATR: 0.95,
      avgATR: 0.87,
      atrMultiplier: 3.0,
      recommendedSize: 1.0,
      maxSize: 1.8,
      currentSize: 0.9,
      status: 'increase'
    },
    {
      pair: 'AUDUSD',
      currentATR: 0.0098,
      avgATR: 0.0089,
      atrMultiplier: 2.2,
      recommendedSize: 1.1,
      maxSize: 1.8,
      currentSize: 1.1,
      status: 'optimal'
    }
  ];

  const kellyCalculations = [
    {
      strategy: 'Trend Following',
      winRate: 0.58,
      avgWin: 1.45,
      avgLoss: 0.85,
      kellyPercent: 12.8,
      recommendedSize: 10.2,
      currentSize: 8.5,
      status: 'undersize'
    },
    {
      strategy: 'Mean Reversion',
      winRate: 0.72,
      avgWin: 0.95,
      avgLoss: 1.25,
      kellyPercent: 8.4,
      recommendedSize: 6.7,
      currentSize: 7.2,
      status: 'oversize'
    },
    {
      strategy: 'Breakout',
      winRate: 0.45,
      avgWin: 2.15,
      avgLoss: 1.05,
      kellyPercent: 15.2,
      recommendedSize: 12.2,
      currentSize: 12.0,
      status: 'optimal'
    }
  ];

  const stressLevels = [
    {
      level: 'Low Stress',
      range: '< 15%',
      color: 'success',
      description: 'Normal market conditions, standard position sizing',
      action: 'Maintain regular trading activity'
    },
    {
      level: 'Medium Stress',
      range: '15% - 30%',
      color: 'warning',
      description: 'Elevated volatility, reduce position sizes by 25%',
      action: 'Tighten stops, reduce leverage'
    },
    {
      level: 'High Stress',
      range: '> 30%',
      color: 'destructive',
      description: 'Extreme volatility, consider halting new positions',
      action: 'Emergency protocols, close risky positions'
    }
  ];

  const getCurrentStressLevel = () => {
    const currentVol = volatilityData?.[volatilityData?.length - 1]?.realized || 0;
    if (currentVol < 15) return stressLevels?.[0];
    if (currentVol < 30) return stressLevels?.[1];
    return stressLevels?.[2];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'optimal': return 'text-success';
      case 'reduce': return 'text-warning';
      case 'increase': return 'text-primary';
      case 'undersize': return 'text-warning';
      case 'oversize': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'optimal': return 'bg-success/10';
      case 'reduce': return 'bg-warning/10';
      case 'increase': return 'bg-primary/10';
      case 'undersize': return 'bg-warning/10';
      case 'oversize': return 'bg-destructive/10';
      default: return 'bg-muted/10';
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-elevation-2">
          <p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => (
            <p key={index} className="text-sm">
              <span className="text-muted-foreground">{entry?.name}: </span>
              <span className="font-data text-foreground">{entry?.value}%</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const currentStress = getCurrentStressLevel();

  return (
    <div className="space-y-6">
      {/* Volatility Stress Monitor */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 bg-${currentStress?.color}/10 rounded-lg flex items-center justify-center`}>
              <Icon name="Activity" size={20} color={`var(--color-${currentStress?.color})`} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Volatility Stress Monitor</h3>
              <p className="text-sm text-muted-foreground">Real-time volatility analysis and alerts</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {currencyPairs?.map((pair) => (
                <Button
                  key={pair}
                  variant={selectedPair === pair ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedPair(pair)}
                >
                  {pair}
                </Button>
              ))}
            </div>
            <div className="flex items-center space-x-2">
              {timeframes?.map((tf) => (
                <Button
                  key={tf}
                  variant={selectedTimeframe === tf ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedTimeframe(tf)}
                >
                  {tf}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volatilityData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="realizedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.05}/>
                    </linearGradient>
                    <linearGradient id="impliedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-warning)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-warning)" stopOpacity={0.05}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis 
                    dataKey="time" 
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="realized"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    fill="url(#realizedGradient)"
                    name="Realized Vol"
                  />
                  <Area
                    type="monotone"
                    dataKey="implied"
                    stroke="var(--color-warning)"
                    strokeWidth={2}
                    fill="url(#impliedGradient)"
                    name="Implied Vol"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className={`p-4 rounded-lg border border-${currentStress?.color}/20 bg-${currentStress?.color}/5`}>
              <div className="flex items-center space-x-2 mb-2">
                <Icon name="AlertCircle" size={16} color={`var(--color-${currentStress?.color})`} />
                <span className={`text-sm font-semibold text-${currentStress?.color}`}>
                  {currentStress?.level}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{currentStress?.description}</p>
              <p className="text-xs font-medium text-card-foreground">{currentStress?.action}</p>
            </div>
            
            <div className="p-4 bg-muted/20 rounded-lg">
              <h4 className="text-sm font-semibold text-card-foreground mb-3">Current Metrics</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Realized Vol</span>
                  <span className="text-xs font-data font-semibold">18.9%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Implied Vol</span>
                  <span className="text-xs font-data font-semibold">21.4%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">ATR (14)</span>
                  <span className="text-xs font-data font-semibold">0.0105</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Vol Skew</span>
                  <span className="text-xs font-data font-semibold">+2.5%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ATR-Based Position Sizing */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name="Target" size={20} color="var(--color-primary)" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">ATR-Based Position Sizing</h3>
            <p className="text-sm text-muted-foreground">Volatility-adjusted position recommendations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {atrBasedSizing?.map((item, index) => (
            <div key={index} className={`p-4 rounded-lg border border-border ${getStatusBg(item?.status)}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-card-foreground">{item?.pair}</span>
                <span className={`text-xs font-semibold uppercase ${getStatusColor(item?.status)}`}>
                  {item?.status}
                </span>
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Current ATR</span>
                  <span className="text-xs font-data font-semibold">
                    {item?.pair === 'USDJPY' ? item?.currentATR?.toFixed(2) : item?.currentATR?.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Avg ATR (20)</span>
                  <span className="text-xs font-data">
                    {item?.pair === 'USDJPY' ? item?.avgATR?.toFixed(2) : item?.avgATR?.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Multiplier</span>
                  <span className="text-xs font-data">{item?.atrMultiplier}x</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Recommended</span>
                  <span className="text-xs font-data font-semibold text-primary">
                    {item?.recommendedSize} lots
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Current</span>
                  <span className={`text-xs font-data font-semibold ${getStatusColor(item?.status)}`}>
                    {item?.currentSize} lots
                  </span>
                </div>
              </div>
              
              <div className="mt-3 w-full bg-muted rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    item?.status === 'optimal' ? 'bg-success' :
                    item?.status === 'reduce' ? 'bg-warning' : 'bg-primary'
                  }`}
                  style={{ width: `${(item?.currentSize / item?.maxSize) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Kelly Criterion Calculator */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
              <Icon name="Calculator" size={20} color="var(--color-success)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Kelly Criterion Sizing</h3>
              <p className="text-sm text-muted-foreground">Optimal position sizing based on historical performance</p>
            </div>
          </div>
          
          <Button variant="outline" size="sm" iconName="RefreshCw" iconPosition="left">
            Recalculate
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {kellyCalculations?.map((calc, index) => (
            <div key={index} className={`p-4 rounded-lg border border-border ${getStatusBg(calc?.status)}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-card-foreground">{calc?.strategy}</span>
                <span className={`text-xs font-semibold uppercase ${getStatusColor(calc?.status)}`}>
                  {calc?.status}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <span className="text-xs text-muted-foreground block">Win Rate</span>
                  <span className="text-sm font-data font-semibold text-card-foreground">
                    {(calc?.winRate * 100)?.toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Avg Win/Loss</span>
                  <span className="text-sm font-data font-semibold text-card-foreground">
                    {calc?.avgWin?.toFixed(2)} / {calc?.avgLoss?.toFixed(2)}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2 mb-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Kelly %</span>
                  <span className="text-xs font-data font-semibold text-primary">
                    {calc?.kellyPercent?.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Recommended</span>
                  <span className="text-xs font-data font-semibold text-success">
                    {calc?.recommendedSize?.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Current</span>
                  <span className={`text-xs font-data font-semibold ${getStatusColor(calc?.status)}`}>
                    {calc?.currentSize?.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    calc?.status === 'optimal' ? 'bg-success' :
                    calc?.status === 'undersize' ? 'bg-warning' : 'bg-destructive'
                  }`}
                  style={{ width: `${(calc?.currentSize / 20) * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted/20 rounded-lg">
          <div className="flex items-start space-x-3">
            <Icon name="Info" size={16} color="var(--color-primary)" className="mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-card-foreground mb-1">Kelly Criterion Formula</h4>
              <p className="text-xs text-muted-foreground">
                f* = (bp - q) / b, where b = odds, p = win probability, q = loss probability
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Recommended sizing uses 50% of Kelly to reduce volatility while maintaining growth
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolatilityStressIndicators;