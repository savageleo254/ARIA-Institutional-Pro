import React from 'react';
import Icon from '../../../components/AppIcon';

const PerformanceOverview = () => {
  const performanceMetrics = [
    {
      id: 1,
      title: "Total Return",
      value: "+24.67%",
      change: "+2.34%",
      changeType: "positive",
      icon: "TrendingUp",
      description: "Year-to-date performance"
    },
    {
      id: 2,
      title: "Sharpe Ratio",
      value: "2.14",
      change: "+0.12",
      changeType: "positive",
      icon: "Target",
      description: "Risk-adjusted returns"
    },
    {
      id: 3,
      title: "Win Rate",
      value: "68.4%",
      change: "-1.2%",
      changeType: "negative",
      icon: "Award",
      description: "Percentage of winning trades"
    },
    {
      id: 4,
      title: "Profit Factor",
      value: "1.87",
      change: "+0.05",
      changeType: "positive",
      icon: "Calculator",
      description: "Gross profit / Gross loss"
    },
    {
      id: 5,
      title: "Max Drawdown",
      value: "-8.23%",
      change: "+1.45%",
      changeType: "positive",
      icon: "TrendingDown",
      description: "Maximum peak-to-trough decline"
    },
    {
      id: 6,
      title: "Calmar Ratio",
      value: "3.00",
      change: "+0.18",
      changeType: "positive",
      icon: "Shield",
      description: "Annual return / Max drawdown"
    }
  ];

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Performance Overview</h2>
          <p className="text-sm text-muted-foreground mt-1">Key performance indicators and metrics</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          <span className="text-xs font-medium text-muted-foreground">Live</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {performanceMetrics?.map((metric) => (
          <div key={metric?.id} className="bg-muted/20 rounded-lg p-4 border border-border/50 hover:bg-muted/30 transition-colors duration-200">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Icon name={metric?.icon} size={16} color="var(--color-primary)" />
                </div>
                <h3 className="text-sm font-medium text-foreground">{metric?.title}</h3>
              </div>
              <div className={`flex items-center space-x-1 text-xs font-medium ${
                metric?.changeType === 'positive' ? 'text-success' : 'text-destructive'
              }`}>
                <Icon 
                  name={metric?.changeType === 'positive' ? 'ArrowUp' : 'ArrowDown'} 
                  size={12} 
                />
                <span>{metric?.change}</span>
              </div>
            </div>
            
            <div className="mb-2">
              <div className="text-2xl font-bold text-foreground font-data">{metric?.value}</div>
            </div>
            
            <p className="text-xs text-muted-foreground">{metric?.description}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Last Updated:</span>
              <span className="font-data text-foreground">2025-09-03 14:05:02</span>
            </div>
            <div className="w-px h-4 bg-border"></div>
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Data Points:</span>
              <span className="font-data text-foreground">2,847</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Icon name="RefreshCw" size={14} color="var(--color-muted-foreground)" />
            <span className="text-muted-foreground">Auto-refresh: 30s</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceOverview;