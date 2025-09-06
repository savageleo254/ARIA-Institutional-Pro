import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const FilterControls = ({ filters, onFiltersChange, onReset }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const timeframeOptions = [
    { value: '5m', label: '5 Minutes' },
    { value: '15m', label: '15 Minutes' },
    { value: '1h', label: '1 Hour' },
    { value: '4h', label: '4 Hours' },
    { value: '1d', label: '1 Day' },
    { value: 'all', label: 'All Timeframes' }
  ];

  const currencyPairOptions = [
    { value: 'XAUUSD', label: 'XAU/USD (Gold)' },
    { value: 'EURUSD', label: 'EUR/USD' },
    { value: 'GBPUSD', label: 'GBP/USD' },
    { value: 'USDJPY', label: 'USD/JPY' },
    { value: 'USDCHF', label: 'USD/CHF' },
    { value: 'AUDUSD', label: 'AUD/USD' },
    { value: 'USDCAD', label: 'USD/CAD' },
    { value: 'NZDUSD', label: 'NZD/USD' },
    { value: 'all', label: 'All Pairs' }
  ];

  const volatilityOptions = [
    { value: 'low', label: 'Low (< 1%)' },
    { value: 'medium', label: 'Medium (1-3%)' },
    { value: 'high', label: 'High (> 3%)' },
    { value: 'all', label: 'All Levels' }
  ];

  const signalTypeOptions = [
    { value: 'buy', label: 'Buy Signals' },
    { value: 'sell', label: 'Sell Signals' },
    { value: 'hold', label: 'Hold Signals' },
    { value: 'all', label: 'All Signals' }
  ];

  const modelOptions = [
    { value: 'lstm', label: 'LSTM Neural Network' },
    { value: 'ppo', label: 'PPO Reinforcement Learning' },
    { value: 'cnn', label: 'CNN Pattern Recognition' },
    { value: 'bayesian', label: 'Bayesian Inference' },
    { value: 'all', label: 'All Models' }
  ];

  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters?.timeframe !== 'all') count++;
    if (filters?.currencyPair !== 'all') count++;
    if (filters?.volatility !== 'all') count++;
    if (filters?.signalType !== 'all') count++;
    if (filters?.models?.length > 0) count++;
    if (filters?.minConfidence > 0) count++;
    if (filters?.dateRange?.start || filters?.dateRange?.end) count++;
    return count;
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Icon name="Filter" size={16} color="white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground">Analysis Filters</h3>
              <p className="text-xs text-muted-foreground">
                {getActiveFiltersCount()} active filters
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              iconName="RotateCcw"
              iconPosition="left"
            >
              Reset
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              iconName={isExpanded ? "ChevronUp" : "ChevronDown"}
            />
          </div>
        </div>
      </div>
      {/* Quick Filters - Always Visible */}
      <div className="p-4 bg-muted/20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Select
            label="Timeframe"
            options={timeframeOptions}
            value={filters?.timeframe}
            onChange={(value) => handleFilterChange('timeframe', value)}
            className="text-sm"
          />
          
          <Select
            label="Currency Pair"
            options={currencyPairOptions}
            value={filters?.currencyPair}
            onChange={(value) => handleFilterChange('currencyPair', value)}
            className="text-sm"
          />
          
          <Select
            label="Signal Type"
            options={signalTypeOptions}
            value={filters?.signalType}
            onChange={(value) => handleFilterChange('signalType', value)}
            className="text-sm"
          />
          
          <div>
            <label className="block text-xs font-medium text-foreground mb-2">
              Min Confidence
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={filters?.minConfidence}
                onChange={(e) => handleFilterChange('minConfidence', parseInt(e?.target?.value))}
                className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
              />
              <span className="text-xs font-data text-muted-foreground w-8">
                {filters?.minConfidence}%
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Advanced Filters - Expandable */}
      {isExpanded && (
        <div className="p-4 border-t border-border space-y-6">
          {/* Model Selection */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">AI Models</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {modelOptions?.slice(0, -1)?.map((model) => (
                <Checkbox
                  key={model?.value}
                  label={model?.label}
                  checked={filters?.models?.includes(model?.value)}
                  onChange={(e) => {
                    const newModels = e?.target?.checked
                      ? [...filters?.models, model?.value]
                      : filters?.models?.filter(m => m !== model?.value);
                    handleFilterChange('models', newModels);
                  }}
                />
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Date Range</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Start Date"
                type="date"
                value={filters?.dateRange?.start}
                onChange={(e) => handleFilterChange('dateRange', {
                  ...filters?.dateRange,
                  start: e?.target?.value
                })}
              />
              <Input
                label="End Date"
                type="date"
                value={filters?.dateRange?.end}
                onChange={(e) => handleFilterChange('dateRange', {
                  ...filters?.dateRange,
                  end: e?.target?.value
                })}
              />
            </div>
          </div>

          {/* Market Conditions */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Market Conditions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label="Volatility Level"
                options={volatilityOptions}
                value={filters?.volatility}
                onChange={(value) => handleFilterChange('volatility', value)}
              />
              
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">
                  Market Session
                </label>
                <div className="space-y-2">
                  {['Asian', 'European', 'American', 'Overlap']?.map((session) => (
                    <Checkbox
                      key={session}
                      label={`${session} Session`}
                      checked={filters?.sessions?.includes(session?.toLowerCase())}
                      onChange={(e) => {
                        const newSessions = e?.target?.checked
                          ? [...filters?.sessions, session?.toLowerCase()]
                          : filters?.sessions?.filter(s => s !== session?.toLowerCase());
                        handleFilterChange('sessions', newSessions);
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Performance Filters */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Performance Criteria</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">
                  Min Accuracy (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters?.minAccuracy}
                  onChange={(e) => handleFilterChange('minAccuracy', parseInt(e?.target?.value) || 0)}
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">
                  Min Sharpe Ratio
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={filters?.minSharpe}
                  onChange={(e) => handleFilterChange('minSharpe', parseFloat(e?.target?.value) || 0)}
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-foreground mb-2">
                  Max Drawdown (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={filters?.maxDrawdown}
                  onChange={(e) => handleFilterChange('maxDrawdown', parseInt(e?.target?.value) || 100)}
                  className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
                />
              </div>
            </div>
          </div>

          {/* Advanced Options */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Advanced Options</h4>
            <div className="space-y-3">
              <Checkbox
                label="Show only conflicting signals"
                checked={filters?.showConflicts}
                onChange={(e) => handleFilterChange('showConflicts', e?.target?.checked)}
              />
              <Checkbox
                label="Include backtested results"
                checked={filters?.includeBacktest}
                onChange={(e) => handleFilterChange('includeBacktest', e?.target?.checked)}
              />
              <Checkbox
                label="Show ensemble recommendations only"
                checked={filters?.ensembleOnly}
                onChange={(e) => handleFilterChange('ensembleOnly', e?.target?.checked)}
              />
              <Checkbox
                label="Filter by news events"
                checked={filters?.filterByNews}
                onChange={(e) => handleFilterChange('filterByNews', e?.target?.checked)}
              />
            </div>
          </div>
        </div>
      )}
      {/* Apply/Save Filters */}
      <div className="p-4 border-t border-border bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            Filters will be applied automatically
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              iconName="Save"
              iconPosition="left"
            >
              Save Preset
            </Button>
            <Button
              variant="outline"
              size="sm"
              iconName="Upload"
              iconPosition="left"
            >
              Load Preset
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterControls;