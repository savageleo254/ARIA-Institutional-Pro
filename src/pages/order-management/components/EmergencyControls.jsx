import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const EmergencyControls = ({ onEmergencyAction, systemStatus }) => {
  const [confirmAction, setConfirmAction] = useState(null);
  const [countdown, setCountdown] = useState(0);

  const emergencyActions = [
    {
      id: 'stop_all',
      label: 'STOP ALL TRADING',
      description: 'Immediately halt all trading activities and cancel pending orders',
      icon: 'Square',
      variant: 'destructive',
      requiresConfirmation: true,
      countdownSeconds: 5
    },
    {
      id: 'close_all_positions',
      label: 'CLOSE ALL POSITIONS',
      description: 'Market close all open positions at current prices',
      icon: 'X',
      variant: 'destructive',
      requiresConfirmation: true,
      countdownSeconds: 3
    },
    {
      id: 'cancel_all_orders',
      label: 'CANCEL ALL ORDERS',
      description: 'Cancel all pending orders across all currency pairs',
      icon: 'XCircle',
      variant: 'outline',
      requiresConfirmation: true,
      countdownSeconds: 2
    },
    {
      id: 'pause_trading',
      label: 'PAUSE TRADING',
      description: 'Temporarily suspend new order submissions',
      icon: 'Pause',
      variant: 'warning',
      requiresConfirmation: false
    }
  ];

  const handleEmergencyAction = (actionId) => {
    const action = emergencyActions?.find(a => a?.id === actionId);
    
    if (action?.requiresConfirmation) {
      setConfirmAction(action);
      if (action?.countdownSeconds) {
        setCountdown(action?.countdownSeconds);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } else {
      onEmergencyAction(actionId);
    }
  };

  const executeConfirmedAction = () => {
    if (confirmAction) {
      onEmergencyAction(confirmAction?.id);
      setConfirmAction(null);
      setCountdown(0);
    }
  };

  const cancelConfirmation = () => {
    setConfirmAction(null);
    setCountdown(0);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground flex items-center">
          <Icon name="AlertTriangle" size={24} className="text-destructive mr-2" />
          Emergency Controls
        </h2>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            systemStatus?.emergencyMode ? 'bg-destructive animate-pulse' : 'bg-success'
          }`}></div>
          <span className="text-sm text-muted-foreground">
            {systemStatus?.emergencyMode ? 'Emergency Mode Active' : 'Normal Operation'}
          </span>
        </div>
      </div>
      {/* System Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="Activity" size={20} className="text-primary" />
            <span className={`text-sm font-medium ${
              systemStatus?.tradingActive ? 'text-success' : 'text-destructive'
            }`}>
              {systemStatus?.tradingActive ? 'ACTIVE' : 'INACTIVE'}
            </span>
          </div>
          <div className="text-sm font-medium text-foreground">Trading Status</div>
          <div className="text-xs text-muted-foreground">
            {systemStatus?.tradingActive ? 'All systems operational' : 'Trading suspended'}
          </div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="ShoppingCart" size={20} className="text-warning" />
            <span className="text-sm font-medium font-data">{systemStatus?.activeOrders}</span>
          </div>
          <div className="text-sm font-medium text-foreground">Active Orders</div>
          <div className="text-xs text-muted-foreground">Pending execution</div>
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Icon name="TrendingUp" size={20} className="text-success" />
            <span className="text-sm font-medium font-data">{systemStatus?.openPositions}</span>
          </div>
          <div className="text-sm font-medium text-foreground">Open Positions</div>
          <div className="text-xs text-muted-foreground">Market exposure</div>
        </div>
      </div>
      {/* Emergency Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {emergencyActions?.map((action) => (
          <Button
            key={action?.id}
            variant={action?.variant}
            size="lg"
            fullWidth
            onClick={() => handleEmergencyAction(action?.id)}
            iconName={action?.icon}
            iconPosition="left"
            disabled={systemStatus?.emergencyMode && action?.id !== 'stop_all'}
            className="h-16 text-left justify-start"
          >
            <div>
              <div className="font-semibold">{action?.label}</div>
              <div className="text-xs opacity-80 mt-1">{action?.description}</div>
            </div>
          </Button>
        ))}
      </div>
      {/* Risk Metrics */}
      <div className="mt-6 p-4 bg-muted/30 rounded-lg">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
          <Icon name="Shield" size={16} className="mr-2" />
          Risk Metrics
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Total Exposure</div>
            <div className="font-data font-medium">${systemStatus?.totalExposure?.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Max Drawdown</div>
            <div className="font-data font-medium text-destructive">
              -{systemStatus?.maxDrawdown}%
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Risk Utilization</div>
            <div className="font-data font-medium text-warning">
              {systemStatus?.riskUtilization}%
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Margin Level</div>
            <div className={`font-data font-medium ${
              systemStatus?.marginLevel > 200 ? 'text-success' : 
              systemStatus?.marginLevel > 100 ? 'text-warning' : 'text-destructive'
            }`}>
              {systemStatus?.marginLevel}%
            </div>
          </div>
        </div>
      </div>
      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg border border-destructive p-6 w-full max-w-md">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-destructive/20 rounded-full flex items-center justify-center">
                <Icon name={confirmAction?.icon} size={32} className="text-destructive" />
              </div>
            </div>

            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Confirm Emergency Action
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                You are about to execute: <strong>{confirmAction?.label}</strong>
              </p>
              <p className="text-sm text-muted-foreground">
                {confirmAction?.description}
              </p>
            </div>

            {countdown > 0 && (
              <div className="text-center mb-6">
                <div className="text-2xl font-bold text-destructive mb-2">{countdown}</div>
                <div className="text-sm text-muted-foreground">
                  Please wait {countdown} second{countdown !== 1 ? 's' : ''} before confirming
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <Button
                variant="outline"
                fullWidth
                onClick={cancelConfirmation}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                fullWidth
                onClick={executeConfirmedAction}
                disabled={countdown > 0}
                iconName="AlertTriangle"
                iconPosition="left"
              >
                {countdown > 0 ? `Wait ${countdown}s` : 'CONFIRM ACTION'}
              </Button>
            </div>

            <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <div className="flex items-start space-x-2">
                <Icon name="AlertTriangle" size={16} className="text-destructive mt-0.5" />
                <div className="text-xs text-destructive">
                  <strong>Warning:</strong> This action cannot be undone and will immediately affect all trading activities.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyControls;