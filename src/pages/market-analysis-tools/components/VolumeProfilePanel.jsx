import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';

const VolumeProfilePanel = () => {
  const [profileType, setProfileType] = useState('session');
  const [timeRange, setTimeRange] = useState('today');

  const profileTypes = [
    { value: 'session', label: 'Session Profile' },
    { value: 'market', label: 'Market Profile' },
    { value: 'visible', label: 'Visible Range' },
    { value: 'fixed', label: 'Fixed Range' }
  ];

  const timeRanges = [
    { value: 'today', label: 'Today' },
    { value: 'yesterday', label: 'Yesterday' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'custom', label: 'Custom Range' }
  ];

  const volumeData = [
    { price: 2055.0, volume: 1250, percentage: 8.5, isVAH: false, isPOC: false, isVAL: false },
    { price: 2054.0, volume: 1890, percentage: 12.8, isVAH: false, isPOC: false, isVAL: false },
    { price: 2053.0, volume: 2340, percentage: 15.9, isVAH: false, isPOC: false, isVAL: false },
    { price: 2052.0, volume: 3200, percentage: 21.7, isVAH: true, isPOC: false, isVAL: false },
    { price: 2051.0, volume: 4150, percentage: 28.1, isVAH: false, isPOC: true, isVAL: false },
    { price: 2050.0, volume: 3800, percentage: 25.8, isVAH: false, isPOC: false, isVAL: false },
    { price: 2049.0, volume: 2950, percentage: 20.0, isVAH: false, isPOC: false, isVAL: false },
    { price: 2048.0, volume: 2100, percentage: 14.2, isVAH: false, isPOC: false, isVAL: true },
    { price: 2047.0, volume: 1680, percentage: 11.4, isVAH: false, isPOC: false, isVAL: false },
    { price: 2046.0, volume: 1200, percentage: 8.1, isVAH: false, isPOC: false, isVAL: false }
  ];

  const keyLevels = {
    POC: { price: 2051.0, volume: 4150, description: 'Point of Control - Highest volume' },
    VAH: { price: 2052.0, volume: 3200, description: 'Value Area High - 70% volume boundary' },
    VAL: { price: 2048.0, volume: 2100, description: 'Value Area Low - 70% volume boundary' }
  };

  const liquidityZones = [
    { 
      zone: 'High Liquidity', 
      range: '2050.5 - 2051.5', 
      volume: 8950, 
      strength: 'Very Strong',
      activity: 'Institutional Interest'
    },
    { 
      zone: 'Medium Liquidity', 
      range: '2048.0 - 2049.0', 
      volume: 4050, 
      strength: 'Moderate',
      activity: 'Retail Activity'
    },
    { 
      zone: 'Low Liquidity', 
      range: '2046.0 - 2047.0', 
      volume: 2880, 
      strength: 'Weak',
      activity: 'Limited Interest'
    }
  ];

  const getVolumeBarWidth = (percentage) => {
    return Math.max(percentage, 2); // Minimum 2% width for visibility
  };

  const getLevelColor = (item) => {
    if (item?.isPOC) return 'bg-primary';
    if (item?.isVAH) return 'bg-success';
    if (item?.isVAL) return 'bg-warning';
    return 'bg-muted-foreground';
  };

  const getLevelLabel = (item) => {
    if (item?.isPOC) return 'POC';
    if (item?.isVAH) return 'VAH';
    if (item?.isVAL) return 'VAL';
    return '';
  };

  const getStrengthColor = (strength) => {
    switch (strength?.toLowerCase()) {
      case 'very strong': return 'text-success';
      case 'moderate': return 'text-warning';
      case 'weak': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="BarChart3" size={24} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Volume Profile Analysis</h2>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" iconName="RefreshCw">
            Refresh
          </Button>
          <Button variant="outline" size="sm" iconName="Settings">
            Configure
          </Button>
        </div>
      </div>
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Select
          label="Profile Type"
          options={profileTypes}
          value={profileType}
          onChange={setProfileType}
        />
        <Select
          label="Time Range"
          options={timeRanges}
          value={timeRange}
          onChange={setTimeRange}
        />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Volume Profile Chart */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-foreground mb-4">Volume Distribution</h3>
          <div className="bg-muted/20 rounded-lg p-4">
            <div className="space-y-2">
              {volumeData?.map((item, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-16 text-right">
                    <span className="text-sm font-data text-foreground">{item?.price}</span>
                  </div>
                  <div className="flex-1 relative">
                    <div className="w-full bg-muted rounded h-6 relative overflow-hidden">
                      <div 
                        className={`h-full ${getLevelColor(item)} transition-all duration-300`}
                        style={{ width: `${getVolumeBarWidth(item?.percentage)}%` }}
                      ></div>
                      {getLevelLabel(item) && (
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                          <span className="text-xs font-bold text-white">
                            {getLevelLabel(item)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <span className="text-sm font-data text-muted-foreground">{item?.volume}</span>
                  </div>
                  <div className="w-16 text-right">
                    <span className="text-sm font-data text-muted-foreground">{item?.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Key Levels */}
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Key Levels</h3>
          <div className="space-y-4">
            {Object.entries(keyLevels)?.map(([key, level]) => (
              <div key={key} className="bg-muted/20 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-bold text-sm px-2 py-1 rounded ${
                    key === 'POC' ? 'bg-primary text-primary-foreground' :
                    key === 'VAH' ? 'bg-success text-success-foreground' :
                    'bg-warning text-warning-foreground'
                  }`}>
                    {key}
                  </span>
                  <span className="font-data font-bold text-foreground">{level?.price}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{level?.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Volume:</span>
                  <span className="font-data text-foreground">{level?.volume?.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Value Area Statistics */}
          <div className="mt-6 bg-muted/20 rounded-lg p-4">
            <h4 className="font-semibold text-foreground mb-3">Value Area Stats</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Range:</span>
                <span className="font-data text-foreground">4.0 points</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Volume:</span>
                <span className="font-data text-foreground">70%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Balance:</span>
                <span className="text-success">Bullish</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Liquidity Zones */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Liquidity Zones</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {liquidityZones?.map((zone, index) => (
            <div key={index} className="bg-muted/20 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">{zone?.zone}</h4>
                <span className={`text-sm font-medium ${getStrengthColor(zone?.strength)}`}>
                  {zone?.strength}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Range:</span>
                  <span className="font-data text-foreground">{zone?.range}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Volume:</span>
                  <span className="font-data text-foreground">{zone?.volume?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Activity:</span>
                  <span className="text-foreground">{zone?.activity}</span>
                </div>
              </div>
              <div className="mt-3">
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      zone?.strength === 'Very Strong' ? 'bg-success' :
                      zone?.strength === 'Moderate' ? 'bg-warning' : 'bg-destructive'
                    }`}
                    style={{ 
                      width: `${
                        zone?.strength === 'Very Strong' ? 90 :
                        zone?.strength === 'Moderate' ? 60 : 30
                      }%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Profile Summary */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-primary">2051.0</div>
          <div className="text-sm text-muted-foreground">Point of Control</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-foreground">24,750</div>
          <div className="text-sm text-muted-foreground">Total Volume</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-success">70%</div>
          <div className="text-sm text-muted-foreground">Value Area</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-warning">4.0</div>
          <div className="text-sm text-muted-foreground">Range (points)</div>
        </div>
      </div>
    </div>
  );
};

export default VolumeProfilePanel;