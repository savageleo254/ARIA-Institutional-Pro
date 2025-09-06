import React, { useState } from 'react';
import { Treemap, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AttributionAnalysis = () => {
  const [analysisType, setAnalysisType] = useState('strategy');

  const analysisTypes = [
    { label: 'By Strategy', value: 'strategy', icon: 'Target' },
    { label: 'By Asset', value: 'asset', icon: 'Coins' },
    { label: 'By Timeframe', value: 'timeframe', icon: 'Clock' }
  ];

  // Strategy attribution data
  const strategyAttribution = [
    { name: 'LSTM Momentum', value: 8.4, size: 35, color: '#10B981' },
    { name: 'CNN Pattern', value: 6.2, size: 25, color: '#0066CC' },
    { name: 'PPO Reversal', value: 4.8, size: 20, color: '#F59E0B' },
    { name: 'Bayesian Risk', value: 3.1, size: 15, color: '#8B5CF6' },
    { name: 'Meta-RL', value: 1.2, size: 5, color: '#EF4444' }
  ];

  // Asset attribution data
  const assetAttribution = [
    { name: 'XAUUSD', value: 12.3, size: 45, color: '#F59E0B' },
    { name: 'EURUSD', value: 5.8, size: 20, color: '#0066CC' },
    { name: 'GBPUSD', value: 4.2, size: 15, color: '#10B981' },
    { name: 'USDJPY', value: 2.9, size: 12, color: '#8B5CF6' },
    { name: 'USDCHF', value: 1.5, size: 8, color: '#EF4444' }
  ];

  // Timeframe attribution data
  const timeframeAttribution = [
    { name: '1H', value: 9.8, size: 30, color: '#10B981' },
    { name: '4H', value: 7.6, size: 28, color: '#0066CC' },
    { name: '1D', value: 5.4, size: 25, color: '#F59E0B' },
    { name: '1W', value: 3.2, size: 17, color: '#8B5CF6' }
  ];

  const getAttributionData = () => {
    switch (analysisType) {
      case 'strategy':
        return strategyAttribution;
      case 'asset':
        return assetAttribution;
      case 'timeframe':
        return timeframeAttribution;
      default:
        return strategyAttribution;
    }
  };

  const formatTreemapData = (data) => {
    return data?.map(item => ({
      name: item?.name,
      size: Math.abs(item?.value) * 100, // Size based on absolute contribution
      value: item?.value,
      fill: item?.color
    }));
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload?.length) {
      const data = payload?.[0]?.payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-elevation-2">
          <div className="text-sm font-medium text-popover-foreground">{data?.name}</div>
          <div className="text-xs text-muted-foreground mt-1">
            Contribution: <span className="font-data text-foreground">{data?.value}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Factor decomposition data
  const factorData = [
    { factor: 'Alpha Generation', contribution: 15.2, type: 'positive' },
    { factor: 'Market Beta', contribution: 8.7, type: 'positive' },
    { factor: 'Momentum Factor', contribution: 6.3, type: 'positive' },
    { factor: 'Volatility Factor', contribution: 3.8, type: 'positive' },
    { factor: 'Carry Factor', contribution: 2.1, type: 'positive' },
    { factor: 'Transaction Costs', contribution: -1.8, type: 'negative' },
    { factor: 'Slippage', contribution: -0.9, type: 'negative' },
    { factor: 'Funding Costs', contribution: -0.7, type: 'negative' }
  ];

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Attribution Analysis</h2>
          <p className="text-sm text-muted-foreground mt-1">Performance breakdown and factor decomposition</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {analysisTypes?.map((type) => (
            <Button
              key={type?.value}
              variant={analysisType === type?.value ? "default" : "ghost"}
              size="sm"
              iconName={type?.icon}
              iconPosition="left"
              onClick={() => setAnalysisType(type?.value)}
              className="text-xs"
            >
              {type?.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Treemap Visualization */}
        <div className="bg-muted/10 rounded-lg p-4 border border-border/30">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Contribution Treemap - {analysisTypes?.find(t => t?.value === analysisType)?.label}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <Treemap
                data={formatTreemapData(getAttributionData())}
                dataKey="size"
                aspectRatio={4/3}
                stroke="var(--color-border)"
                strokeWidth={1}
                content={<CustomTooltip />}
              />
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attribution Table */}
        <div className="bg-muted/10 rounded-lg p-4 border border-border/30">
          <h3 className="text-lg font-semibold text-foreground mb-4">Detailed Breakdown</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {getAttributionData()?.map((item, index) => (
              <div key={index} className="flex items-center justify-between py-2 border-b border-border/30 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-sm"
                    style={{ backgroundColor: item?.color }}
                  ></div>
                  <span className="text-sm font-medium text-foreground">{item?.name}</span>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-data font-medium ${
                    item?.value > 0 ? 'text-success' : 'text-destructive'
                  }`}>
                    {item?.value > 0 ? '+' : ''}{item?.value}%
                  </div>
                  <div className="text-xs text-muted-foreground">{item?.size}% weight</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Factor Decomposition */}
      <div className="bg-muted/10 rounded-lg p-4 border border-border/30">
        <h3 className="text-lg font-semibold text-foreground mb-4">Factor Decomposition</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Factor Chart */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={factorData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis 
                  type="number" 
                  stroke="var(--color-muted-foreground)"
                  fontSize={12}
                  tickFormatter={(value) => `${value}%`}
                />
                <YAxis 
                  type="category" 
                  dataKey="factor" 
                  stroke="var(--color-muted-foreground)"
                  fontSize={12}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-popover)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    color: 'var(--color-popover-foreground)'
                  }}
                  formatter={(value) => [`${value}%`, 'Contribution']}
                />
                <Bar 
                  dataKey="contribution" 
                  fill={(entry) => entry?.contribution > 0 ? 'var(--color-success)' : 'var(--color-destructive)'}
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Factor Summary */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-success/10 rounded-lg border border-success/20">
                <div className="text-lg font-bold text-success font-data">+36.1%</div>
                <div className="text-xs text-muted-foreground">Positive Factors</div>
              </div>
              <div className="text-center p-3 bg-destructive/10 rounded-lg border border-destructive/20">
                <div className="text-lg font-bold text-destructive font-data">-3.4%</div>
                <div className="text-xs text-muted-foreground">Negative Factors</div>
              </div>
            </div>
            
            <div className="space-y-2 mt-4">
              <h4 className="text-sm font-semibold text-foreground">Key Insights</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-start space-x-2">
                  <Icon name="TrendingUp" size={14} color="var(--color-success)" className="mt-0.5" />
                  <span>Alpha generation is the primary driver of returns (+15.2%)</span>
                </div>
                <div className="flex items-start space-x-2">
                  <Icon name="Activity" size={14} color="var(--color-primary)" className="mt-0.5" />
                  <span>Market beta exposure contributes +8.7% to performance</span>
                </div>
                <div className="flex items-start space-x-2">
                  <Icon name="TrendingDown" size={14} color="var(--color-destructive)" className="mt-0.5" />
                  <span>Transaction costs impact is minimal at -1.8%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Analysis Period:</span>
              <span className="font-data text-foreground">YTD 2025</span>
            </div>
            <div className="w-px h-4 bg-border"></div>
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Net Attribution:</span>
              <span className="font-data text-success font-medium">+32.7%</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              iconName="Download"
              iconPosition="left"
              className="text-xs"
            >
              Export Analysis
            </Button>
            <Button
              variant="ghost"
              size="sm"
              iconName="RefreshCw"
              iconPosition="left"
              className="text-xs"
            >
              Refresh
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttributionAnalysis;