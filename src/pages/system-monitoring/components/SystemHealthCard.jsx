import React from 'react';
import Icon from '../../../components/AppIcon';

const SystemHealthCard = ({ title, status, value, unit, icon, trend, lastUpdate }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'critical':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'healthy':
        return 'bg-success/10 border-success/20';
      case 'warning':
        return 'bg-warning/10 border-warning/20';
      case 'critical':
        return 'bg-error/10 border-error/20';
      default:
        return 'bg-muted/10 border-border';
    }
  };

  const getTrendIcon = (trend) => {
    if (trend > 0) return 'TrendingUp';
    if (trend < 0) return 'TrendingDown';
    return 'Minus';
  };

  const getTrendColor = (trend) => {
    if (trend > 0) return 'text-success';
    if (trend < 0) return 'text-error';
    return 'text-muted-foreground';
  };

  return (
    <div className={`glass-panel rounded-lg p-6 ${getStatusBg(status)}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg ${getStatusBg(status)} flex items-center justify-center`}>
            <Icon name={icon} size={20} className={getStatusColor(status)} />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground capitalize">{status}</p>
          </div>
        </div>
        <div className={`w-3 h-3 rounded-full ${status === 'healthy' ? 'bg-success animate-pulse' : status === 'warning' ? 'bg-warning' : 'bg-error'}`}></div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-baseline space-x-1">
            <span className="text-2xl font-bold font-data text-foreground">{value}</span>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
          </div>
          {trend !== undefined && (
            <div className="flex items-center space-x-1 mt-1">
              <Icon name={getTrendIcon(trend)} size={14} className={getTrendColor(trend)} />
              <span className={`text-xs font-medium ${getTrendColor(trend)}`}>
                {Math.abs(trend)}%
              </span>
            </div>
          )}
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Last Update</p>
          <p className="text-xs font-data text-foreground">{lastUpdate}</p>
        </div>
      </div>
    </div>
  );
};

export default SystemHealthCard;