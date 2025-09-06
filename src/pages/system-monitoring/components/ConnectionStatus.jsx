import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ConnectionStatus = ({ connections }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected':
        return 'CheckCircle';
      case 'connecting':
        return 'Clock';
      case 'disconnected':
        return 'XCircle';
      case 'error':
        return 'AlertTriangle';
      default:
        return 'Circle';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return 'text-success';
      case 'connecting':
        return 'text-warning';
      case 'disconnected':
        return 'text-muted-foreground';
      case 'error':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const handleReconnect = (connectionId) => {
    // Connection reconnect initiated
  };

  const handleTestConnection = (connectionId) => {
    // Connection test initiated
  };

  return (
    <div className="glass-panel rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-semibold text-foreground">Connection Status</h3>
        <Button variant="outline" size="sm" iconName="RefreshCw" iconPosition="left">
          Refresh All
        </Button>
      </div>
      <div className="space-y-4">
        {connections?.map((connection) => (
          <div key={connection?.id} className="flex items-center justify-between p-4 bg-muted/5 rounded-lg border border-border/50">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Icon 
                  name={getStatusIcon(connection?.status)} 
                  size={18} 
                  className={`${getStatusColor(connection?.status)} ${connection?.status === 'connecting' ? 'animate-spin' : ''}`} 
                />
                <span className="font-medium text-foreground">{connection?.name}</span>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Latency: </span>
                  <span className="font-data text-foreground">{connection?.latency}ms</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Uptime: </span>
                  <span className="font-data text-foreground">{connection?.uptime}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Check: </span>
                  <span className="font-data text-foreground">{connection?.lastCheck}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {connection?.status === 'disconnected' || connection?.status === 'error' ? (
                <Button 
                  variant="outline" 
                  size="sm" 
                  iconName="RefreshCw" 
                  onClick={() => handleReconnect(connection?.id)}
                >
                  Reconnect
                </Button>
              ) : (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  iconName="Zap" 
                  onClick={() => handleTestConnection(connection?.id)}
                >
                  Test
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ConnectionStatus;