import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const EmergencyControls = () => {
  const [isStopAllActive, setIsStopAllActive] = useState(false);
  const [isPauseActive, setIsPauseActive] = useState(false);
  const [drawdownKillActive, setDrawdownKillActive] = useState(true);
  const [maxDrawdownLimit, setMaxDrawdownLimit] = useState(5.0);

  const handleStopAll = () => {
    setIsStopAllActive(true);
    // Simulate emergency stop
    setTimeout(() => setIsStopAllActive(false), parseInt(import.meta.env.VITE_EMERGENCY_TIMEOUT) || 3000);
  };

  const handlePauseTrading = () => {
    setIsPauseActive(!isPauseActive);
  };

  const emergencyActions = [
    {
      id: 'stop-all',
      title: 'STOP ALL TRADING',
      description: 'Immediately halt all trading activities and close open positions',
      icon: 'Square',
      variant: 'destructive',
      action: handleStopAll,
      active: isStopAllActive,
      critical: true
    },
    {
      id: 'pause-trading',
      title: 'PAUSE TRADING',
      description: 'Temporarily suspend new position entries',
      icon: 'Pause',
      variant: 'outline',
      action: handlePauseTrading,
      active: isPauseActive,
      critical: false
    },
    {
      id: 'close-losing',
      title: 'CLOSE LOSING POSITIONS',
      description: 'Close all positions currently in negative P&L',
      icon: 'TrendingDown',
      variant: 'outline',
      action: () => {}, // Emergency action handler
      active: false,
      critical: false
    }
  ];

  const riskLimits = [
    {
      label: 'Max Risk Per Trade',
      current: 2.5,
      limit: 3.0,
      unit: '%',
      status: 'safe'
    },
    {
      label: 'Daily Loss Limit',
      current: 1.2,
      limit: 2.0,
      unit: '%',
      status: 'safe'
    },
    {
      label: 'Total Exposure',
      current: 85.4,
      limit: 100.0,
      unit: '%',
      status: 'warning'
    },
    {
      label: 'Open Positions',
      current: 12,
      limit: 15,
      unit: '',
      status: 'safe'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'text-success';
      case 'warning': return 'text-warning';
      case 'danger': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getProgressColor = (status) => {
    switch (status) {
      case 'safe': return 'bg-success';
      case 'warning': return 'bg-warning';
      case 'danger': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

  return (
    <div className="space-y-6">
      {/* Emergency Actions */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
            <Icon name="AlertTriangle" size={20} color="var(--color-destructive)" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">Emergency Controls</h3>
            <p className="text-sm text-muted-foreground">Immediate risk mitigation actions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {emergencyActions?.map((action) => (
            <div
              key={action?.id}
              className={`p-4 rounded-lg border transition-all duration-200 ${
                action?.critical 
                  ? 'border-destructive/20 bg-destructive/5' :'border-border bg-muted/20'
              } ${action?.active ? 'ring-2 ring-destructive' : ''}`}
            >
              <div className="flex items-center justify-between mb-3">
                <Icon 
                  name={action?.icon} 
                  size={20} 
                  color={action?.critical ? 'var(--color-destructive)' : 'var(--color-muted-foreground)'} 
                />
                {action?.active && (
                  <div className="w-2 h-2 bg-destructive rounded-full animate-pulse"></div>
                )}
              </div>
              
              <h4 className={`font-semibold text-sm mb-2 ${
                action?.critical ? 'text-destructive' : 'text-card-foreground'
              }`}>
                {action?.title}
              </h4>
              
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                {action?.description}
              </p>
              
              <Button
                variant={action?.active ? 'destructive' : action?.variant}
                size="sm"
                fullWidth
                onClick={action?.action}
                disabled={action?.active && action?.id === 'stop-all'}
                iconName={action?.active ? 'Check' : action?.icon}
                iconPosition="left"
                className={action?.critical ? 'font-semibold' : ''}
              >
                {action?.active ? 
                  (action?.id === 'stop-all' ? 'STOPPING...' : 'ACTIVE') : 
                  action?.title
                }
              </Button>
            </div>
          ))}
        </div>
      </div>
      {/* Risk Limits Monitor */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
              <Icon name="Shield" size={20} color="var(--color-warning)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Risk Limits Monitor</h3>
              <p className="text-sm text-muted-foreground">Real-time exposure tracking</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs text-muted-foreground">Active Monitoring</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {riskLimits?.map((limit, index) => {
            const percentage = (limit?.current / limit?.limit) * 100;
            
            return (
              <div key={index} className="p-4 bg-muted/20 rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-card-foreground">{limit?.label}</span>
                  <span className={`text-xs font-semibold ${getStatusColor(limit?.status)}`}>
                    {limit?.status?.toUpperCase()}
                  </span>
                </div>
                <div className="mb-3">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-lg font-data font-semibold text-card-foreground">
                      {limit?.current}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {limit?.limit}{limit?.unit}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(limit?.status)}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  {percentage?.toFixed(1)}% of limit
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Drawdown Kill Switch */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
              <Icon name="Zap" size={20} color="var(--color-destructive)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Drawdown Kill Switch</h3>
              <p className="text-sm text-muted-foreground">Automatic trading halt on excessive losses</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className={`text-sm font-medium ${drawdownKillActive ? 'text-success' : 'text-muted-foreground'}`}>
              {drawdownKillActive ? 'ACTIVE' : 'INACTIVE'}
            </span>
            <button
              onClick={() => setDrawdownKillActive(!drawdownKillActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                drawdownKillActive ? 'bg-success' : 'bg-muted'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  drawdownKillActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-muted/20 rounded-lg">
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Max Drawdown Limit
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={maxDrawdownLimit}
                onChange={(e) => setMaxDrawdownLimit(parseFloat(e?.target?.value))}
                className="flex-1 px-3 py-2 bg-input border border-border rounded-md text-sm font-data"
                step="0.1"
                min="0"
                max="20"
              />
              <span className="text-sm text-muted-foreground">%</span>
            </div>
          </div>
          
          <div className="p-4 bg-muted/20 rounded-lg">
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Current Drawdown
            </label>
            <div className="text-lg font-data font-semibold text-success">
              -1.2%
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Within safe limits
            </div>
          </div>
          
          <div className="p-4 bg-muted/20 rounded-lg">
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Time to Reset
            </label>
            <div className="text-lg font-data font-semibold text-card-foreground">
              --:--
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              No reset needed
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyControls;