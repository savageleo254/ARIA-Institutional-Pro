import React, { useMemo } from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import Icon from '../../../components/AppIcon';

const EquityCurveChart = () => {
  const equityData = useMemo(() => [
    { date: '2024-01-01', equity: 1000000, drawdown: 0, highWaterMark: 1000000 },
    { date: '2024-01-15', equity: 1025000, drawdown: 0, highWaterMark: 1025000 },
    { date: '2024-02-01', equity: 1048000, drawdown: 0, highWaterMark: 1048000 },
    { date: '2024-02-15', equity: 1032000, drawdown: -1.53, highWaterMark: 1048000 },
    { date: '2024-03-01', equity: 1067000, drawdown: 0, highWaterMark: 1067000 },
    { date: '2024-03-15', equity: 1089000, drawdown: 0, highWaterMark: 1089000 },
    { date: '2024-04-01', equity: 1076000, drawdown: -1.19, highWaterMark: 1089000 },
    { date: '2024-04-15', equity: 1098000, drawdown: 0, highWaterMark: 1098000 },
    { date: '2024-05-01', equity: 1134000, drawdown: 0, highWaterMark: 1134000 },
    { date: '2024-05-15', equity: 1156000, drawdown: 0, highWaterMark: 1156000 },
    { date: '2024-06-01', equity: 1142000, drawdown: -1.21, highWaterMark: 1156000 },
    { date: '2024-06-15', equity: 1178000, drawdown: 0, highWaterMark: 1178000 },
    { date: '2024-07-01', equity: 1203000, drawdown: 0, highWaterMark: 1203000 },
    { date: '2024-07-15', equity: 1189000, drawdown: -1.16, highWaterMark: 1203000 },
    { date: '2024-08-01', equity: 1234000, drawdown: 0, highWaterMark: 1234000 },
    { date: '2024-08-15', equity: 1267000, drawdown: 0, highWaterMark: 1267000 },
    { date: '2024-09-01', equity: 1289000, drawdown: 0, highWaterMark: 1289000 },
    { date: '2024-09-03', equity: 1295000, drawdown: 0, highWaterMark: 1295000 }
  ], []);

  const currentEquity = equityData?.[equityData?.length - 1]?.equity || 0;
  const initialEquity = equityData?.[0]?.equity || 0;
  const totalReturn = ((currentEquity - initialEquity) / initialEquity) * 100;
  const maxDrawdown = Math.min(...equityData?.map(d => d?.drawdown));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      const data = payload?.[0]?.payload;
      return (
        <div className="bg-popover border border-border rounded-lg p-3 shadow-elevation-2">
          <p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm">
              <span className="text-muted-foreground">Equity: </span>
              <span className="font-data text-foreground">${data?.equity?.toLocaleString()}</span>
            </p>
            {data?.drawdown !== 0 && (
              <p className="text-sm">
                <span className="text-muted-foreground">Drawdown: </span>
                <span className="font-data text-destructive">{data?.drawdown?.toFixed(2)}%</span>
              </p>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name="TrendingUp" size={20} color="var(--color-primary)" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">Equity Curve</h3>
            <p className="text-sm text-muted-foreground">Real-time account performance</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Total Return</p>
            <p className={`text-lg font-data font-semibold ${totalReturn >= 0 ? 'text-success' : 'text-destructive'}`}>
              {totalReturn >= 0 ? '+' : ''}{totalReturn?.toFixed(2)}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Max Drawdown</p>
            <p className="text-lg font-data font-semibold text-destructive">
              {maxDrawdown?.toFixed(2)}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Current Equity</p>
            <p className="text-lg font-data font-semibold text-card-foreground">
              ${currentEquity?.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={equityData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <defs>
              <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-destructive)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--color-destructive)" stopOpacity={0.05}/>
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
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="equity"
              stroke="var(--color-primary)"
              strokeWidth={2}
              fill="url(#equityGradient)"
            />
            <Line
              type="monotone"
              dataKey="highWaterMark"
              stroke="var(--color-success)"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-primary rounded-full"></div>
            <span className="text-xs text-muted-foreground">Account Equity</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-1 bg-success rounded-full"></div>
            <span className="text-xs text-muted-foreground">High Water Mark</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${totalReturn >= 0 ? 'bg-success' : 'bg-destructive'} animate-pulse`}></div>
          <span className="text-xs text-muted-foreground">Live Updates</span>
        </div>
      </div>
    </div>
  );
};

export default EquityCurveChart;