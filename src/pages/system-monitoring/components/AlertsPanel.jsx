import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AlertsPanel = ({ alerts }) => {
  const [filter, setFilter] = useState('all');

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical':
        return 'AlertTriangle';
      case 'warning':
        return 'AlertCircle';
      case 'info':
        return 'Info';
      default:
        return 'Bell';
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return 'text-error';
      case 'warning':
        return 'text-warning';
      case 'info':
        return 'text-primary';
      default:
        return 'text-muted-foreground';
    }
  };

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'critical':
        return 'bg-error/10 border-error/20';
      case 'warning':
        return 'bg-warning/10 border-warning/20';
      case 'info':
        return 'bg-primary/10 border-primary/20';
      default:
        return 'bg-muted/10 border-border';
    }
  };

  const filteredAlerts = filter === 'all' ? alerts : alerts?.filter(alert => alert?.severity === filter);

  const handleAcknowledge = (alertId) => {
    // All alerts cleared
  };

  const handleDismiss = (alertId) => {
    // Alert dismissed silently
  };

  return (
    <div className="glass-panel rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-foreground">System Alerts</h3>
        <div className="flex items-center space-x-2">
          <div className="flex bg-muted/20 rounded-lg p-1">
            {['all', 'critical', 'warning', 'info']?.map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 capitalize ${
                  filter === filterType
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {filterType}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {filteredAlerts?.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="CheckCircle" size={48} className="text-success mx-auto mb-3" />
            <p className="text-muted-foreground">No alerts to display</p>
          </div>
        ) : (
          filteredAlerts?.map((alert) => (
            <div key={alert?.id} className={`p-4 rounded-lg border ${getSeverityBg(alert?.severity)}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <Icon 
                    name={getSeverityIcon(alert?.severity)} 
                    size={18} 
                    className={`${getSeverityColor(alert?.severity)} mt-0.5`} 
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-foreground">{alert?.title}</h4>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getSeverityBg(alert?.severity)} ${getSeverityColor(alert?.severity)}`}>
                        {alert?.severity}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{alert?.message}</p>
                    <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                      <span>Component: {alert?.component}</span>
                      <span>•</span>
                      <span>{alert?.timestamp}</span>
                      {alert?.count > 1 && (
                        <>
                          <span>•</span>
                          <span>{alert?.count} occurrences</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  {!alert?.acknowledged && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      iconName="Check"
                      onClick={() => handleAcknowledge(alert?.id)}
                    >
                      Ack
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    iconName="X"
                    onClick={() => handleDismiss(alert?.id)}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertsPanel;