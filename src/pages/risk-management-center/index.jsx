import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import EquityCurveChart from './components/EquityCurveChart';
import EmergencyControls from './components/EmergencyControls';
import RiskMetricsPanel from './components/RiskMetricsPanel';
import PositionClusteringAlert from './components/PositionClusteringAlert';
import VolatilityStressIndicators from './components/VolatilityStressIndicators';
import RiskLimitAdjustments from './components/RiskLimitAdjustments';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';

const RiskManagementCenter = () => {
  const [activeSection, setActiveSection] = useState('overview');

  const navigationSections = [
    {
      id: 'overview',
      label: 'Risk Overview',
      icon: 'BarChart3',
      description: 'Comprehensive risk dashboard'
    },
    {
      id: 'emergency',
      label: 'Emergency Controls',
      icon: 'AlertTriangle',
      description: 'Immediate risk mitigation'
    },
    {
      id: 'metrics',
      label: 'Risk Metrics',
      icon: 'Target',
      description: 'VaR, stress tests, Monte Carlo'
    },
    {
      id: 'clustering',
      label: 'Position Clustering',
      icon: 'Layers',
      description: 'Concentration risk analysis'
    },
    {
      id: 'volatility',
      label: 'Volatility Stress',
      icon: 'Activity',
      description: 'ATR-based sizing & Kelly criterion'
    },
    {
      id: 'adjustments',
      label: 'Limit Adjustments',
      icon: 'Settings',
      description: 'Configure risk parameters'
    }
  ];

  const riskSummaryStats = [
    {
      label: 'Current Drawdown',
      value: '-1.2%',
      status: 'safe',
      icon: 'TrendingDown',
      description: 'Within acceptable limits'
    },
    {
      label: 'Daily VaR (95%)',
      value: '$8.5K',
      status: 'safe',
      icon: 'BarChart3',
      description: 'Statistical risk measure'
    },
    {
      label: 'Position Correlation',
      value: '0.72',
      status: 'warning',
      icon: 'GitBranch',
      description: 'Moderate clustering detected'
    },
    {
      label: 'Volatility Stress',
      value: 'Medium',
      status: 'warning',
      icon: 'Activity',
      description: 'Elevated market volatility'
    },
    {
      label: 'Risk Utilization',
      value: '68.4%',
      status: 'safe',
      icon: 'Target',
      description: 'Of maximum risk capacity'
    },
    {
      label: 'Emergency Status',
      value: 'Active',
      status: 'safe',
      icon: 'Shield',
      description: 'All systems operational'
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

  const getStatusBg = (status) => {
    switch (status) {
      case 'safe': return 'bg-success/10';
      case 'warning': return 'bg-warning/10';
      case 'danger': return 'bg-destructive/10';
      default: return 'bg-muted/10';
    }
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-6">
            <EquityCurveChart />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {riskSummaryStats?.map((stat, index) => (
                <div key={index} className={`p-6 rounded-lg border border-border ${getStatusBg(stat?.status)}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getStatusBg(stat?.status)}`}>
                      <Icon name={stat?.icon} size={20} color={`var(--color-${stat?.status === 'safe' ? 'success' : stat?.status === 'warning' ? 'warning' : 'destructive'})`} />
                    </div>
                    <span className={`text-xs font-semibold uppercase ${getStatusColor(stat?.status)}`}>
                      {stat?.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">{stat?.label}</h3>
                  <div className={`text-2xl font-data font-bold mb-2 ${getStatusColor(stat?.status)}`}>
                    {stat?.value}
                  </div>
                  <p className="text-xs text-muted-foreground">{stat?.description}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'emergency':
        return <EmergencyControls />;
      case 'metrics':
        return <RiskMetricsPanel />;
      case 'clustering':
        return <PositionClusteringAlert />;
      case 'volatility':
        return <VolatilityStressIndicators />;
      case 'adjustments':
        return <RiskLimitAdjustments />;
      default:
        return <EquityCurveChart />;
    }
  };

  return (
    <>
      <Helmet>
        <title>Risk Management Center - InstitutionalAI Trader</title>
        <meta name="description" content="Comprehensive risk monitoring and control capabilities for institutional traders to protect capital and manage exposure across all trading activities." />
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <Icon name="Shield" size={24} color="var(--color-destructive)" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Risk Management Center</h1>
                  <p className="text-muted-foreground mt-1">
                    Comprehensive risk monitoring and capital protection controls
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 px-3 py-2 bg-card rounded-lg border border-border">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-card-foreground">Risk Monitoring Active</span>
                </div>
                <Button variant="outline" size="sm" iconName="Download" iconPosition="left">
                  Export Report
                </Button>
                <Button variant="outline" size="sm" iconName="RefreshCw" iconPosition="left">
                  Refresh Data
                </Button>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              {navigationSections?.map((section) => (
                <button
                  key={section?.id}
                  onClick={() => setActiveSection(section?.id)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg border transition-all duration-200 ${
                    activeSection === section?.id
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-card text-card-foreground border-border hover:bg-muted/50'
                  }`}
                >
                  <Icon name={section?.icon} size={18} />
                  <div className="text-left">
                    <div className="font-medium text-sm">{section?.label}</div>
                    <div className={`text-xs ${
                      activeSection === section?.id ? 'text-primary-foreground/80' : 'text-muted-foreground'
                    }`}>
                      {section?.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {renderActiveSection()}
          </div>

          {/* Footer Info */}
          <div className="mt-12 p-6 bg-card rounded-lg border border-border">
            <div className="flex items-start space-x-3">
              <Icon name="Info" size={20} color="var(--color-primary)" className="mt-0.5" />
              <div>
                <h3 className="text-lg font-semibold text-card-foreground mb-2">Risk Management Guidelines</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-muted-foreground">
                  <div>
                    <h4 className="font-semibold text-card-foreground mb-1">Position Sizing</h4>
                    <p>Never risk more than 2% of account equity per trade. Use ATR-based sizing for volatility adjustment.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground mb-1">Correlation Limits</h4>
                    <p>Avoid high correlation (&gt;0.8) between positions. Monitor cross-pair exposure regularly.</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-card-foreground mb-1">Drawdown Control</h4>
                    <p>Implement automatic trading halt at 8% drawdown. Review and adjust risk parameters monthly.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RiskManagementCenter;