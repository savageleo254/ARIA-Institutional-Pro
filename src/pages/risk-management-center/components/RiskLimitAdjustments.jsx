import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const RiskLimitAdjustments = () => {
  const [activeTab, setActiveTab] = useState('global');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [pendingChanges, setPendingChanges] = useState({});

  const [globalLimits, setGlobalLimits] = useState({
    maxRiskPerTrade: 2.5,
    dailyLossLimit: 5.0,
    weeklyLossLimit: 12.0,
    monthlyLossLimit: 20.0,
    maxOpenPositions: 15,
    maxExposurePerPair: 20.0,
    maxCorrelatedExposure: 40.0,
    drawdownKillSwitch: 8.0
  });

  const [pairSpecificLimits, setPairSpecificLimits] = useState([
    { pair: 'EURUSD', maxExposure: 25.0, maxPositions: 3, riskMultiplier: 1.0, enabled: true },
    { pair: 'GBPUSD', maxExposure: 20.0, maxPositions: 2, riskMultiplier: 1.2, enabled: true },
    { pair: 'USDJPY', maxExposure: 18.0, maxPositions: 2, riskMultiplier: 0.8, enabled: true },
    { pair: 'AUDUSD', maxExposure: 15.0, maxPositions: 2, riskMultiplier: 1.1, enabled: true },
    { pair: 'USDCAD', maxExposure: 12.0, maxPositions: 1, riskMultiplier: 0.9, enabled: true },
    { pair: 'NZDUSD', maxExposure: 10.0, maxPositions: 1, riskMultiplier: 1.3, enabled: false }
  ]);

  const [timeBasedLimits, setTimeBasedLimits] = useState({
    londonSession: { enabled: true, maxRisk: 3.0, maxPositions: 8 },
    newYorkSession: { enabled: true, maxRisk: 2.5, maxPositions: 10 },
    asianSession: { enabled: true, maxRisk: 1.5, maxPositions: 5 },
    weekendTrading: { enabled: false, maxRisk: 1.0, maxPositions: 2 },
    newsEvents: { enabled: true, maxRisk: 1.0, maxPositions: 3 },
    lowLiquidity: { enabled: true, maxRisk: 1.5, maxPositions: 4 }
  });

  const riskProfiles = [
    {
      name: 'Conservative',
      description: 'Low risk, steady growth approach',
      settings: {
        maxRiskPerTrade: 1.0,
        dailyLossLimit: 2.0,
        maxOpenPositions: 8,
        drawdownKillSwitch: 5.0
      }
    },
    {
      name: 'Moderate',
      description: 'Balanced risk-reward profile',
      settings: {
        maxRiskPerTrade: 2.0,
        dailyLossLimit: 4.0,
        maxOpenPositions: 12,
        drawdownKillSwitch: 7.0
      }
    },
    {
      name: 'Aggressive',
      description: 'Higher risk for maximum returns',
      settings: {
        maxRiskPerTrade: 3.5,
        dailyLossLimit: 8.0,
        maxOpenPositions: 20,
        drawdownKillSwitch: 12.0
      }
    }
  ];

  const tabs = [
    { id: 'global', label: 'Global Limits', icon: 'Globe' },
    { id: 'pairs', label: 'Pair Specific', icon: 'GitBranch' },
    { id: 'time', label: 'Time-Based', icon: 'Clock' },
    { id: 'profiles', label: 'Risk Profiles', icon: 'Settings' }
  ];

  const handleGlobalLimitChange = (field, value) => {
    setGlobalLimits(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }));
    setPendingChanges(prev => ({
      ...prev,
      global: { ...prev?.global, [field]: value }
    }));
  };

  const handlePairLimitChange = (index, field, value) => {
    const updatedLimits = [...pairSpecificLimits];
    updatedLimits[index] = {
      ...updatedLimits?.[index],
      [field]: field === 'enabled' ? value : (parseFloat(value) || 0)
    };
    setPairSpecificLimits(updatedLimits);
    setPendingChanges(prev => ({
      ...prev,
      pairs: { ...prev?.pairs, [index]: { [field]: value } }
    }));
  };

  const handleTimeBasedChange = (session, field, value) => {
    setTimeBasedLimits(prev => ({
      ...prev,
      [session]: {
        ...prev?.[session],
        [field]: field === 'enabled' ? value : (parseFloat(value) || 0)
      }
    }));
    setPendingChanges(prev => ({
      ...prev,
      time: { ...prev?.time, [session]: { [field]: value } }
    }));
  };

  const applyRiskProfile = (profile) => {
    setGlobalLimits(prev => ({
      ...prev,
      ...profile?.settings
    }));
    setPendingChanges(prev => ({
      ...prev,
      global: { ...prev?.global, ...profile?.settings }
    }));
  };

  const saveChanges = () => {
    setShowConfirmation(true);
  };

  const confirmChanges = () => {
    // Simulate API call to save changes
    console.log('Risk limit updated');
    setPendingChanges({});
    setShowConfirmation(false);
  };

  const resetToDefaults = () => {
    // Reset to default values
    setGlobalLimits({
      maxRiskPerTrade: 2.5,
      dailyLossLimit: 5.0,
      weeklyLossLimit: 12.0,
      monthlyLossLimit: 20.0,
      maxOpenPositions: 15,
      maxExposurePerPair: 20.0,
      maxCorrelatedExposure: 40.0,
      drawdownKillSwitch: 8.0
    });
    setPendingChanges({});
  };

  const hasPendingChanges = Object.keys(pendingChanges)?.length > 0;

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Icon name="Settings" size={20} color="var(--color-primary)" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-card-foreground">Risk Limit Adjustments</h3>
              <p className="text-sm text-muted-foreground">Configure and modify risk management parameters</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {hasPendingChanges && (
              <div className="flex items-center space-x-2 text-warning">
                <Icon name="AlertCircle" size={16} />
                <span className="text-sm font-medium">Unsaved Changes</span>
              </div>
            )}
            <Button variant="outline" size="sm" onClick={resetToDefaults} iconName="RotateCcw" iconPosition="left">
              Reset Defaults
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              onClick={saveChanges}
              disabled={!hasPendingChanges}
              iconName="Save" 
              iconPosition="left"
            >
              Save Changes
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-muted/20 p-1 rounded-lg">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === tab?.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Icon name={tab?.icon} size={16} />
              <span>{tab?.label}</span>
            </button>
          ))}
        </div>
      </div>
      {/* Tab Content */}
      {activeTab === 'global' && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h4 className="text-lg font-semibold text-card-foreground mb-6">Global Risk Limits</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              <Input
                label="Max Risk Per Trade (%)"
                type="number"
                value={globalLimits?.maxRiskPerTrade}
                onChange={(e) => handleGlobalLimitChange('maxRiskPerTrade', e?.target?.value)}
                step="0.1"
                min="0.1"
                max="10"
                description="Maximum percentage of account to risk per trade"
              />
              
              <Input
                label="Daily Loss Limit (%)"
                type="number"
                value={globalLimits?.dailyLossLimit}
                onChange={(e) => handleGlobalLimitChange('dailyLossLimit', e?.target?.value)}
                step="0.5"
                min="1"
                max="20"
                description="Maximum daily loss before trading halt"
              />
              
              <Input
                label="Weekly Loss Limit (%)"
                type="number"
                value={globalLimits?.weeklyLossLimit}
                onChange={(e) => handleGlobalLimitChange('weeklyLossLimit', e?.target?.value)}
                step="1"
                min="5"
                max="50"
                description="Maximum weekly loss threshold"
              />
            </div>
            
            <div className="space-y-4">
              <Input
                label="Monthly Loss Limit (%)"
                type="number"
                value={globalLimits?.monthlyLossLimit}
                onChange={(e) => handleGlobalLimitChange('monthlyLossLimit', e?.target?.value)}
                step="1"
                min="10"
                max="100"
                description="Maximum monthly loss threshold"
              />
              
              <Input
                label="Max Open Positions"
                type="number"
                value={globalLimits?.maxOpenPositions}
                onChange={(e) => handleGlobalLimitChange('maxOpenPositions', e?.target?.value)}
                min="1"
                max="50"
                description="Maximum number of concurrent positions"
              />
              
              <Input
                label="Max Exposure Per Pair (%)"
                type="number"
                value={globalLimits?.maxExposurePerPair}
                onChange={(e) => handleGlobalLimitChange('maxExposurePerPair', e?.target?.value)}
                step="1"
                min="5"
                max="50"
                description="Maximum exposure to any single currency pair"
              />
            </div>
            
            <div className="space-y-4">
              <Input
                label="Max Correlated Exposure (%)"
                type="number"
                value={globalLimits?.maxCorrelatedExposure}
                onChange={(e) => handleGlobalLimitChange('maxCorrelatedExposure', e?.target?.value)}
                step="5"
                min="20"
                max="100"
                description="Maximum exposure to correlated positions"
              />
              
              <Input
                label="Drawdown Kill Switch (%)"
                type="number"
                value={globalLimits?.drawdownKillSwitch}
                onChange={(e) => handleGlobalLimitChange('drawdownKillSwitch', e?.target?.value)}
                step="0.5"
                min="3"
                max="25"
                description="Automatic trading halt at this drawdown level"
              />
            </div>
          </div>
        </div>
      )}
      {activeTab === 'pairs' && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h4 className="text-lg font-semibold text-card-foreground mb-6">Pair-Specific Limits</h4>
          
          <div className="space-y-4">
            {pairSpecificLimits?.map((pair, index) => (
              <div key={pair?.pair} className={`p-4 rounded-lg border ${pair?.enabled ? 'border-border bg-muted/20' : 'border-muted bg-muted/10'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg font-semibold text-card-foreground">{pair?.pair}</span>
                    <button
                      onClick={() => handlePairLimitChange(index, 'enabled', !pair?.enabled)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        pair?.enabled ? 'bg-success' : 'bg-muted'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          pair?.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                  <span className={`text-sm font-medium ${pair?.enabled ? 'text-success' : 'text-muted-foreground'}`}>
                    {pair?.enabled ? 'ENABLED' : 'DISABLED'}
                  </span>
                </div>
                
                {pair?.enabled && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      label="Max Exposure (%)"
                      type="number"
                      value={pair?.maxExposure}
                      onChange={(e) => handlePairLimitChange(index, 'maxExposure', e?.target?.value)}
                      step="1"
                      min="5"
                      max="50"
                    />
                    
                    <Input
                      label="Max Positions"
                      type="number"
                      value={pair?.maxPositions}
                      onChange={(e) => handlePairLimitChange(index, 'maxPositions', e?.target?.value)}
                      min="1"
                      max="10"
                    />
                    
                    <Input
                      label="Risk Multiplier"
                      type="number"
                      value={pair?.riskMultiplier}
                      onChange={(e) => handlePairLimitChange(index, 'riskMultiplier', e?.target?.value)}
                      step="0.1"
                      min="0.1"
                      max="3"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'time' && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h4 className="text-lg font-semibold text-card-foreground mb-6">Time-Based Limits</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(timeBasedLimits)?.map(([session, settings]) => (
              <div key={session} className={`p-4 rounded-lg border ${settings?.enabled ? 'border-border bg-muted/20' : 'border-muted bg-muted/10'}`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg font-semibold text-card-foreground capitalize">
                    {session?.replace(/([A-Z])/g, ' $1')?.trim()}
                  </span>
                  <button
                    onClick={() => handleTimeBasedChange(session, 'enabled', !settings?.enabled)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings?.enabled ? 'bg-success' : 'bg-muted'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings?.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                {settings?.enabled && (
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Max Risk (%)"
                      type="number"
                      value={settings?.maxRisk}
                      onChange={(e) => handleTimeBasedChange(session, 'maxRisk', e?.target?.value)}
                      step="0.5"
                      min="0.5"
                      max="10"
                    />
                    
                    <Input
                      label="Max Positions"
                      type="number"
                      value={settings?.maxPositions}
                      onChange={(e) => handleTimeBasedChange(session, 'maxPositions', e?.target?.value)}
                      min="1"
                      max="20"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === 'profiles' && (
        <div className="bg-card rounded-lg border border-border p-6">
          <h4 className="text-lg font-semibold text-card-foreground mb-6">Risk Profiles</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {riskProfiles?.map((profile, index) => (
              <div key={index} className="p-6 rounded-lg border border-border bg-muted/20">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    index === 0 ? 'bg-success/10' : index === 1 ? 'bg-warning/10' : 'bg-destructive/10'
                  }`}>
                    <Icon 
                      name={index === 0 ? 'Shield' : index === 1 ? 'Target' : 'Zap'} 
                      size={20} 
                      color={`var(--color-${index === 0 ? 'success' : index === 1 ? 'warning' : 'destructive'})`} 
                    />
                  </div>
                  <div>
                    <h5 className="text-lg font-semibold text-card-foreground">{profile?.name}</h5>
                    <p className="text-sm text-muted-foreground">{profile?.description}</p>
                  </div>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Max Risk Per Trade</span>
                    <span className="text-sm font-data font-semibold">{profile?.settings?.maxRiskPerTrade}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Daily Loss Limit</span>
                    <span className="text-sm font-data font-semibold">{profile?.settings?.dailyLossLimit}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Max Positions</span>
                    <span className="text-sm font-data font-semibold">{profile?.settings?.maxOpenPositions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Drawdown Kill Switch</span>
                    <span className="text-sm font-data font-semibold">{profile?.settings?.drawdownKillSwitch}%</span>
                  </div>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  fullWidth
                  onClick={() => applyRiskProfile(profile)}
                  iconName="Download"
                  iconPosition="left"
                >
                  Apply Profile
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                <Icon name="AlertTriangle" size={20} color="var(--color-warning)" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-card-foreground">Confirm Risk Limit Changes</h3>
                <p className="text-sm text-muted-foreground">These changes will affect live trading</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-3">
                You are about to modify risk management parameters. This will immediately affect:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                <li>• Position sizing calculations</li>
                <li>• Automatic risk controls</li>
                <li>• Trading halt triggers</li>
                <li>• Exposure monitoring</li>
              </ul>
            </div>
            
            <div className="flex space-x-3">
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={() => setShowConfirmation(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                fullWidth
                onClick={confirmChanges}
                iconName="Check"
                iconPosition="left"
              >
                Confirm Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RiskLimitAdjustments;