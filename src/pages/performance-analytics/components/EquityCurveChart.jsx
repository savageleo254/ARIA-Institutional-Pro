import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { performanceAPI } from '../../../utils/api';

import Button from '../../../components/ui/Button';

const EquityCurveChart = () => {
  const [timeframe, setTimeframe] = useState('1M');
  const [chartType, setChartType] = useState('equity');
  const [equityData, setEquityData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const timeframes = [
    { label: '1W', value: '1W' },
    { label: '1M', value: '1M' },
    { label: '3M', value: '3M' },
    { label: '6M', value: '6M' },
    { label: '1Y', value: '1Y' },
    { label: 'ALL', value: 'ALL' }
  ];

  const chartTypes = [
    { label: 'Equity Curve', value: 'equity', icon: 'TrendingUp' },
    { label: 'Drawdown', value: 'drawdown', icon: 'TrendingDown' },
    { label: 'Returns', value: 'returns', icon: 'BarChart3' }
  ];

  useEffect(() => {
    const fetchEquityData = async () => {
      try {
        setLoading(true);
        const data = await performanceAPI.getEquityCurve(30); // Default to 30 days
        setEquityData(data);
      } catch (err) {
        setError('Failed to load equity data');
        console.error('Error fetching equity curve:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEquityData();
  }, [timeframe]);

  const formatTooltipValue = (value, name) => {
    if (name === 'equity') {
      return [`$${value?.toLocaleString()}`, 'Account Equity'];
    } else if (name === 'drawdown') {
      return [`${value}%`, 'Drawdown'];
    } else if (name === 'returns') {
      return [`${value}%`, 'Returns'];
    }
    return [value, name];
  };

  const getChartColor = () => {
    switch (chartType) {
      case 'equity':
        return 'var(--color-success)';
      case 'drawdown':
        return 'var(--color-destructive)';
      case 'returns':
        return 'var(--color-primary)';
      default:
        return 'var(--color-primary)';
    }
  };

  const renderChart = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-muted-foreground">Loading chart data...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-destructive">{error}</div>
        </div>
      );
    }

    if (equityData.length === 0) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-muted-foreground">No equity data available</div>
        </div>
      );
    }

    if (chartType === 'equity') {
      return (
        <AreaChart data={equityData}>
          <defs>
            <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis 
            dataKey="date" 
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => new Date(value)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
          <YAxis 
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => `$${(value / 1000)?.toFixed(0)}K`}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'var(--color-popover)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              color: 'var(--color-popover-foreground)'
            }}
            formatter={formatTooltipValue}
            labelFormatter={(value) => new Date(value)?.toLocaleDateString()}
          />
          <Area
            type="monotone"
            dataKey="equity"
            stroke="var(--color-success)"
            strokeWidth={2}
            fill="url(#equityGradient)"
          />
        </AreaChart>
      );
    } else if (chartType === 'drawdown') {
      return (
        <AreaChart data={equityData}>
          <defs>
            <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-destructive)" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="var(--color-destructive)" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis 
            dataKey="date" 
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => new Date(value)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
          <YAxis 
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'var(--color-popover)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              color: 'var(--color-popover-foreground)'
            }}
            formatter={formatTooltipValue}
            labelFormatter={(value) => new Date(value)?.toLocaleDateString()}
          />
          <Area
            type="monotone"
            dataKey="drawdown"
            stroke="var(--color-destructive)"
            strokeWidth={2}
            fill="url(#drawdownGradient)"
          />
        </AreaChart>
      );
    } else {
      return (
        <LineChart data={equityData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis 
            dataKey="date" 
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => new Date(value)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          />
          <YAxis 
            stroke="var(--color-muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'var(--color-popover)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              color: 'var(--color-popover-foreground)'
            }}
            formatter={formatTooltipValue}
            labelFormatter={(value) => new Date(value)?.toLocaleDateString()}
          />
          <Line
            type="monotone"
            dataKey="returns"
            stroke="var(--color-primary)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      );
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Performance Charts</h2>
          <p className="text-sm text-muted-foreground mt-1">Historical performance visualization</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          {/* Chart Type Selector */}
          <div className="flex items-center space-x-2">
            {chartTypes?.map((type) => (
              <Button
                key={type?.value}
                variant={chartType === type?.value ? "default" : "ghost"}
                size="sm"
                iconName={type?.icon}
                iconPosition="left"
                onClick={() => setChartType(type?.value)}
                className="text-xs"
              >
                {type?.label}
              </Button>
            ))}
          </div>
          
          {/* Timeframe Selector */}
          <div className="flex items-center space-x-1 bg-muted/20 rounded-lg p-1">
            {timeframes?.map((tf) => (
              <button
                key={tf?.value}
                onClick={() => setTimeframe(tf?.value)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
                  timeframe === tf?.value
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                {tf?.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-success font-data">+46.7%</div>
            <div className="text-xs text-muted-foreground">Total Return</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-foreground font-data">-8.23%</div>
            <div className="text-xs text-muted-foreground">Max Drawdown</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-foreground font-data">2.14</div>
            <div className="text-xs text-muted-foreground">Sharpe Ratio</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-foreground font-data">247 days</div>
            <div className="text-xs text-muted-foreground">Period</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquityCurveChart;
