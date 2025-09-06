import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const ComparisonMatrix = ({ models, ensembleRecommendation }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1H');
  const [selectedPair, setSelectedPair] = useState('XAUUSD');

  const timeframes = ['5M', '15M', '1H', '4H', '1D'];
  const pairs = ['XAUUSD', 'EURUSD', 'GBPUSD', 'USDJPY'];

  const getSignalStrength = (signal, confidence) => {
    if (signal === 'HOLD') return 0;
    const strength = confidence / 100;
    return signal === 'BUY' ? strength : -strength;
  };

  const getSignalColor = (strength) => {
    if (strength > 0.6) return 'bg-success text-success-foreground';
    if (strength > 0.2) return 'bg-success/60 text-success-foreground';
    if (strength > -0.2) return 'bg-muted text-muted-foreground';
    if (strength > -0.6) return 'bg-error/60 text-error-foreground';
    return 'bg-error text-error-foreground';
  };

  const getEnsembleColor = (recommendation) => {
    switch (recommendation?.signal) {
      case 'STRONG_BUY':
        return 'bg-success text-success-foreground';
      case 'BUY':
        return 'bg-success/70 text-success-foreground';
      case 'HOLD':
        return 'bg-muted text-muted-foreground';
      case 'SELL':
        return 'bg-error/70 text-error-foreground';
      case 'STRONG_SELL':
        return 'bg-error text-error-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Icon name="Grid3X3" size={20} color="white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Signal Comparison Matrix</h3>
            <p className="text-sm text-muted-foreground">Cross-model signal analysis</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e?.target?.value)}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
          >
            {timeframes?.map(tf => (
              <option key={tf} value={tf}>{tf}</option>
            ))}
          </select>
          <select
            value={selectedPair}
            onChange={(e) => setSelectedPair(e?.target?.value)}
            className="bg-background border border-border rounded-md px-3 py-2 text-sm text-foreground"
          >
            {pairs?.map(pair => (
              <option key={pair} value={pair}>{pair}</option>
            ))}
          </select>
        </div>
      </div>
      {/* Matrix Grid */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Model</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Signal</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Confidence</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Strength</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Weight</th>
              <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Contribution</th>
            </tr>
          </thead>
          <tbody>
            {models?.map((model) => {
              const strength = getSignalStrength(model?.signal, model?.confidence);
              const contribution = strength * model?.weight;
              
              return (
                <tr key={model?.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-md flex items-center justify-center ${model?.bgColor}`}>
                        <Icon name={model?.icon} size={16} color="white" />
                      </div>
                      <span className="text-sm font-medium text-foreground">{model?.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      model?.signal === 'BUY' ? 'bg-success/20 text-success' :
                      model?.signal === 'SELL'? 'bg-error/20 text-error' : 'bg-muted/20 text-muted-foreground'
                    }`}>
                      {model?.signal}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="text-sm font-data text-foreground">{model?.confidence}%</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center">
                      <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${getSignalColor(Math.abs(strength))}`}
                          style={{ width: `${Math.abs(strength) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="text-sm font-data text-muted-foreground">
                      {(model?.weight * 100)?.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`text-sm font-data font-medium ${
                      contribution > 0 ? 'text-success' : 
                      contribution < 0 ? 'text-error' : 'text-muted-foreground'
                    }`}>
                      {contribution > 0 ? '+' : ''}{(contribution * 100)?.toFixed(1)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {/* Ensemble Recommendation */}
      <div className="mt-6 p-4 bg-background rounded-lg border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <Icon name="Zap" size={24} color="white" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-foreground">Ensemble Recommendation</h4>
              <p className="text-sm text-muted-foreground">Weighted model consensus</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <div className={`text-2xl font-bold font-data ${
                ensembleRecommendation?.confidence >= 80 ? 'text-success' :
                ensembleRecommendation?.confidence >= 60 ? 'text-warning' : 'text-error'
              }`}>
                {ensembleRecommendation?.confidence}%
              </div>
              <div className="text-xs text-muted-foreground">Confidence</div>
            </div>
            <div className="text-right">
              <span className={`px-4 py-2 rounded-lg text-lg font-bold ${getEnsembleColor(ensembleRecommendation)}`}>
                {ensembleRecommendation?.signal}
              </span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Target Price</div>
              <div className="text-lg font-data font-semibold text-foreground">
                ${ensembleRecommendation?.targetPrice}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Stop Loss</div>
              <div className="text-lg font-data font-semibold text-error">
                ${ensembleRecommendation?.stopLoss}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Risk/Reward</div>
              <div className="text-lg font-data font-semibold text-success">
                1:{ensembleRecommendation?.riskReward}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Action Buttons */}
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            iconName="Download"
            iconPosition="left"
          >
            Export Matrix
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconName="RefreshCw"
            iconPosition="left"
          >
            Refresh Data
          </Button>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="secondary"
            size="sm"
            iconName="Settings"
            iconPosition="left"
          >
            Adjust Weights
          </Button>
          <Button
            variant="default"
            size="sm"
            iconName="TrendingUp"
            iconPosition="left"
          >
            Execute Trade
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ComparisonMatrix;