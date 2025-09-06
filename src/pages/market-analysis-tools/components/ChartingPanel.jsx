import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const ChartingPanel = () => {
  const [selectedPair, setSelectedPair] = useState('XAUUSD');
  const [selectedTimeframe, setSelectedTimeframe] = useState('H1');
  const [activeIndicators, setActiveIndicators] = useState(['SMA', 'RSI']);
  const [chartData, setChartData] = useState([]);

  const currencyPairs = [
    { value: 'XAUUSD', label: 'XAU/USD (Gold)' },
    { value: 'EURUSD', label: 'EUR/USD' },
    { value: 'GBPUSD', label: 'GBP/USD' },
    { value: 'USDJPY', label: 'USD/JPY' },
    { value: 'USDCHF', label: 'USD/CHF' },
    { value: 'AUDUSD', label: 'AUD/USD' },
    { value: 'USDCAD', label: 'USD/CAD' },
    { value: 'NZDUSD', label: 'NZD/USD' }
  ];

  const timeframes = [
    { value: 'M1', label: '1 Minute' },
    { value: 'M5', label: '5 Minutes' },
    { value: 'M15', label: '15 Minutes' },
    { value: 'M30', label: '30 Minutes' },
    { value: 'H1', label: '1 Hour' },
    { value: 'H4', label: '4 Hours' },
    { value: 'D1', label: 'Daily' },
    { value: 'W1', label: 'Weekly' }
  ];

  const indicators = [
    { id: 'SMA', name: 'Simple Moving Average', active: true },
    { id: 'EMA', name: 'Exponential Moving Average', active: false },
    { id: 'RSI', name: 'Relative Strength Index', active: true },
    { id: 'MACD', name: 'MACD', active: false },
    { id: 'BB', name: 'Bollinger Bands', active: false },
    { id: 'ATR', name: 'Average True Range', active: false },
    { id: 'STOCH', name: 'Stochastic', active: false },
    { id: 'ADX', name: 'ADX', active: false }
  ];

  const fetchChartData = async () => {
    const response = await fetch('https://api.example.com/chart-data');
    const data = await response.json();
    return data;
  };

  useEffect(() => {
    fetchChartData().then(data => setChartData(data));
  }, [selectedPair, selectedTimeframe]);

  const toggleIndicator = (indicatorId) => {
    setActiveIndicators(prev =>
      prev?.includes(indicatorId)
        ? prev?.filter(id => id !== indicatorId)
        : [...prev, indicatorId]
    );
  };

  const patternRecognitions = [
    { pattern: 'Hammer', probability: 78, direction: 'Bullish', location: 'Support Level' },
    { pattern: 'Doji', probability: 65, direction: 'Reversal', location: 'Resistance' },
    { pattern: 'Engulfing', probability: 82, direction: 'Bearish', location: 'Key Level' }
  ];

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="TrendingUp" size={24} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Advanced Charting</h2>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" iconName="Download">
            Export
          </Button>
          <Button variant="outline" size="sm" iconName="Settings">
            Settings
          </Button>
        </div>
      </div>
      {/* Chart Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Select
          label="Currency Pair"
          options={currencyPairs}
          value={selectedPair}
          onChange={setSelectedPair}
        />
        <Select
          label="Timeframe"
          options={timeframes}
          value={selectedTimeframe}
          onChange={setSelectedTimeframe}
        />
        <div className="flex items-end">
          <Button variant="primary" size="default" iconName="Play" className="w-full">
            Start Analysis
          </Button>
        </div>
      </div>
      {/* Chart Area */}
      <div className="bg-background rounded-lg border border-border p-4 mb-6" style={{ height: '400px' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <span className="text-2xl font-data font-bold text-foreground">
              {selectedPair} {chartData?.[chartData?.length - 1]?.price || '2050.40'}
            </span>
            <span className="text-sm text-profit">+12.80 (+0.63%)</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Icon name="Clock" size={16} />
            <span>Last updated: {new Date()?.toLocaleTimeString()}</span>
          </div>
        </div>

        {/* Mock Chart Visualization */}
        <div className="relative h-80 bg-muted/20 rounded border">
          <div className="absolute inset-0 flex items-end justify-around p-4">
            {chartData?.map((data, index) => (
              <div key={index} className="flex flex-col items-center space-y-1">
                <div
                  className="w-8 bg-primary rounded-t"
                  style={{ height: `${(data?.price - 2040) * 10}px` }}
                ></div>
                <span className="text-xs text-muted-foreground font-data">{data?.time}</span>
              </div>
            ))}
          </div>

          {/* Support/Resistance Lines */}
          <div className="absolute top-16 left-0 right-0 border-t border-success border-dashed opacity-60"></div>
          <div className="absolute top-32 left-0 right-0 border-t border-destructive border-dashed opacity-60"></div>

          {/* Pattern Recognition Markers */}
          <div className="absolute top-20 left-16 w-3 h-3 bg-warning rounded-full animate-pulse"></div>
          <div className="absolute top-28 right-20 w-3 h-3 bg-accent rounded-full animate-pulse"></div>
        </div>
      </div>
      {/* Technical Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Active Indicators</h3>
          <div className="space-y-3">
            {indicators?.map((indicator) => (
              <div key={indicator?.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleIndicator(indicator?.id)}
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center ${activeIndicators?.includes(indicator?.id)
                        ? 'bg-primary border-primary' : 'border-muted-foreground'
                      }`}
                  >
                    {activeIndicators?.includes(indicator?.id) && (
                      <Icon name="Check" size={12} color="white" />
                    )}
                  </button>
                  <span className="text-sm font-medium text-foreground">{indicator?.name}</span>
                </div>
                {activeIndicators?.includes(indicator?.id) && (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-data text-success">Active</span>
                    <Icon name="Settings" size={16} className="text-muted-foreground cursor-pointer" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Pattern Recognition</h3>
          <div className="space-y-3">
            {patternRecognitions?.map((pattern, index) => (
              <div key={index} className="p-4 bg-muted/20 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">{pattern?.pattern}</span>
                  <span className={`text-sm font-data ${pattern?.direction === 'Bullish' ? 'text-success' :
                      pattern?.direction === 'Bearish' ? 'text-destructive' : 'text-warning'
                    }`}>
                    {pattern?.direction}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{pattern?.location}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-muted-foreground">Confidence:</span>
                    <span className="font-data text-foreground">{pattern?.probability}%</span>
                  </div>
                </div>
                <div className="mt-2 w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${pattern?.probability}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Fractal Analysis */}
      <div className="bg-muted/20 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Fractal Analysis</h3>
          <Button variant="ghost" size="sm" iconName="RefreshCw">
            Refresh
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-data font-bold text-success">5</div>
            <div className="text-sm text-muted-foreground">Bullish Fractals</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-data font-bold text-destructive">3</div>
            <div className="text-sm text-muted-foreground">Bearish Fractals</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-data font-bold text-warning">78%</div>
            <div className="text-sm text-muted-foreground">Fractal Strength</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartingPanel;
