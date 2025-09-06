import React, { useState } from 'react';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import ChartingPanel from './components/ChartingPanel';
import MarketRegimePanel from './components/MarketRegimePanel';
import SupportResistancePanel from './components/SupportResistancePanel';
import VolumeProfilePanel from './components/VolumeProfilePanel';
import EconomicCalendarPanel from './components/EconomicCalendarPanel';
import MarketSentimentPanel from './components/MarketSentimentPanel';

const MarketAnalysisTools = () => {
  const [activeTab, setActiveTab] = useState('charting');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const analysisTools = [
    { 
      id: 'charting', 
      name: 'Advanced Charting', 
      icon: 'TrendingUp', 
      description: 'Technical analysis with custom indicators',
      component: ChartingPanel
    },
    { 
      id: 'regime', 
      name: 'Market Regime', 
      icon: 'Activity', 
      description: 'Market condition detection and analysis',
      component: MarketRegimePanel
    },
    { 
      id: 'levels', 
      name: 'Support & Resistance', 
      icon: 'Layers', 
      description: 'Dynamic price level identification',
      component: SupportResistancePanel
    },
    { 
      id: 'volume', 
      name: 'Volume Profile', 
      icon: 'BarChart3', 
      description: 'Liquidity analysis and POC identification',
      component: VolumeProfilePanel
    },
    { 
      id: 'calendar', 
      name: 'Economic Calendar', 
      icon: 'Calendar', 
      description: 'News events with trading impact',
      component: EconomicCalendarPanel
    },
    { 
      id: 'sentiment', 
      name: 'Market Sentiment', 
      icon: 'Brain', 
      description: 'Positioning and sentiment analysis',
      component: MarketSentimentPanel
    }
  ];

  const ActiveComponent = analysisTools?.find(tool => tool?.id === activeTab)?.component || ChartingPanel;

  const marketOverview = {
    totalPairs: 8,
    activeAnalysis: 6,
    alertsSet: 12,
    lastUpdate: new Date()?.toLocaleTimeString()
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Market Analysis Tools</h1>
            <p className="text-muted-foreground">
              Advanced technical and fundamental analysis for institutional trading decisions
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              iconName={isFullscreen ? "Minimize2" : "Maximize2"}
              onClick={() => setIsFullscreen(!isFullscreen)}
            >
              {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            </Button>
            <Button variant="outline" size="sm" iconName="Download">
              Export Analysis
            </Button>
            <Button variant="primary" size="sm" iconName="RefreshCw">
              Refresh All
            </Button>
          </div>
        </div>

        {/* Market Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-data font-bold text-foreground">{marketOverview?.totalPairs}</div>
                <div className="text-sm text-muted-foreground">Currency Pairs</div>
              </div>
              <Icon name="Globe" size={24} className="text-primary" />
            </div>
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-data font-bold text-success">{marketOverview?.activeAnalysis}</div>
                <div className="text-sm text-muted-foreground">Active Analysis</div>
              </div>
              <Icon name="Activity" size={24} className="text-success" />
            </div>
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-data font-bold text-warning">{marketOverview?.alertsSet}</div>
                <div className="text-sm text-muted-foreground">Alerts Set</div>
              </div>
              <Icon name="Bell" size={24} className="text-warning" />
            </div>
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-data font-bold text-muted-foreground">{marketOverview?.lastUpdate}</div>
                <div className="text-sm text-muted-foreground">Last Update</div>
              </div>
              <Icon name="Clock" size={24} className="text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* Analysis Tools Navigation */}
        <div className="mb-8">
          {/* Desktop Navigation */}
          <div className="hidden lg:block">
            <div className="flex space-x-1 bg-muted/20 rounded-lg p-1">
              {analysisTools?.map((tool) => (
                <button
                  key={tool?.id}
                  onClick={() => setActiveTab(tool?.id)}
                  className={`flex-1 flex items-center justify-center space-x-3 px-4 py-3 rounded-md transition-all duration-200 ${
                    activeTab === tool?.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon name={tool?.icon} size={20} />
                  <div className="text-left">
                    <div className="font-medium text-sm">{tool?.name}</div>
                    <div className="text-xs opacity-80">{tool?.description}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden">
            <div className="flex overflow-x-auto space-x-2 pb-2">
              {analysisTools?.map((tool) => (
                <button
                  key={tool?.id}
                  onClick={() => setActiveTab(tool?.id)}
                  className={`flex-shrink-0 flex items-center space-x-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === tool?.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/20 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon name={tool?.icon} size={18} />
                  <span className="font-medium text-sm whitespace-nowrap">{tool?.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Analysis Tool */}
        <div className={`transition-all duration-300 ${isFullscreen ? 'fixed inset-0 z-50 bg-background p-6 overflow-y-auto' : ''}`}>
          {isFullscreen && (
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {analysisTools?.find(tool => tool?.id === activeTab)?.name}
              </h2>
              <Button
                variant="outline"
                size="sm"
                iconName="X"
                onClick={() => setIsFullscreen(false)}
              >
                Close
              </Button>
            </div>
          )}
          <ActiveComponent />
        </div>

        {/* Quick Actions */}
        {!isFullscreen && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Icon name="Zap" size={24} className="text-warning" />
                <h3 className="text-lg font-semibold text-foreground">Quick Analysis</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Run automated analysis across all currency pairs with current market conditions.
              </p>
              <Button variant="outline" size="sm" iconName="Play" className="w-full">
                Run Analysis
              </Button>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Icon name="AlertTriangle" size={24} className="text-destructive" />
                <h3 className="text-lg font-semibold text-foreground">Risk Alerts</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Configure alerts for key support/resistance breaks and volatility spikes.
              </p>
              <Button variant="outline" size="sm" iconName="Settings" className="w-full">
                Configure Alerts
              </Button>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Icon name="BookOpen" size={24} className="text-success" />
                <h3 className="text-lg font-semibold text-foreground">Analysis Reports</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Generate comprehensive market analysis reports for institutional review.
              </p>
              <Button variant="outline" size="sm" iconName="FileText" className="w-full">
                Generate Report
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketAnalysisTools;