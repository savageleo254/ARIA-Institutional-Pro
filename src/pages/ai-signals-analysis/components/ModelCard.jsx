import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ModelCard = ({ model, isExpanded, onToggle, onWeightChange }) => {
  const [localWeight, setLocalWeight] = useState(model?.weight);

  const handleWeightChange = (e) => {
    const newWeight = parseFloat(e?.target?.value);
    setLocalWeight(newWeight);
    onWeightChange(model?.id, newWeight);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return 'text-success';
    if (confidence >= 60) return 'text-warning';
    return 'text-error';
  };

  const getAccuracyColor = (accuracy) => {
    if (accuracy >= 75) return 'text-success';
    if (accuracy >= 65) return 'text-warning';
    return 'text-error';
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div 
        className="p-6 cursor-pointer hover:bg-muted/30 transition-colors duration-200"
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${model?.bgColor}`}>
              <Icon name={model?.icon} size={24} color="white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">{model?.name}</h3>
              <p className="text-sm text-muted-foreground">{model?.type}</p>
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <div className={`text-2xl font-bold font-data ${getConfidenceColor(model?.confidence)}`}>
                {model?.confidence}%
              </div>
              <div className="text-xs text-muted-foreground">Confidence</div>
            </div>
            <div className="text-right">
              <div className={`text-lg font-semibold font-data ${model?.signal === 'BUY' ? 'text-success' : model?.signal === 'SELL' ? 'text-error' : 'text-muted-foreground'}`}>
                {model?.signal}
              </div>
              <div className="text-xs text-muted-foreground">Signal</div>
            </div>
            <Icon 
              name={isExpanded ? "ChevronUp" : "ChevronDown"} 
              size={20} 
              className="text-muted-foreground" 
            />
          </div>
        </div>
      </div>
      {isExpanded && (
        <div className="border-t border-border bg-muted/20">
          <div className="p-6 space-y-6">
            {/* Model Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-background rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Accuracy (30d)</span>
                  <Icon name="TrendingUp" size={16} className="text-muted-foreground" />
                </div>
                <div className={`text-xl font-bold font-data ${getAccuracyColor(model?.accuracy)}`}>
                  {model?.accuracy}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {model?.totalPredictions} predictions
                </div>
              </div>
              
              <div className="bg-background rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Sharpe Ratio</span>
                  <Icon name="BarChart3" size={16} className="text-muted-foreground" />
                </div>
                <div className={`text-xl font-bold font-data ${model?.sharpeRatio >= 1.5 ? 'text-success' : model?.sharpeRatio >= 1.0 ? 'text-warning' : 'text-error'}`}>
                  {model?.sharpeRatio}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Risk-adjusted return
                </div>
              </div>
              
              <div className="bg-background rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Max Drawdown</span>
                  <Icon name="TrendingDown" size={16} className="text-muted-foreground" />
                </div>
                <div className="text-xl font-bold font-data text-error">
                  -{model?.maxDrawdown}%
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Worst period loss
                </div>
              </div>
            </div>

            {/* Model Weight Adjustment */}
            <div className="bg-background rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-foreground">
                  Ensemble Weight
                </label>
                <span className="text-sm font-data text-muted-foreground">
                  {(localWeight * 100)?.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={localWeight}
                  onChange={handleWeightChange}
                  className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setLocalWeight(model?.defaultWeight);
                    onWeightChange(model?.id, model?.defaultWeight);
                  }}
                >
                  Reset
                </Button>
              </div>
            </div>

            {/* Model Reasoning */}
            <div className="bg-background rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Icon name="Brain" size={16} className="text-primary" />
                <h4 className="text-sm font-medium text-foreground">AI Reasoning</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {model?.reasoning}
              </p>
            </div>

            {/* Key Patterns Detected */}
            <div className="bg-background rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Icon name="Search" size={16} className="text-primary" />
                <h4 className="text-sm font-medium text-foreground">Key Patterns</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {model?.patterns?.map((pattern, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full border border-primary/20"
                  >
                    {pattern}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  iconName="Download"
                  iconPosition="left"
                >
                  Export Data
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconName="Settings"
                  iconPosition="left"
                >
                  Configure
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                Last updated: {model?.lastUpdated}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModelCard;