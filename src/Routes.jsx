import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";
import NotFound from "./pages/NotFound";
import SystemMonitoring from './pages/system-monitoring';
import AISignalsAnalysis from './pages/ai-signals-analysis';
import OrderManagement from './pages/order-management';
import PerformanceAnalytics from './pages/performance-analytics';
import RiskManagementCenter from './pages/risk-management-center';
import MarketAnalysisTools from './pages/market-analysis-tools';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your route here */}
        <Route path="/" element={<AISignalsAnalysis />} />
        <Route path="/system-monitoring" element={<SystemMonitoring />} />
        <Route path="/ai-signals-analysis" element={<AISignalsAnalysis />} />
        <Route path="/order-management" element={<OrderManagement />} />
        <Route path="/performance-analytics" element={<PerformanceAnalytics />} />
        <Route path="/risk-management-center" element={<RiskManagementCenter />} />
        <Route path="/market-analysis-tools" element={<MarketAnalysisTools />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
