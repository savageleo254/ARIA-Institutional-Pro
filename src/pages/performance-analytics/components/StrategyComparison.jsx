import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import Button from '../../../components/ui/Button';

const StrategyComparison = () => {
  const [viewType, setViewType] = useState('performance');

  const strategies = [
    {
      id: 1,
      name: "LSTM Momentum",
      returns: 18.4,
      sharpe: 2.1,
      maxDrawdown: -5.2,
      winRate: 72.3,
      trades: 156,
      allocation: 35,
      status: "active",
      color: "#10B981"
    },
    {
      id: 2,
      name: "CNN Pattern",
      returns: 14.7,
      sharpe: 1.8,
      maxDrawdown: -7.1,
      winRate: 68.9,
      trades: 203,
      allocation: 25,
      status: "active",
      color: "#0066CC"
    },
    {
      id: 3,
      name: "PPO Reversal",
      returns: 12.3,
      sharpe: 1.6,
      maxDrawdown: -6.8,
      winRate: 65.4,
      trades: 189,
      allocation: 20,
      status: "active",
      color: "#F59E0B"
    },
    {
      id: 4,
      name: "Bayesian Risk",
      returns: 9.8,
      sharpe: 1.4,
      maxDrawdown: -4.3,
      winRate: 61.2,
      trades: 134,
      allocation: 15,
      status: "active",
      color: "#8B5CF6"
    },
    {
      id: 5,
      name: "Meta-RL Adaptive",
      returns: 6.2,
      sharpe: 1.1,
      maxDrawdown: -8.9,
      winRate: 58.7,
      trades: 98,
      allocation: 5,
      status: "testing",
      color: "#EF4444"
    }
  ];

  const performanceData = strategies?.map(strategy => ({
    name: strategy?.name?.split(' ')?.[0],
    returns: strategy?.returns,
    sharpe: strategy?.sharpe,
    drawdown: Math.abs(strategy?.maxDrawdown),
    winRate: strategy?.winRate
  }));

  const allocationData = strategies?.filter(s => s?.status === 'active')?.map(strategy => ({
    name: strategy?.name,
    value: strategy?.allocation,
    color: strategy?.color
  }));

  const viewTypes = [
    { label: 'Performance', value: 'performance', icon: 'BarChart3' },
    { label: 'Allocation', value: 'allocation', icon: 'PieChart' },
    { label: 'Risk Metrics', value: 'risk', icon: 'Shield' }
  ];

  const formatTooltipValue = (value, name) => {
    if (name === 'returns') return [`${value}%`, 'Returns'];
    if (name === 'sharpe') return [value, 'Sharpe Ratio'];
    if (name === 'drawdown') return [`-${value}%`, 'Max Drawdown'];
    if (name === 'winRate') return [`${value}%`, 'Win Rate'];
    return [value, name];
  };

  const renderChart = () => {
    if (viewType === 'allocation') {
      return (
        <div className="flex flex-col lg:flex-row items-center justify-center space-y-6 lg:space-y-0 lg:space-x-8">
          <div className="w-64 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {allocationData?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry?.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-popover)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                    color: 'var(--color-popover-foreground)'
                  }}
                  formatter={(value) => [`${value}%`, 'Allocation']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            {allocationData?.map((item, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: item?.color }}
                ></div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-foreground">{item?.name}</div>
                  <div className="text-xs text-muted-foreground">{item?.value}% allocation</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    } else {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={performanceData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="name" 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-popover)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                color: 'var(--color-popover-foreground)'
              }}
              formatter={formatTooltipValue}
            />
            {viewType === 'performance' && (
              <>
                <Bar dataKey="returns" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sharpe" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </>
            )}
            {viewType === 'risk' && (
              <>
                <Bar dataKey="drawdown" fill="var(--color-destructive)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="winRate" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
              </>
            )}
          </BarChart>
        </ResponsiveContainer>
      );
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Strategy Comparison</h2>
          <p className="text-sm text-muted-foreground mt-1">Performance analysis across trading strategies</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {viewTypes?.map((type) => (
            <Button
              key={type?.value}
              variant={viewType === type?.value ? "default" : "ghost"}
              size="sm"
              iconName={type?.icon}
              iconPosition="left"
              onClick={() => setViewType(type?.value)}
              className="text-xs"
            >
              {type?.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="h-80 w-full mb-6">
        {renderChart()}
      </div>
      {/* Strategy Details Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2 text-muted-foreground font-medium">Strategy</th>
              <th className="text-right py-3 px-2 text-muted-foreground font-medium">Returns</th>
              <th className="text-right py-3 px-2 text-muted-foreground font-medium">Sharpe</th>
              <th className="text-right py-3 px-2 text-muted-foreground font-medium">Max DD</th>
              <th className="text-right py-3 px-2 text-muted-foreground font-medium">Win Rate</th>
              <th className="text-right py-3 px-2 text-muted-foreground font-medium">Trades</th>
              <th className="text-center py-3 px-2 text-muted-foreground font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {strategies?.map((strategy) => (
              <tr key={strategy?.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                <td className="py-3 px-2">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: strategy?.color }}
                    ></div>
                    <span className="font-medium text-foreground">{strategy?.name}</span>
                  </div>
                </td>
                <td className="py-3 px-2 text-right font-data">
                  <span className={strategy?.returns > 0 ? 'text-success' : 'text-destructive'}>
                    {strategy?.returns > 0 ? '+' : ''}{strategy?.returns}%
                  </span>
                </td>
                <td className="py-3 px-2 text-right font-data text-foreground">{strategy?.sharpe}</td>
                <td className="py-3 px-2 text-right font-data text-destructive">{strategy?.maxDrawdown}%</td>
                <td className="py-3 px-2 text-right font-data text-foreground">{strategy?.winRate}%</td>
                <td className="py-3 px-2 text-right font-data text-foreground">{strategy?.trades}</td>
                <td className="py-3 px-2 text-center">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    strategy?.status === 'active' ?'bg-success/10 text-success' :'bg-warning/10 text-warning'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                      strategy?.status === 'active' ? 'bg-success' : 'bg-warning'
                    }`}></div>
                    {strategy?.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Active Strategies:</span>
              <span className="font-data text-foreground">4</span>
            </div>
            <div className="w-px h-4 bg-border"></div>
            <div className="flex items-center space-x-2">
              <span className="text-muted-foreground">Total Allocation:</span>
              <span className="font-data text-foreground">95%</span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
            className="text-xs"
          >
            Export Report
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StrategyComparison;