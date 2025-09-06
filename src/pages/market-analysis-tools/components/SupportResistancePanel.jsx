import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const SupportResistancePanel = () => {
  const [selectedMethod, setSelectedMethod] = useState('pivot');
  const [timeframe, setTimeframe] = useState('H4');

  const methods = [
    { value: 'pivot', label: 'Pivot Points' },
    { value: 'fibonacci', label: 'Fibonacci Levels' },
    { value: 'psychological', label: 'Psychological Levels' },
    { value: 'volume', label: 'Volume Profile' },
    { value: 'historical', label: 'Historical Levels' }
  ];

  const timeframes = [
    { value: 'M15', label: '15 Minutes' },
    { value: 'H1', label: '1 Hour' },
    { value: 'H4', label: '4 Hours' },
    { value: 'D1', label: 'Daily' },
    { value: 'W1', label: 'Weekly' }
  ];

  const supportLevels = [
    { 
      level: 2042.50, 
      strength: 'Strong', 
      tests: 8, 
      distance: 7.90, 
      type: 'Historical',
      lastTest: '2 hours ago',
      probability: 85
    },
    { 
      level: 2038.20, 
      strength: 'Moderate', 
      tests: 5, 
      distance: 12.20, 
      type: 'Pivot',
      lastTest: '6 hours ago',
      probability: 72
    },
    { 
      level: 2035.80, 
      strength: 'Weak', 
      tests: 3, 
      distance: 14.60, 
      type: 'Fibonacci',
      lastTest: '1 day ago',
      probability: 58
    }
  ];

  const resistanceLevels = [
    { 
      level: 2055.30, 
      strength: 'Very Strong', 
      tests: 12, 
      distance: 4.90, 
      type: 'Psychological',
      lastTest: '30 minutes ago',
      probability: 92
    },
    { 
      level: 2058.70, 
      strength: 'Strong', 
      tests: 7, 
      distance: 8.30, 
      type: 'Historical',
      lastTest: '4 hours ago',
      probability: 81
    },
    { 
      level: 2062.15, 
      strength: 'Moderate', 
      tests: 4, 
      distance: 11.75, 
      type: 'Volume',
      lastTest: '8 hours ago',
      probability: 69
    }
  ];

  const getStrengthColor = (strength) => {
    switch (strength?.toLowerCase()) {
      case 'very strong': return 'text-success';
      case 'strong': return 'text-success';
      case 'moderate': return 'text-warning';
      case 'weak': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getStrengthBg = (strength) => {
    switch (strength?.toLowerCase()) {
      case 'very strong': return 'bg-success';
      case 'strong': return 'bg-success';
      case 'moderate': return 'bg-warning';
      case 'weak': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

  const getTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'historical': return 'Clock';
      case 'pivot': return 'Target';
      case 'fibonacci': return 'GitBranch';
      case 'psychological': return 'Brain';
      case 'volume': return 'BarChart3';
      default: return 'Circle';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="Layers" size={24} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Support & Resistance Levels</h2>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" iconName="AlertTriangle">
            Set Alerts
          </Button>
          <Button variant="outline" size="sm" iconName="Download">
            Export
          </Button>
        </div>
      </div>
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Select
          label="Detection Method"
          options={methods}
          value={selectedMethod}
          onChange={setSelectedMethod}
        />
        <Select
          label="Timeframe"
          options={timeframes}
          value={timeframe}
          onChange={setTimeframe}
        />
      </div>
      {/* Current Price Reference */}
      <div className="bg-muted/20 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">Current Price:</span>
            <span className="text-2xl font-data font-bold text-foreground">2050.40</span>
            <span className="text-sm text-success">+12.80 (+0.63%)</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Icon name="Clock" size={16} />
            <span>Updated: {new Date()?.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resistance Levels */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Resistance Levels</h3>
            <div className="flex items-center space-x-2">
              <Icon name="ArrowUp" size={16} className="text-destructive" />
              <span className="text-sm text-muted-foreground">{resistanceLevels?.length} levels</span>
            </div>
          </div>
          <div className="space-y-3">
            {resistanceLevels?.map((level, index) => (
              <div key={index} className="p-4 bg-muted/20 rounded-lg border-l-4 border-destructive">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <Icon name={getTypeIcon(level?.type)} size={16} className="text-muted-foreground" />
                    <span className="font-data font-bold text-foreground">{level?.level}</span>
                    <span className={`text-xs px-2 py-1 rounded ${getStrengthColor(level?.strength)} bg-opacity-20`}>
                      {level?.strength}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">{level?.type}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Distance: </span>
                    <span className="font-data text-foreground">{level?.distance} pips</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tests: </span>
                    <span className="font-data text-foreground">{level?.tests}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Test: </span>
                    <span className="text-foreground">{level?.lastTest}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Hold Probability: </span>
                    <span className="font-data text-foreground">{level?.probability}%</span>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Strength</span>
                    <span className="text-muted-foreground">{level?.probability}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getStrengthBg(level?.strength)}`}
                      style={{ width: `${level?.probability}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Support Levels */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Support Levels</h3>
            <div className="flex items-center space-x-2">
              <Icon name="ArrowDown" size={16} className="text-success" />
              <span className="text-sm text-muted-foreground">{supportLevels?.length} levels</span>
            </div>
          </div>
          <div className="space-y-3">
            {supportLevels?.map((level, index) => (
              <div key={index} className="p-4 bg-muted/20 rounded-lg border-l-4 border-success">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <Icon name={getTypeIcon(level?.type)} size={16} className="text-muted-foreground" />
                    <span className="font-data font-bold text-foreground">{level?.level}</span>
                    <span className={`text-xs px-2 py-1 rounded ${getStrengthColor(level?.strength)} bg-opacity-20`}>
                      {level?.strength}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">{level?.type}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Distance: </span>
                    <span className="font-data text-foreground">{level?.distance} pips</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Tests: </span>
                    <span className="font-data text-foreground">{level?.tests}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Last Test: </span>
                    <span className="text-foreground">{level?.lastTest}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Hold Probability: </span>
                    <span className="font-data text-foreground">{level?.probability}%</span>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Strength</span>
                    <span className="text-muted-foreground">{level?.probability}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getStrengthBg(level?.strength)}`}
                      style={{ width: `${level?.probability}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Level Statistics */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-success">3</div>
          <div className="text-sm text-muted-foreground">Strong Supports</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-destructive">3</div>
          <div className="text-sm text-muted-foreground">Strong Resistances</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-warning">4.9</div>
          <div className="text-sm text-muted-foreground">Nearest Level (pips)</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-primary">82%</div>
          <div className="text-sm text-muted-foreground">Avg. Reliability</div>
        </div>
      </div>
    </div>
  );
};

export default SupportResistancePanel;