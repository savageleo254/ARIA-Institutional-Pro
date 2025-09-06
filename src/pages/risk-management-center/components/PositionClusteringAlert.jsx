import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const PositionClusteringAlert = () => {
  const [selectedCluster, setSelectedCluster] = useState(null);

  const clusteringAlerts = [
    {
      id: 'usd-strength',
      title: 'USD Strength Cluster',
      severity: 'high',
      positions: ['EURUSD Short', 'GBPUSD Short', 'AUDUSD Short'],
      totalExposure: 45.2,
      correlation: 0.87,
      riskScore: 8.5,
      description: 'High correlation detected across USD pairs. Consider reducing exposure to mitigate concentration risk.',
      recommendation: 'Close weakest performing position or hedge with USD/JPY long'
    },
    {
      id: 'commodity-currencies',
      title: 'Commodity Currency Exposure',
      severity: 'medium',
      positions: ['AUDUSD Long', 'NZDUSD Long', 'USDCAD Short'],
      totalExposure: 28.7,
      correlation: 0.72,
      riskScore: 6.2,
      description: 'Moderate clustering in commodity-sensitive currencies. Monitor oil and gold prices.',
      recommendation: 'Set tighter stops on AUD/NZD positions'
    },
    {
      id: 'safe-haven',
      title: 'Safe Haven Concentration',
      severity: 'low',
      positions: ['USDJPY Long', 'USDCHF Long'],
      totalExposure: 15.8,
      correlation: 0.45,
      riskScore: 3.1,
      description: 'Low-risk safe haven positioning. Well-diversified exposure.',
      recommendation: 'Maintain current positions'
    }
  ];

  const overexposureWarnings = [
    {
      pair: 'EURUSD',
      currentExposure: 25.4,
      maxAllowed: 20.0,
      status: 'warning',
      action: 'Reduce position size by 21.6%'
    },
    {
      pair: 'GBPUSD',
      currentExposure: 18.7,
      maxAllowed: 20.0,
      status: 'safe',
      action: 'Within limits'
    },
    {
      pair: 'AUDUSD',
      currentExposure: 15.2,
      maxAllowed: 15.0,
      status: 'warning',
      action: 'Reduce position size by 1.3%'
    },
    {
      pair: 'USDJPY',
      currentExposure: 12.8,
      maxAllowed: 15.0,
      status: 'safe',
      action: 'Can increase by 14.7%'
    }
  ];

  const correlationMatrix = [
    { pair1: 'EURUSD', pair2: 'GBPUSD', correlation: 0.85, risk: 'high' },
    { pair1: 'EURUSD', pair2: 'AUDUSD', correlation: 0.72, risk: 'medium' },
    { pair1: 'GBPUSD', pair2: 'AUDUSD', correlation: 0.68, risk: 'medium' },
    { pair1: 'USDJPY', pair2: 'USDCHF', correlation: 0.45, risk: 'low' },
    { pair1: 'AUDUSD', pair2: 'NZDUSD', correlation: 0.89, risk: 'high' },
    { pair1: 'EURUSD', pair2: 'USDJPY', correlation: -0.32, risk: 'low' }
  ];

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getSeverityBg = (severity) => {
    switch (severity) {
      case 'high': return 'bg-destructive/10 border-destructive/20';
      case 'medium': return 'bg-warning/10 border-warning/20';
      case 'low': return 'bg-success/10 border-success/20';
      default: return 'bg-muted/10 border-border';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'warning': return 'text-warning';
      case 'danger': return 'text-destructive';
      case 'safe': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Clustering Alerts */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
            <Icon name="Layers" size={20} color="var(--color-warning)" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">Position Clustering Analysis</h3>
            <p className="text-sm text-muted-foreground">Detect and manage concentration risks</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {clusteringAlerts?.map((alert) => (
            <div
              key={alert?.id}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${getSeverityBg(alert?.severity)} ${
                selectedCluster === alert?.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedCluster(selectedCluster === alert?.id ? null : alert?.id)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Icon 
                    name="AlertCircle" 
                    size={16} 
                    color={`var(--color-${alert?.severity === 'high' ? 'destructive' : alert?.severity === 'medium' ? 'warning' : 'success'})`} 
                  />
                  <span className={`text-xs font-semibold uppercase ${getSeverityColor(alert?.severity)}`}>
                    {alert?.severity} Risk
                  </span>
                </div>
                <span className="text-lg font-data font-bold text-card-foreground">
                  {alert?.riskScore}/10
                </span>
              </div>

              <h4 className="font-semibold text-sm text-card-foreground mb-2">{alert?.title}</h4>
              
              <div className="space-y-2 mb-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Total Exposure</span>
                  <span className="text-xs font-data font-semibold">{alert?.totalExposure}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Correlation</span>
                  <span className={`text-xs font-data font-semibold ${getSeverityColor(alert?.severity)}`}>
                    {alert?.correlation?.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mb-3">
                <span className="text-xs text-muted-foreground mb-1 block">Positions:</span>
                <div className="flex flex-wrap gap-1">
                  {alert?.positions?.map((position, index) => (
                    <span key={index} className="text-xs bg-muted/50 px-2 py-1 rounded">
                      {position}
                    </span>
                  ))}
                </div>
              </div>

              {selectedCluster === alert?.id && (
                <div className="mt-4 pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">{alert?.description}</p>
                  <div className="flex items-start space-x-2">
                    <Icon name="Lightbulb" size={12} color="var(--color-accent)" className="mt-0.5" />
                    <p className="text-xs text-accent font-medium">{alert?.recommendation}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Overexposure Warnings */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
              <Icon name="AlertTriangle" size={20} color="var(--color-destructive)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Anti-Overexposure Monitor</h3>
              <p className="text-sm text-muted-foreground">Position size limits and warnings</p>
            </div>
          </div>
          
          <Button variant="outline" size="sm" iconName="Settings" iconPosition="left">
            Configure Limits
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {overexposureWarnings?.map((warning, index) => (
            <div key={index} className="p-4 bg-muted/20 rounded-lg border border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-card-foreground">{warning?.pair}</span>
                <span className={`text-xs font-semibold uppercase ${getStatusColor(warning?.status)}`}>
                  {warning?.status}
                </span>
              </div>
              
              <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-muted-foreground">Current</span>
                  <span className="text-xs font-data">{warning?.currentExposure}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      warning?.status === 'warning' ? 'bg-warning' : 
                      warning?.status === 'danger' ? 'bg-destructive' : 'bg-success'
                    }`}
                    style={{ width: `${(warning?.currentExposure / warning?.maxAllowed) * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-muted-foreground">Limit</span>
                  <span className="text-xs font-data">{warning?.maxAllowed}%</span>
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground">
                {warning?.action}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Correlation Matrix */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Icon name="GitBranch" size={20} color="var(--color-primary)" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-card-foreground">Correlation Risk Matrix</h3>
            <p className="text-sm text-muted-foreground">Cross-pair correlation analysis</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {correlationMatrix?.map((item, index) => (
            <div key={index} className="p-4 bg-muted/20 rounded-lg border border-border">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-card-foreground">
                  {item?.pair1} × {item?.pair2}
                </div>
                <span className={`text-xs font-semibold uppercase ${getRiskColor(item?.risk)}`}>
                  {item?.risk}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className={`text-lg font-data font-bold ${getRiskColor(item?.risk)}`}>
                  {item?.correlation > 0 ? '+' : ''}{item?.correlation?.toFixed(2)}
                </span>
                <div className="w-16 h-2 bg-muted rounded-full">
                  <div 
                    className={`h-2 rounded-full ${
                      item?.risk === 'high' ? 'bg-destructive' :
                      item?.risk === 'medium' ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${Math.abs(item?.correlation) * 100}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="mt-2 text-xs text-muted-foreground">
                {Math.abs(item?.correlation) >= 0.8 ? 'Strong correlation detected' :
                 Math.abs(item?.correlation) >= 0.6 ? 'Moderate correlation': 'Low correlation risk'}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted/20 rounded-lg">
          <div className="flex items-start space-x-3">
            <Icon name="Info" size={16} color="var(--color-primary)" className="mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-card-foreground mb-1">Correlation Guidelines</h4>
              <div className="text-xs text-muted-foreground space-y-1">
                <p><span className="text-destructive font-semibold">&gt; 0.8:</span> High risk - Consider reducing exposure</p>
                <p><span className="text-warning font-semibold">0.6 - 0.8:</span> Medium risk - Monitor closely</p>
                <p><span className="text-success font-semibold">&lt; 0.6:</span> Low risk - Acceptable diversification</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PositionClusteringAlert;