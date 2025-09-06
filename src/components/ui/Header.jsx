import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const Header = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigationGroups = [
    {
      label: 'Analysis',
      items: [
        {
          name: 'AI Signals Analysis',
          path: '/ai-signals-analysis',
          icon: 'Brain',
          tooltip: 'Deep-dive AI model predictions and reasoning'
        },
        {
          name: 'Market Analysis Tools',
          path: '/market-analysis-tools',
          icon: 'TrendingUp',
          tooltip: 'Technical analysis and market condition assessment'
        }
      ]
    },
    {
      label: 'Trading',
      items: [
        {
          name: 'Order Management',
          path: '/order-management',
          icon: 'ShoppingCart',
          tooltip: 'Trade execution and position monitoring'
        },
        {
          name: 'Risk Management Center',
          path: '/risk-management-center',
          icon: 'Shield',
          tooltip: 'Capital protection and exposure controls'
        }
      ]
    },
    {
      label: 'Operations',
      items: [
        {
          name: 'Performance Analytics',
          path: '/performance-analytics',
          icon: 'BarChart3',
          tooltip: 'Strategy effectiveness and return analysis'
        },
        {
          name: 'System Monitoring',
          path: '/system-monitoring',
          icon: 'Activity',
          tooltip: 'Platform health and operational oversight'
        }
      ]
    }
  ];

  const isActiveRoute = (path) => {
    return location?.pathname === path;
  };

  const getActiveGroup = () => {
    for (const group of navigationGroups) {
      for (const item of group?.items) {
        if (isActiveRoute(item?.path)) {
          return group?.label;
        }
      }
    }
    return null;
  };

  const handleNavigation = (path) => {
    window.location.href = path;
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Emergency Risk Controls Bar */}
      <div className="emergency-controls h-16 flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="destructive"
            size="sm"
            iconName="Square"
            iconPosition="left"
            className="font-medium"
          >
            STOP ALL
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconName="Pause"
            iconPosition="left"
            className="border-warning text-warning hover:bg-warning hover:text-warning-foreground"
          >
            PAUSE TRADING
          </Button>
        </div>
        <div className="flex items-center space-x-3 text-sm font-data">
          <span className="text-muted-foreground">Emergency Controls Active</span>
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
        </div>
      </div>
      {/* Main Header */}
      <header className="bg-background border-b border-border h-20 flex items-center justify-between px-6 relative z-50">
        {/* Logo Section */}
        <div className="flex items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Icon name="Zap" size={24} color="white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-foreground">InstitutionalAI</h1>
              <p className="text-xs text-muted-foreground font-medium">Trader</p>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-8">
          {navigationGroups?.map((group) => (
            <div key={group?.label} className="relative group">
              <button
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  getActiveGroup() === group?.label
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <span>{group?.label}</span>
                <Icon name="ChevronDown" size={16} />
              </button>
              
              {/* Dropdown Menu */}
              <div className="absolute top-full left-0 mt-2 w-64 bg-popover border border-border rounded-lg shadow-elevation-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2">
                  {group?.items?.map((item) => (
                    <button
                      key={item?.path}
                      onClick={() => handleNavigation(item?.path)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm transition-all duration-150 ${
                        isActiveRoute(item?.path)
                          ? 'bg-primary text-primary-foreground'
                          : 'text-popover-foreground hover:bg-muted/50'
                      }`}
                      title={item?.tooltip}
                    >
                      <Icon name={item?.icon} size={18} />
                      <span className="font-medium">{item?.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </nav>

        {/* Mobile Menu Button */}
        <div className="lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            iconName={isMenuOpen ? "X" : "Menu"}
          />
        </div>

        {/* Real-Time Status Indicator */}
        <div className="status-indicator hidden lg:flex items-center space-x-3 px-4 py-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-xs font-medium text-muted-foreground">Live</span>
          </div>
          <div className="w-px h-4 bg-border"></div>
          <div className="flex items-center space-x-2">
            <Icon name="Wifi" size={14} color="var(--color-success)" />
            <span className="text-xs font-data text-muted-foreground">99.9%</span>
          </div>
        </div>
      </header>
      {/* Mobile Navigation Overlay */}
      {isMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Icon name="Zap" size={20} color="white" strokeWidth={2.5} />
                </div>
                <span className="text-lg font-semibold">InstitutionalAI Trader</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(false)}
                iconName="X"
              />
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {navigationGroups?.map((group) => (
                <div key={group?.label} className="mb-8">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                    {group?.label}
                  </h3>
                  <div className="space-y-2">
                    {group?.items?.map((item) => (
                      <button
                        key={item?.path}
                        onClick={() => handleNavigation(item?.path)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all duration-200 ${
                          isActiveRoute(item?.path)
                            ? 'bg-primary text-primary-foreground'
                            : 'text-foreground hover:bg-muted/50'
                        }`}
                      >
                        <Icon name={item?.icon} size={20} />
                        <div>
                          <div className="font-medium">{item?.name}</div>
                          <div className="text-xs text-muted-foreground mt-1">{item?.tooltip}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile Status */}
            <div className="p-6 border-t border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">System Online</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Wifi" size={16} color="var(--color-success)" />
                  <span className="text-sm font-data">99.9%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Active Position Summary */}
      <div className="position-summary h-12 flex items-center justify-between px-6">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-muted-foreground">Open Positions:</span>
            <span className="text-sm font-data font-medium">12</span>
          </div>
          <div className="w-px h-4 bg-border"></div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-muted-foreground">Unrealized P&L:</span>
            <span className="text-sm font-data font-medium text-profit">+$24,567.89</span>
          </div>
          <div className="w-px h-4 bg-border"></div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-muted-foreground">Total Exposure:</span>
            <span className="text-sm font-data font-medium">$2.4M</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            iconName="ExternalLink"
            iconPosition="right"
            onClick={() => handleNavigation('/order-management')}
            className="text-xs"
          >
            View Details
          </Button>
        </div>
      </div>
    </>
  );
};

export default Header;