import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const EconomicCalendarPanel = () => {
  const [selectedDate, setSelectedDate] = useState('today');
  const [impactFilter, setImpactFilter] = useState('all');
  const [autoDisableEnabled, setAutoDisableEnabled] = useState(true);

  const dateOptions = [
    { value: 'today', label: 'Today' },
    { value: 'tomorrow', label: 'Tomorrow' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' }
  ];

  const impactOptions = [
    { value: 'all', label: 'All Impact Levels' },
    { value: 'high', label: 'High Impact Only' },
    { value: 'medium', label: 'Medium & High' },
    { value: 'low', label: 'Low Impact Only' }
  ];

  const economicEvents = [
    {
      id: 1,
      time: '08:30',
      currency: 'USD',
      event: 'Non-Farm Payrolls',
      impact: 'High',
      forecast: '185K',
      previous: '178K',
      actual: null,
      timeToEvent: '2h 25m',
      autoDisable: true,
      description: 'Monthly change in the number of employed people during the previous month'
    },
    {
      id: 2,
      time: '10:00',
      currency: 'USD',
      event: 'Unemployment Rate',
      impact: 'High',
      forecast: '3.9%',
      previous: '4.0%',
      actual: null,
      timeToEvent: '3h 55m',
      autoDisable: true,
      description: 'Percentage of unemployed workers in the total labor force'
    },
    {
      id: 3,
      time: '12:30',
      currency: 'EUR',
      event: 'ECB Interest Rate Decision',
      impact: 'High',
      forecast: '4.50%',
      previous: '4.50%',
      actual: null,
      timeToEvent: '6h 25m',
      autoDisable: true,
      description: 'European Central Bank monetary policy decision'
    },
    {
      id: 4,
      time: '14:00',
      currency: 'GBP',
      event: 'GDP Growth Rate',
      impact: 'Medium',
      forecast: '0.2%',
      previous: '0.1%',
      actual: null,
      timeToEvent: '7h 55m',
      autoDisable: false,
      description: 'Quarterly gross domestic product growth rate'
    },
    {
      id: 5,
      time: '15:30',
      currency: 'CAD',
      event: 'Employment Change',
      impact: 'Medium',
      forecast: '25K',
      previous: '18K',
      actual: null,
      timeToEvent: '9h 25m',
      autoDisable: false,
      description: 'Monthly change in the number of employed people'
    }
  ];

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'high': return 'text-destructive';
      case 'medium': return 'text-warning';
      case 'low': return 'text-success';
      default: return 'text-muted-foreground';
    }
  };

  const getImpactBg = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'high': return 'bg-destructive';
      case 'medium': return 'bg-warning';
      case 'low': return 'bg-success';
      default: return 'bg-muted';
    }
  };

  const getCurrencyFlag = (currency) => {
    const flags = {
      'USD': '🇺🇸',
      'EUR': '🇪🇺',
      'GBP': '🇬🇧',
      'JPY': '🇯🇵',
      'CAD': '🇨🇦',
      'AUD': '🇦🇺',
      'CHF': '🇨🇭',
      'NZD': '🇳🇿'
    };
    return flags?.[currency] || '🏳️';
  };

  const toggleAutoDisable = (eventId) => {
    // Event auto-disable setting updated
  };

  const upcomingHighImpact = economicEvents?.filter(event => event?.impact === 'High')?.length;
  const autoDisabledEvents = economicEvents?.filter(event => event?.autoDisable)?.length;

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Icon name="Calendar" size={24} className="text-primary" />
          <h2 className="text-xl font-semibold text-foreground">Economic Calendar</h2>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" iconName="Bell">
            Alerts
          </Button>
          <Button variant="outline" size="sm" iconName="Settings">
            Configure
          </Button>
        </div>
      </div>
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Select
          label="Date Range"
          options={dateOptions}
          value={selectedDate}
          onChange={setSelectedDate}
        />
        <Select
          label="Impact Filter"
          options={impactOptions}
          value={impactFilter}
          onChange={setImpactFilter}
        />
        <div className="flex items-end">
          <Checkbox
            label="Auto-disable trading during high impact events"
            checked={autoDisableEnabled}
            onChange={(e) => setAutoDisableEnabled(e?.target?.checked)}
            className="mb-2"
          />
        </div>
      </div>
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-destructive">{upcomingHighImpact}</div>
          <div className="text-sm text-muted-foreground">High Impact Today</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-warning">{economicEvents?.length}</div>
          <div className="text-sm text-muted-foreground">Total Events</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-primary">{autoDisabledEvents}</div>
          <div className="text-sm text-muted-foreground">Auto-Disabled</div>
        </div>
        <div className="bg-muted/20 rounded-lg p-4 text-center">
          <div className="text-2xl font-data font-bold text-success">2h 25m</div>
          <div className="text-sm text-muted-foreground">Next High Impact</div>
        </div>
      </div>
      {/* Events List */}
      <div className="space-y-4">
        {economicEvents?.map((event) => (
          <div key={event?.id} className={`p-4 rounded-lg border-l-4 ${
            event?.impact === 'High' ? 'border-destructive bg-destructive/5' :
            event?.impact === 'Medium'? 'border-warning bg-warning/5' : 'border-success bg-success/5'
          }`}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="text-lg font-data font-bold text-foreground">{event?.time}</div>
                  <div className="text-xs text-muted-foreground">{event?.timeToEvent}</div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getCurrencyFlag(event?.currency)}</span>
                  <div>
                    <h3 className="font-semibold text-foreground">{event?.event}</h3>
                    <p className="text-sm text-muted-foreground">{event?.description}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getImpactColor(event?.impact)} bg-opacity-20`}>
                  {event?.impact} Impact
                </span>
                {event?.autoDisable && (
                  <div className="flex items-center space-x-2">
                    <Icon name="ShieldAlert" size={16} className="text-warning" />
                    <span className="text-xs text-warning">Auto-Disable</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-muted/20 rounded p-3">
                <div className="text-xs text-muted-foreground mb-1">Forecast</div>
                <div className="font-data font-bold text-foreground">{event?.forecast}</div>
              </div>
              <div className="bg-muted/20 rounded p-3">
                <div className="text-xs text-muted-foreground mb-1">Previous</div>
                <div className="font-data font-bold text-foreground">{event?.previous}</div>
              </div>
              <div className="bg-muted/20 rounded p-3">
                <div className="text-xs text-muted-foreground mb-1">Actual</div>
                <div className="font-data font-bold text-muted-foreground">
                  {event?.actual || 'Pending'}
                </div>
              </div>
              <div className="flex items-center justify-center">
                <Button
                  variant={event?.autoDisable ? "destructive" : "outline"}
                  size="sm"
                  iconName={event?.autoDisable ? "ShieldOff" : "Shield"}
                  onClick={() => toggleAutoDisable(event?.id)}
                >
                  {event?.autoDisable ? 'Disable Trading' : 'Allow Trading'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Trading Impact Notice */}
      {autoDisableEnabled && (
        <div className="mt-6 p-4 bg-warning/10 border border-warning/20 rounded-lg">
          <div className="flex items-start space-x-3">
            <Icon name="AlertTriangle" size={20} className="text-warning mt-0.5" />
            <div>
              <h4 className="font-semibold text-foreground mb-2">Auto-Disable Trading Notice</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Trading will be automatically disabled 15 minutes before and after high-impact events to protect against volatility spikes and spread widening.
              </p>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2">
                  <Icon name="Clock" size={16} className="text-muted-foreground" />
                  <span className="text-muted-foreground">Buffer: 15 minutes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Shield" size={16} className="text-success" />
                  <span className="text-muted-foreground">Risk Protection: Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EconomicCalendarPanel;