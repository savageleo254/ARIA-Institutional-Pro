import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const RiskMetricsPanel = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1D');
  const [selectedMetric, setSelectedMetric] = useState('var');

  const timeframes = ['1H', '4H', '1D', '1W', '1M'];

  const varData = [
    { timeframe: '1H', var95: 2.1, var99: 3.2, expectedShortfall: 4.1 },
    { timeframe: '4H', var95: 4.8, var99: 7.2, expectedShortfall: 9.3 },
    { timeframe: '1D', var95: 8.5, var99: 12.8, expectedShortfall: 16.2 },
    { timeframe: '1W', var95: 18.9, var99: 28.4, expectedShortfall: 35.7 },
    { timeframe: '1M', var95: 42.3, var99: 63.5, expectedShortfall: 79.8 }
  ];

  const stressTestResults = [
    { scenario: 'Market Crash (-20%)', impact: -45000, probability: 0.05 },
    { scenario: 'Currency Crisis', impact: -28000, probability: 0.08 },
    { scenario: 'Central Bank Shock', impact: -35000, probability: 0.03 },
    { scenario: 'Liquidity Crisis', impact: -52000, probability: 0.02 },
    { scenario: 'Flash Crash', impact: -38000, probability: 0.01 }
  ];

  const correlationData = [
    { pair: 'EURUSD', correlation: 0.85, exposure: 25.4 },
    { pair: 'GBPUSD', correlation: 0.72, exposure: 18.7 },
    { pair: 'AUDUSD', correlation: 0.68, exposure: 15.2 },
    { pair: 'NZDUSD', correlation: 0.61, exposure: 12.8 },
    { pair: 'USDCAD', correlation: -0.45, exposure: 10.3 },
    { pair: 'USDJPY', correlation: -0.32, exposure: 17.6 }
  ];

  const factorExposure = [
    { name: 'USD Strength', value: 35.2, color: '#0066CC' },
    { name: 'Risk Sentiment', value: 28.7, color: '#10B981' },
    { name: 'Interest Rates', value: 18.4, color: '#F59E0B' },
    { name: 'Commodity Prices', value: 12.1, color: '#EF4444' },
    { name: 'Volatility', value: 5.6, color: '#8B5CF6' }
  ];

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

  const getCorrelationColor = (correlation) => {
    const abs = Math.abs(correlation);
    if (abs >= 0.8) return 'text-destructive';
    if (abs >= 0.6) return 'text-warning';
    return 'text-success';
  };

  const getImpactColor = (impact) => {
    if (impact <= -40000) return 'text-destructive';
    if (impact <= -25000) return 'text-warning';
    return 'text-muted-foreground';
  };

  return (
    <div className="space-y-6">
      {/* VaR Analysis */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon name="BarChart3" size={20} color="var(--color-primary)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Value at Risk Analysis</h3>
              <p className="text-sm text-muted-foreground">Statistical risk measurement across timeframes</p>
            </div>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={varData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis
                    dataKey="timeframe"
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                  />
                  <YAxis
                    stroke="var(--color-muted-foreground)"
                    fontSize={12}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="var95" fill="var(--color-primary)" name="VaR 95%" />
                  <Bar dataKey="var99" fill="var(--color-warning)" name="VaR 99%" />
                  <Bar dataKey="expectedShortfall" fill="var(--color-destructive)" name="Expected Shortfall" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-muted/20 rounded-lg">
              <h4 className="text-sm font-semibold text-card-foreground mb-3">Current VaR ({selectedTimeframe})</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">95% Confidence</span>
                  <span className="text-sm font-data font-semibold text-primary">
                    ${varData?.find(d => d?.timeframe === selectedTimeframe)?.var95 || 0}K
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">99% Confidence</span>
                  <span className="text-sm font-data font-semibold text-warning">
                    ${varData?.find(d => d?.timeframe === selectedTimeframe)?.var99 || 0}K
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Expected Shortfall</span>
                  <span className="text-sm font-data font-semibold text-destructive">
                    ${varData?.find(d => d?.timeframe === selectedTimeframe)?.expectedShortfall || 0}K
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-muted/20 rounded-lg">
              <h4 className="text-sm font-semibold text-card-foreground mb-3">Risk Metrics</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Volatility</span>
                  <span className="text-xs font-data">18.7%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Skewness</span>
                  <span className="text-xs font-data">-0.23</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Kurtosis</span>
                  <span className="text-xs font-data">3.45</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Stress Testing */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
            <Icon name="AlertTriangle" size={20} color="var(--color-destructive)" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">Stress Test Results</h3>
            <p className="text-sm text-muted-foreground">Extreme scenario impact analysis</p>
          </div>
        </div>

        <div className="space-y-3">
          {stressTestResults?.map((test, index) => (
            <div key={index} className="p-3 bg-muted/20 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-card-foreground">{test?.scenario}</span>
                <span className="text-xs text-muted-foreground">
                  {(test?.probability * 100)?.toFixed(1)}% prob
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-lg font-data font-semibold ${getImpactColor(test?.impact)}`}>
                  ${test?.impact?.toLocaleString()}
                </span>
                <div className="w-16 h-2 bg-muted rounded-full">
                  <div
                    className="h-2 bg-destructive rounded-full"
                    style={{ width: `${Math.min((Math.abs(test?.impact) / 60000) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Correlation & Factor Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
              <Icon name="GitBranch" size={20} color="var(--color-warning)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Position Correlation</h3>
              <p className="text-sm text-muted-foreground">Cross-pair exposure analysis</p>
            </div>
          </div>

          <div className="space-y-3">
            {correlationData?.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-card-foreground">{item?.pair}</span>
                  <span className="text-xs text-muted-foreground">{item?.exposure}% exposure</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-data font-semibold ${getCorrelationColor(item?.correlation)}`}>
                    {item?.correlation > 0 ? '+' : ''}{item?.correlation?.toFixed(2)}
                  </span>
                  <div className="w-16 h-2 bg-muted rounded-full">
                    <div
                      className={`h-2 rounded-full ${Math.abs(item?.correlation) >= 0.8 ? 'bg-destructive' :
                          Math.abs(item?.correlation) >= 0.6 ? 'bg-warning' : 'bg-success'
                        }`}
                      style={{ width: `${Math.abs(item?.correlation) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <Icon name="PieChart" size={20} color="var(--color-accent)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Factor Exposure</h3>
              <p className="text-sm text-muted-foreground">Risk factor decomposition</p>
            </div>
          </div>

          <div className="flex items-center justify-center mb-4">
            <div className="w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={factorExposure}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {factorExposure?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry?.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Exposure']}
                    labelStyle={{ color: 'var(--color-foreground)' }}
                    contentStyle={{
                      backgroundColor: 'var(--color-popover)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '8px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2">
            {factorExposure?.map((factor, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: factor?.color }}
                  ></div>
                  <span className="text-sm text-card-foreground">{factor?.name}</span>
                </div>
                <span className="text-sm font-data font-semibold text-card-foreground">
                  {factor?.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RiskMetricsPanel;
