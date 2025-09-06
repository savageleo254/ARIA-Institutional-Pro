import React from 'react';
import Header from '../../components/ui/Header';
import PerformanceOverview from './components/PerformanceOverview';
import EquityCurveChart from './components/EquityCurveChart';
import StrategyComparison from './components/StrategyComparison';
import RiskMetrics from './components/RiskMetrics';
import AttributionAnalysis from './components/AttributionAnalysis';
import MonthlyReturns from './components/MonthlyReturns';

const PerformanceAnalytics = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Page Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Performance Analytics</h1>
              <p className="text-muted-foreground mt-2">
                Comprehensive trading performance analysis and strategy effectiveness measurement
              </p>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span className="text-muted-foreground">Real-time data</span>
              <span className="text-muted-foreground">•</span>
              <span className="font-data text-foreground">Last updated: 14:05:02</span>
            </div>
          </div>

          {/* Performance Overview */}
          <PerformanceOverview />

          {/* Charts Section */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <EquityCurveChart />
            <MonthlyReturns />
          </div>

          {/* Strategy Analysis */}
          <StrategyComparison />

          {/* Risk and Attribution */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <RiskMetrics />
            <div className="xl:col-span-1">
              <AttributionAnalysis />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PerformanceAnalytics;