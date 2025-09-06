import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import ModelCard from './components/ModelCard';
import ComparisonMatrix from './components/ComparisonMatrix';
import PerformanceChart from './components/PerformanceChart';
import NeuralJournal from './components/NeuralJournal';
import FilterControls from './components/FilterControls';
import signalProcessor from '../../utils/signalProcessor';

const AISignalsAnalysis = () => {
  const [expandedModels, setExpandedModels] = useState({});
  const [activeTab, setActiveTab] = useState('models');
  const [refreshing, setRefreshing] = useState(false);

  // State for AI models data from backend
  const [models, setModels] = useState([]);
  const [ensembleRecommendation, setEnsembleRecommendation] = useState(null);
  const [loadingModels, setLoadingModels] = useState(true);
  
  // Fetch model performance data from backend
  useEffect(() => {
    const fetchModelData = async () => {
      setLoadingModels(true);
      try {
        // Fetch model performance for each AI model
        const modelIds = ['lstm', 'ppo', 'cnn', 'bayesian'];
        const modelPromises = modelIds.map(id => 
          fetch(`${import.meta.env.VITE_API_URL}/model-performance/${id}`)
            .then(res => res.json())
            .catch(() => null)
        );
        
        const modelResults = await Promise.all(modelPromises);
        
        // Fetch ensemble recommendation
        const ensembleRes = await fetch(`${import.meta.env.VITE_API_URL}/ensemble-recommendation/XAUUSD`);
        const ensembleData = await ensembleRes.json();
        
        // Process model data
        const processedModels = modelIds.map((id, index) => {
          const perfData = modelResults[index] || {};
          const modelConfig = {
            lstm: { name: 'LSTM Neural Network', type: 'Deep Learning', icon: 'Brain', bgColor: 'bg-blue-600', color: '#3B82F6' },
            ppo: { name: 'PPO Agent', type: 'Reinforcement Learning', icon: 'Zap', bgColor: 'bg-purple-600', color: '#8B5CF6' },
            cnn: { name: 'CNN Pattern Recognition', type: 'Computer Vision', icon: 'Eye', bgColor: 'bg-green-600', color: '#10B981' },
            bayesian: { name: 'Bayesian Inference', type: 'Probabilistic Model', icon: 'Target', bgColor: 'bg-orange-600', color: '#F59E0B' }
          }[id];
          
          return {
            id,
            ...modelConfig,
            confidence: perfData.last_confidence || 0,
            signal: perfData.last_signal || 'HOLD',
            accuracy: perfData.accuracy || 0,
            sharpeRatio: perfData.sharpe_ratio || 0,
            maxDrawdown: perfData.max_drawdown || 0,
            profitFactor: perfData.profit_factor || 1,
            totalPredictions: perfData.total_predictions || 0,
            weight: perfData.weight || 0.25,
            defaultWeight: 0.25,
            lastUpdated: perfData.last_updated || 'N/A',
            reasoning: perfData.last_reasoning || 'Model analysis in progress...',
            patterns: perfData.detected_patterns || []
          };
        });
        
        setModels(processedModels);
        
        // Set ensemble recommendation
        if (ensembleData) {
          setEnsembleRecommendation({
            signal: ensembleData.signal || 'HOLD',
            confidence: ensembleData.confidence || 0,
            targetPrice: ensembleData.target_price || '0.00',
            stopLoss: ensembleData.stop_loss || '0.00',
            riskReward: ensembleData.risk_reward || '0.0'
          });
        }
      } catch (error) {
        console.error('Error fetching model data:', error);
        // Set default empty data on error
        setModels([]);
        setEnsembleRecommendation({
          signal: 'HOLD',
          confidence: 0,
          targetPrice: '0.00',
          stopLoss: '0.00',
          riskReward: '0.0'
        });
      } finally {
        setLoadingModels(false);
      }
    };
    
    fetchModelData();
    
    // Refresh data every 30 seconds
    const refreshInterval = parseInt(import.meta.env.VITE_AI_SIGNALS_REFRESH_INTERVAL) || 30000;
    const interval = setInterval(fetchModelData, refreshInterval);
    return () => clearInterval(interval);
  }, []);

  // State for journal entries from signal processor
  const [journalEntries, setJournalEntries] = useState([]);
  
  // WebSocket connection for real-time signals
  useEffect(() => {
    const ws = new WebSocket(`${import.meta.env.VITE_WS_URL}/ws/signals`);
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'ai_signal' || data.type === 'ai_signal_processed') {
          // Add new signal to journal
          const newEntry = {
            id: Date.now(),
            type: 'prediction',
            title: `${data.signal?.model_id || 'AI'} Signal Detected`,
            summary: `${data.signal?.direction || 'UNKNOWN'} signal with ${data.signal?.confidence || 0}% confidence`,
            model: data.signal?.model_id || 'Unknown Model',
            confidence: data.signal?.confidence || 0,
            importance: data.signal?.confidence > 80 ? 9 : data.signal?.confidence > 60 ? 7 : 5,
            timestamp: new Date(),
            content: data.signal?.reasoning || 'Signal analysis in progress...',
            reasoning: data.signal?.factors || [],
            factors: data.signal?.technical_indicators?.map(ind => ({
              name: ind.name,
              impact: ind.value
            })) || []
          };
          
          setJournalEntries(prev => [newEntry, ...prev.slice(0, 49)]);
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
    
    return () => {
      ws.close();
    };
  }, []);

  // Filter state
  const [filters, setFilters] = useState({
    timeframe: 'all',
    currencyPair: 'XAUUSD',
    volatility: 'all',
    signalType: 'all',
    models: [],
    minConfidence: 0,
    minAccuracy: 0,
    minSharpe: 0,
    maxDrawdown: 100,
    dateRange: { start: '', end: '' },
    sessions: [],
    showConflicts: false,
    includeBacktest: true,
    ensembleOnly: false,
    filterByNews: false
  });

  const tabs = [
    { id: 'models', label: 'Model Analysis', icon: 'Brain', count: models?.length },
    { id: 'comparison', label: 'Signal Matrix', icon: 'Grid3X3', count: null },
    { id: 'performance', label: 'Performance', icon: 'TrendingUp', count: null },
    { id: 'journal', label: 'Neural Journal', icon: 'BookOpen', count: journalEntries?.length },
    { id: 'filters', label: 'Filters', icon: 'Filter', count: null }
  ];

  const handleModelToggle = (modelId) => {
    setExpandedModels(prev => ({
      ...prev,
      [modelId]: !prev?.[modelId]
    }));
  };

  const handleModelWeightChange = (modelId, newWeight) => {
    setModels(prev => prev?.map(model =>
      model?.id === modelId ? { ...model, weight: newWeight } : model
    ));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Refresh model data
      const modelIds = ['lstm', 'ppo', 'cnn', 'bayesian'];
      const modelPromises = modelIds.map(id => 
        fetch(`${import.meta.env.VITE_API_URL}/model-performance/${id}`)
          .then(res => res.json())
          .catch(() => null)
      );
      
      const modelResults = await Promise.all(modelPromises);
      
      // Update models with fresh data
      const updatedModels = models.map((model, index) => {
        const perfData = modelResults[index] || {};
        return {
          ...model,
          confidence: perfData.last_confidence || model.confidence,
          signal: perfData.last_signal || model.signal,
          accuracy: perfData.accuracy || model.accuracy,
          lastUpdated: perfData.last_updated || 'Just now'
        };
      });
      
      setModels(updatedModels);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleFiltersReset = () => {
    setFilters({
      timeframe: 'all',
      currencyPair: 'XAUUSD',
      volatility: 'all',
      signalType: 'all',
      models: [],
      minConfidence: 0,
      minAccuracy: 0,
      minSharpe: 0,
      maxDrawdown: 100,
      dateRange: { start: '', end: '' },
      sessions: [],
      showConflicts: false,
      includeBacktest: true,
      ensembleOnly: false,
      filterByNews: false
    });
  };

  return (
    <>
      <Helmet>
        <title>AI Signals Analysis - InstitutionalAI Trader</title>
        <meta name="description" content="Deep-dive into AI model predictions and trading signal analysis with comprehensive performance metrics and neural reasoning." />
      </Helmet>
      <div className="min-h-screen bg-background">
        {/* Page Header */}
        <div className="bg-card border-b border-border">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                  <Icon name="Brain" size={28} color="white" strokeWidth={2.5} />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">AI Signals Analysis</h1>
                  <p className="text-muted-foreground mt-1">
                    Deep-dive into AI model predictions and trading recommendations
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  iconName="Download"
                  iconPosition="left"
                  onClick={() => { }}
                >
                  Export Report
                </Button>
                <Button
                  variant="default"
                  iconName="RefreshCw"
                  iconPosition="left"
                  loading={refreshing}
                  onClick={handleRefresh}
                >
                  {refreshing ? 'Refreshing...' : 'Refresh Data'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-card border-b border-border sticky top-32 z-40">
          <div className="max-w-7xl mx-auto px-6">
            <nav className="flex space-x-8">
              {tabs?.map((tab) => (
                <button
                  key={tab?.id}
                  onClick={() => setActiveTab(tab?.id)}
                  className={`flex items-center space-x-2 px-4 py-4 border-b-2 transition-all duration-200 ${activeTab === tab?.id
                      ? 'border-primary text-primary font-medium' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
                    }`}
                >
                  <Icon name={tab?.icon} size={18} />
                  <span>{tab?.label}</span>
                  {tab?.count !== null && (
                    <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full">
                      {tab?.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          {activeTab === 'models' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">AI Model Breakdown</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Individual model analysis with confidence scores and reasoning
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-muted-foreground">
                    Last updated: {new Date()?.toLocaleTimeString()}
                  </span>
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {models?.map((model) => (
                  <ModelCard
                    key={model?.id}
                    model={model}
                    isExpanded={expandedModels?.[model?.id]}
                    onToggle={() => handleModelToggle(model?.id)}
                    onWeightChange={handleModelWeightChange}
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'comparison' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Signal Comparison Matrix</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Cross-model signal analysis and ensemble recommendations
                </p>
              </div>

              <ComparisonMatrix
                models={models}
                ensembleRecommendation={ensembleRecommendation}
              />
            </div>
          )}

          {activeTab === 'performance' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Model Performance Analysis</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Historical accuracy and risk metrics over time
                </p>
              </div>

              <PerformanceChart models={models} />
            </div>
          )}

          {activeTab === 'journal' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Neural Journal</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  AI reasoning chains and trade explanations
                </p>
              </div>

              <NeuralJournal journalEntries={journalEntries} />
            </div>
          )}

          {activeTab === 'filters' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Analysis Filters</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Customize analysis parameters and market conditions
                </p>
              </div>

              <FilterControls
                filters={filters}
                onFiltersChange={handleFiltersChange}
                onReset={handleFiltersReset}
              />
            </div>
          )}
        </div>

        {/* Real-time Status Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-sm border-t border-border p-4 z-30">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-foreground">Live Analysis</span>
              </div>
              <div className="w-px h-4 bg-border"></div>
              <div className="flex items-center space-x-2">
                <Icon name="Zap" size={14} className="text-primary" />
                <span className="text-sm text-muted-foreground">
                  Ensemble: <span className="font-medium text-foreground">{ensembleRecommendation?.signal}</span>
                </span>
              </div>
              <div className="w-px h-4 bg-border"></div>
              <div className="flex items-center space-x-2">
                <Icon name="Target" size={14} className="text-success" />
                <span className="text-sm text-muted-foreground">
                  Confidence: <span className="font-medium text-success">{ensembleRecommendation?.confidence}%</span>
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs text-muted-foreground">
                Next update in 47s
              </span>
              <Button
                variant="ghost"
                size="sm"
                iconName="ExternalLink"
                iconPosition="right"
                onClick={() => window.location.href = '/order-management'}
              >
                Execute Trade
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AISignalsAnalysis;
