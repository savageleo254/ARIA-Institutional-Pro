import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MarketSentimentPanel = () => {
  const [sentimentScore, setSentimentScore] = useState(72);
  const [trendDirection, setTrendDirection] = useState('Bullish');

  const sentimentData = [
    { source: 'Retail Traders', bullish: 68, bearish: 32, neutral: 0, reliability: 'Medium' },
    { source: 'Institutional', bullish: 75, bearish: 20, neutral: 5, reliability: 'High' },
    { source: 'Options Flow', bullish: 82, bearish: 15, neutral: 3, reliability: 'High' },
    { source: 'News Sentiment', bullish: 65, bearish: 28, neutral: 7, reliability: 'Medium' },
    { source: 'Social Media', bullish: 71, bearish: 24, neutral: 5, reliability: 'Low' }
  ];

  const cotData = [
    { category: 'Commercial', long: 45.2, short: 32.8, net: 12.4, change: '+2.1' },
    { category: 'Non-Commercial', long: 38.7, short: 41.3, net: -2.6, change: '-1.8' },
    { category: 'Non-Reportable', long: 16.1, short: 25.9, net: -9.8, change: '-0.3' }
  ];

  const fearGreedIndicators = [
    { indicator: 'VIX Level', value: 18.5, status: 'Low Fear', impact: 'Bullish' },
    { indicator: 'Put/Call Ratio', value: 0.85, status: 'Neutral', impact: 'Neutral' },
    { indicator: 'Margin Debt', value: 92.3, status: 'High', impact: 'Bearish' },
    { indicator: 'Safe Haven Flow', value: 23.1, status: 'Low', impact: 'Bullish' }
  ];

  const marketMood = {
    overall: 'Cautiously Optimistic',
    confidence: 78,
    volatility: 'Medium',
    riskAppetite: 'Moderate',
    keyDrivers: ['Fed Policy', 'Inflation Data', 'Geopolitical Events']
  };

  const getSentimentColor = (score) => {
    if (score >= 70) return 'text-success';
    if (score >= 40) return 'text-warning';
    return 'text-destructive';
  };

  const getSentimentBg = (score) => {
    if (score >= 70) return 'bg-success';
    if (score >= 40) return 'bg-warning';
    return 'bg-destructive';
  };

  const getReliabilityColor = (reliability) => {
    switch (reliability?.toLowerCase()) {
      case 'high': return 'text-success';
      case 'medium': return 'text-warning';
      case 'low': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'bullish': return 'text-success';
      case 'bearish': return 'text-destructive';
      case 'neutral': return 'text-warning';
      default: return 'text-muted-foreground';
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSentimentScore(prev => {
        const change = (Math.random() - 0.5) * 4;
        return Math.max(0, Math.min(100, prev + change));
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="Brain" size={24} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Market Sentiment Analysis</h2>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" iconName="RefreshCw">
            Refresh
          </Button>
          <Button variant="outline" size="sm" iconName="TrendingUp">
            Trends
          </Button>
        </div>
      </div>
      {/* Overall Sentiment Score */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="md:col-span-2 bg-muted/20 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Overall Sentiment</h3>
            <span className={`text-sm font-medium ${getSentimentColor(sentimentScore)}`}>
              {trendDirection}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Sentiment Score</span>
                <span className={`text-2xl font-bold font-data ${getSentimentColor(sentimentScore)}`}>
                  {Math.round(sentimentScore)}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-3">
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${getSentimentBg(sentimentScore)}`}
                  style={{ width: `${sentimentScore}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Bearish</span>
                <span>Neutral</span>
                <span>Bullish</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-muted/20 rounded-lg p-4">
          <div className="text-center">
            <Icon name="TrendingUp" size={32} className="text-success mx-auto mb-2" />
            <div className="text-lg font-bold text-foreground">{marketMood?.overall}</div>
            <div className="text-sm text-muted-foreground">Market Mood</div>
          </div>
        </div>

        <div className="bg-muted/20 rounded-lg p-4">
          <div className="text-center">
            <div className="text-2xl font-data font-bold text-primary">{marketMood?.confidence}%</div>
            <div className="text-sm text-muted-foreground">Confidence Level</div>
            <div className="text-xs text-muted-foreground mt-1">{marketMood?.riskAppetite} Risk</div>
          </div>
        </div>
      </div>
      {/* Sentiment Sources */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Sentiment by Source</h3>
        <div className="space-y-4">
          {sentimentData?.map((source, index) => (
            <div key={index} className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <span className="font-medium text-foreground">{source?.source}</span>
                  <span className={`text-xs px-2 py-1 rounded ${getReliabilityColor(source?.reliability)} bg-opacity-20`}>
                    {source?.reliability} Reliability
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Net: {source?.bullish - source?.bearish > 0 ? '+' : ''}{source?.bullish - source?.bearish}%
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="text-center">
                  <div className="text-lg font-data font-bold text-success">{source?.bullish}%</div>
                  <div className="text-xs text-muted-foreground">Bullish</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-data font-bold text-warning">{source?.neutral}%</div>
                  <div className="text-xs text-muted-foreground">Neutral</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-data font-bold text-destructive">{source?.bearish}%</div>
                  <div className="text-xs text-muted-foreground">Bearish</div>
                </div>
              </div>

              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div className="h-full flex">
                  <div 
                    className="bg-success" 
                    style={{ width: `${source?.bullish}%` }}
                  ></div>
                  <div 
                    className="bg-warning" 
                    style={{ width: `${source?.neutral}%` }}
                  ></div>
                  <div 
                    className="bg-destructive" 
                    style={{ width: `${source?.bearish}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* COT Report */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Commitment of Traders</h3>
          <div className="space-y-3">
            {cotData?.map((cot, index) => (
              <div key={index} className="bg-muted/20 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-foreground">{cot?.category}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Net:</span>
                    <span className={`font-data font-medium ${
                      cot?.net > 0 ? 'text-success' : 'text-destructive'
                    }`}>
                      {cot?.net > 0 ? '+' : ''}{cot?.net}%
                    </span>
                    <span className={`text-xs ${
                      cot?.change?.startsWith('+') ? 'text-success' : 'text-destructive'
                    }`}>
                      ({cot?.change})
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Long:</span>
                    <span className="font-data text-foreground">{cot?.long}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Short:</span>
                    <span className="font-data text-foreground">{cot?.short}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fear & Greed Indicators */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Fear & Greed Indicators</h3>
          <div className="space-y-3">
            {fearGreedIndicators?.map((indicator, index) => (
              <div key={index} className="bg-muted/20 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">{indicator?.indicator}</span>
                  <span className={`text-sm font-medium ${getImpactColor(indicator?.impact)}`}>
                    {indicator?.impact}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="text-muted-foreground">Value: </span>
                    <span className="font-data text-foreground">{indicator?.value}</span>
                  </div>
                  <span className="text-muted-foreground">{indicator?.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Key Market Drivers */}
      <div className="mt-6 bg-muted/20 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-foreground mb-3">Key Market Drivers</h3>
        <div className="flex flex-wrap gap-2">
          {marketMood?.keyDrivers?.map((driver, index) => (
            <span 
              key={index} 
              className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium"
            >
              {driver}
            </span>
          ))}
        </div>
        <div className="mt-3 text-sm text-muted-foreground">
          These factors are currently driving market sentiment and should be monitored closely for trading decisions.
        </div>
      </div>
    </div>
  );
};

export default MarketSentimentPanel;