import React from 'react';
import Icon from '../../../components/AppIcon';

const ExecutionMetrics = ({ metrics }) => {
  const getLatencyColor = (latency) => {
    if (latency < 10) return 'text-success';
    if (latency < 50) return 'text-warning';
    return 'text-destructive';
  };

  const getFillRateColor = (rate) => {
    if (rate >= 95) return 'text-success';
    if (rate >= 85) return 'text-warning';
    return 'text-destructive';
  };

  const getSlippageColor = (slippage) => {
    if (slippage < 1) return 'text-success';
    if (slippage < 3) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Execution Metrics</h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">Real-time</span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Average Latency */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="Zap" size={20} className="text-primary" />
            <span className={`text-sm font-medium ${getLatencyColor(metrics?.avgLatency)}`}>
              {metrics?.avgLatency}ms
            </span>
          </div>
          <div className="text-sm font-medium text-foreground mb-1">Avg Latency</div>
          <div className="text-xs text-muted-foreground">Last 100 orders</div>
          <div className="mt-2 flex items-center space-x-2">
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  metrics?.avgLatency < 10 ? 'bg-success' : 
                  metrics?.avgLatency < 50 ? 'bg-warning' : 'bg-destructive'
                }`}
                style={{ width: `${Math.min(100, (metrics?.avgLatency / 100) * 100)}%` }}
              ></div>
            </div>
            <span className="text-xs text-muted-foreground">100ms</span>
          </div>
        </div>

        {/* Fill Rate */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="Target" size={20} className="text-success" />
            <span className={`text-sm font-medium ${getFillRateColor(metrics?.fillRate)}`}>
              {metrics?.fillRate}%
            </span>
          </div>
          <div className="text-sm font-medium text-foreground mb-1">Fill Rate</div>
          <div className="text-xs text-muted-foreground">Today's orders</div>
          <div className="mt-2 flex items-center space-x-2">
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getFillRateColor(metrics?.fillRate)}`}
                style={{ width: `${metrics?.fillRate}%` }}
              ></div>
            </div>
            <span className="text-xs text-muted-foreground">100%</span>
          </div>
        </div>

        {/* Average Slippage */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="TrendingDown" size={20} className="text-warning" />
            <span className={`text-sm font-medium ${getSlippageColor(metrics?.avgSlippage)}`}>
              {metrics?.avgSlippage} pips
            </span>
          </div>
          <div className="text-sm font-medium text-foreground mb-1">Avg Slippage</div>
          <div className="text-xs text-muted-foreground">Market orders</div>
          <div className="mt-2 flex items-center space-x-2">
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${getSlippageColor(metrics?.avgSlippage)}`}
                style={{ width: `${Math.min(100, (metrics?.avgSlippage / 5) * 100)}%` }}
              ></div>
            </div>
            <span className="text-xs text-muted-foreground">5 pips</span>
          </div>
        </div>

        {/* Rejection Rate */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="XCircle" size={20} className="text-destructive" />
            <span className={`text-sm font-medium ${
              metrics?.rejectionRate < 2 ? 'text-success' : 
              metrics?.rejectionRate < 5 ? 'text-warning' : 'text-destructive'
            }`}>
              {metrics?.rejectionRate}%
            </span>
          </div>
          <div className="text-sm font-medium text-foreground mb-1">Rejection Rate</div>
          <div className="text-xs text-muted-foreground">Last 24 hours</div>
          <div className="mt-2 flex items-center space-x-2">
            <div className="flex-1 bg-muted rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  metrics?.rejectionRate < 2 ? 'bg-success' : 
                  metrics?.rejectionRate < 5 ? 'bg-warning' : 'bg-destructive'
                }`}
                style={{ width: `${Math.min(100, (metrics?.rejectionRate / 10) * 100)}%` }}
              ></div>
            </div>
            <span className="text-xs text-muted-foreground">10%</span>
          </div>
        </div>
      </div>
      {/* Detailed Metrics */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Order Flow Analysis */}
        <div className="bg-muted/30 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
            <Icon name="BarChart3" size={16} className="mr-2" />
            Order Flow Analysis
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Market Orders</span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-muted rounded-full h-2">
                  <div className="w-3/4 h-2 bg-primary rounded-full"></div>
                </div>
                <span className="text-sm font-data">75%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Limit Orders</span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-muted rounded-full h-2">
                  <div className="w-1/4 h-2 bg-success rounded-full"></div>
                </div>
                <span className="text-sm font-data">25%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Stop Orders</span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-muted rounded-full h-2">
                  <div className="w-1/12 h-2 bg-warning rounded-full"></div>
                </div>
                <span className="text-sm font-data">8%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Liquidity Analysis */}
        <div className="bg-muted/30 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
            <Icon name="Droplets" size={16} className="mr-2" />
            Liquidity Zones
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">High Liquidity</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-success rounded-full"></div>
                <span className="text-sm font-data">$2000.00-$2005.00</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Medium Liquidity</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-warning rounded-full"></div>
                <span className="text-sm font-data">$1995.00-$2000.00</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Low Liquidity</span>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-destructive rounded-full"></div>
                <span className="text-sm font-data">$2005.00+</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Recent Execution History */}
      <div className="mt-6">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center">
          <Icon name="Clock" size={16} className="mr-2" />
          Recent Executions
        </h3>
        <div className="space-y-2">
          {metrics?.recentExecutions?.map((execution, index) => (
            <div key={index} className="flex items-center justify-between py-2 px-3 bg-muted/20 rounded-md">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  execution?.status === 'filled' ? 'bg-success' : 
                  execution?.status === 'partial' ? 'bg-warning' : 'bg-destructive'
                }`}></div>
                <span className="text-sm font-medium">{execution?.pair}</span>
                <span className="text-xs px-2 py-1 bg-muted rounded-full">
                  {execution?.side?.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <span className="font-data">{execution?.quantity} lots</span>
                <span className={`font-data ${getLatencyColor(execution?.latency)}`}>
                  {execution?.latency}ms
                </span>
                <span className="text-muted-foreground">
                  {new Date(execution.timestamp)?.toLocaleTimeString('en-US', { 
                    hour12: false, 
                    hour: '2-digit', 
                    minute: '2-digit', 
                    second: '2-digit' 
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ExecutionMetrics;