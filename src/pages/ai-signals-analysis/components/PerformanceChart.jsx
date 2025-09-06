import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PerformanceChart = ({ models }) => {
  const [selectedMetric, setSelectedMetric] = useState('accuracy');
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [chartType, setChartType] = useState('line');

  const metrics = [
    { value: 'accuracy', label: 'Accuracy %', color: '#10B981' },
    { value: 'sharpe', label: 'Sharpe Ratio', color: '#F59E0B' },
    { value: 'drawdown', label: 'Max Drawdown %', color: '#EF4444' },
    { value: 'profit', label: 'Profit Factor', color: '#8B5CF6' }
  ];

  const periods = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '1y', label: '1 Year' }
  ];

  // Mock time series data for model performance
  const generateTimeSeriesData = () => {
    const days = selectedPeriod === '7d' ? 7 : selectedPeriod === '30d' ? 30 : selectedPeriod === '90d' ? 90 : 365;
    const data = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date?.setDate(date?.getDate() - (days - i));
      
      const dataPoint = {
        date: date?.toISOString()?.split('T')?.[0],
        timestamp: date?.getTime()
      };

      models?.forEach(model => {
        const baseValue = selectedMetric === 'accuracy' ? model?.accuracy :
                         selectedMetric === 'sharpe' ? model?.sharpeRatio * 100 :
                         selectedMetric === 'drawdown' ? model?.maxDrawdown :
                         model?.profitFactor * 100;
        
        // Add some realistic variation
        const variation = (Math.random() - 0.5) * 10;
        dataPoint[model.id] = Math.max(0, baseValue + variation);
      });

      data?.push(dataPoint);
    }
    
    return data;
  };

  const chartData = generateTimeSeriesData();
  const selectedMetricData = metrics?.find(m => m?.value === selectedMetric);

  const formatTooltipValue = (value, name) => {
    const model = models?.find(m => m?.id === name);
    const suffix = selectedMetric === 'accuracy' || selectedMetric === 'drawdown' ? '%' : '';
    return [`${value?.toFixed(2)}${suffix}`, model?.name || name];
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-elevation-2">
          <p className="text-sm font-medium text-foreground mb-2">{label}</p>
          {payload?.map((entry, index) => {
            const model = models?.find(m => m?.id === entry?.dataKey);
            return (
              <div key={index} className="flex items-center space-x-2 text-sm">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: entry?.color }}
                />
                <span className="text-muted-foreground">{model?.name}:</span>
                <span className="font-data font-medium text-foreground">
                  {formatTooltipValue(entry?.value, entry?.dataKey)?.[0]}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-accent rounded-lg flex items-center justify-center">
            <Icon name="TrendingUp" size={20} color="white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Model Performance Over Time</h3>
            <p className="text-sm text-muted-foreground">Historical accuracy and risk metrics</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e?.target?.value)}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
          >
            {metrics?.map(metric => (
              <option key={metric?.value} value={metric?.value}>{metric?.label}</option>
            ))}
          </select>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e?.target?.value)}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
          >
            {periods?.map(period => (
              <option key={period?.value} value={period?.value}>{period?.label}</option>
            ))}
          </select>
          <div className="flex items-center bg-background border border-border rounded-md">
            <Button
              variant={chartType === 'line' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setChartType('line')}
              iconName="TrendingUp"
              className="rounded-r-none border-r border-border"
            />
            <Button
              variant={chartType === 'area' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setChartType('area')}
              iconName="AreaChart"
              className="rounded-l-none"
            />
          </div>
        </div>
      </div>
      {/* Chart Container */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'line' ? (
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                tickFormatter={(value) => `${value?.toFixed(0)}${selectedMetric === 'accuracy' || selectedMetric === 'drawdown' ? '%' : ''}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ color: 'var(--color-foreground)' }}
                formatter={(value) => models?.find(m => m?.id === value)?.name || value}
              />
              {models?.map((model, index) => (
                <Line
                  key={model?.id}
                  type="monotone"
                  dataKey={model?.id}
                  stroke={model?.color}
                  strokeWidth={2}
                  dot={{ fill: model?.color, strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: model?.color, strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                tickFormatter={(value) => `${value?.toFixed(0)}${selectedMetric === 'accuracy' || selectedMetric === 'drawdown' ? '%' : ''}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                wrapperStyle={{ color: 'var(--color-foreground)' }}
                formatter={(value) => models?.find(m => m?.id === value)?.name || value}
              />
              {models?.map((model, index) => (
                <Area
                  key={model?.id}
                  type="monotone"
                  dataKey={model?.id}
                  stackId="1"
                  stroke={model?.color}
                  fill={model?.color}
                  fillOpacity={0.3}
                />
              ))}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
      {/* Performance Summary */}
      <div className="mt-6 pt-4 border-t border-border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {models?.map((model) => {
            const currentValue = selectedMetric === 'accuracy' ? model?.accuracy :
                               selectedMetric === 'sharpe' ? model?.sharpeRatio :
                               selectedMetric === 'drawdown' ? model?.maxDrawdown :
                               model?.profitFactor;
            
            const suffix = selectedMetric === 'accuracy' || selectedMetric === 'drawdown' ? '%' : '';
            
            return (
              <div key={model?.id} className="bg-background rounded-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center ${model?.bgColor}`}>
                    <Icon name={model?.icon} size={16} color="white" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{model?.name}</span>
                </div>
                <div className="text-xl font-bold font-data text-foreground">
                  {currentValue}{suffix}
                </div>
                <div className="text-xs text-muted-foreground">
                  Current {selectedMetricData?.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Action Buttons */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
          >
            Export Chart
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconName="Share"
            iconPosition="left"
          >
            Share Analysis
          </Button>
        </div>
        
        <div className="text-xs text-muted-foreground">
          Last updated: {new Date()?.toLocaleString()}
        </div>
      </div>
    </div>
  );
};

export default PerformanceChart;