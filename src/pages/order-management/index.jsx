import React, { useState, useEffect } from 'react';
import Header from '../../components/ui/Header';
import OrderEntryPanel from './components/OrderEntryPanel';
import ActiveOrdersPanel from './components/ActiveOrdersPanel';
import PositionsPanel from './components/PositionsPanel';
import ExecutionMetrics from './components/ExecutionMetrics';
import EmergencyControls from './components/EmergencyControls';

import Icon from '../../components/AppIcon';
import { orderAPI, systemAPI } from '../../utils/api';

const OrderManagement = () => {
  const [activeTab, setActiveTab] = useState('entry');
  const [isDryRun, setIsDryRun] = useState(false);
  const [orders, setOrders] = useState([]);
  const [positions, setPositions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [currentSpread, setCurrentSpread] = useState(null);
  const [executionMetrics, setExecutionMetrics] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load initial data from backend
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        
        // Load quotes
        const quoteData = await orderAPI.getQuotes('XAUUSD');
        setCurrentSpread({
          bid: quoteData.bid,
          ask: quoteData.ask,
          mid: (quoteData.bid + quoteData.ask) / 2,
          spread: quoteData.spread
        });

        // Load orders and positions
        const [ordersData, positionsData, metricsData, statusData] = await Promise.all([
          orderAPI.getOrders(),
          orderAPI.getPositions(),
          orderAPI.getExecutionMetrics(),
          orderAPI.getSystemStatus()
        ]);

        setOrders(ordersData);
        setPositions(positionsData);
        setExecutionMetrics(metricsData);
        setSystemStatus(statusData);
        
      } catch (error) {
        console.error('Failed to load initial data:', error);
        addNotification('Failed to load data from server', 'error');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();

    // Set up WebSocket for real-time market data
    const ws = new WebSocket(`${import.meta.env.VITE_WS_URL}/ws/market-data`);
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'market_data' && data.quotes.XAUUSD) {
          const quote = data.quotes.XAUUSD;
          setCurrentSpread({
            bid: quote.bid,
            ask: quote.ask,
            mid: (quote.bid + quote.ask) / 2,
            spread: quote.spread
          });
        }
      } catch (error) {
        console.error('WebSocket message parsing error:', error);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleOrderSubmit = async (orderData) => {
    if (isDryRun) {
      addNotification(`Dry Run: ${orderData?.side?.toUpperCase()} order for ${orderData?.quantity} lots ${orderData?.currencyPair} simulated`, 'info');
      return;
    }

    try {
      const tradeRequest = {
        symbol: orderData.currencyPair,
        side: orderData.side,
        volume: parseFloat(orderData.quantity),
        price: orderData.orderType === 'limit' ? parseFloat(orderData.price) : 0,
        sl: orderData.stopLoss ? parseFloat(orderData.stopLoss) : null,
        tp: orderData.takeProfit ? parseFloat(orderData.takeProfit) : null,
        comment: orderData.comment || ''
      };

      const response = await orderAPI.openTrade(tradeRequest);
      
      addNotification(`Order submitted: ${orderData?.side?.toUpperCase()} ${orderData?.quantity} lots ${orderData?.currencyPair}`, 'success');
      
      // Refresh orders and positions after successful order
      const [newOrders, newPositions] = await Promise.all([
        orderAPI.getOrders(),
        orderAPI.getPositions()
      ]);
      
      setOrders(newOrders);
      setPositions(newPositions);
      
    } catch (error) {
      console.error('Order submission failed:', error);
      addNotification(`Order failed: ${error.message}`, 'error');
    }
  };

  const handleModifyOrder = async (orderId, modifications) => {
    try {
      await orderAPI.modifyOrder(orderId, modifications);
      addNotification(`Order ${orderId} modified successfully`, 'success');
    } catch (error) {
      console.error('Order modification failed:', error);
      addNotification(`Order modification failed: ${error.message}`, 'error');
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await orderAPI.cancelOrder(orderId);
      setOrders(prev => prev.filter(order => order.ticket !== orderId));
      addNotification(`Order ${orderId} cancelled successfully`, 'success');
    } catch (error) {
      console.error('Order cancellation failed:', error);
      addNotification(`Order cancellation failed: ${error.message}`, 'error');
    }
  };

  const handleClosePosition = async (positionId, quantity) => {
    try {
      await orderAPI.closePosition(positionId, quantity);
      if (quantity) {
        // Partial close - reduce position size
        setPositions(prev => prev.map(pos => 
          pos.ticket === positionId 
            ? { ...pos, volume: pos.volume - quantity }
            : pos
        ).filter(pos => pos.volume > 0));
      } else {
        // Full close
        setPositions(prev => prev.filter(pos => pos.ticket !== positionId));
      }
      addNotification(`Position ${positionId} closed successfully`, 'success');
    } catch (error) {
      console.error('Position close failed:', error);
      addNotification(`Position close failed: ${error.message}`, 'error');
    }
  };

  const handleModifyPosition = (positionId) => {
    addNotification(`Position modification interface for ${positionId} opened`, 'info');
  };

  const handleEmergencyAction = async (actionId) => {
    try {
      switch (actionId) {
        case 'stop_all':
          // Emergency stop - close all positions and cancel all orders
          await orderAPI.emergencyStop();
          setOrders([]);
          setPositions([]);
          setSystemStatus(prev => ({ ...prev, emergencyMode: true, tradingActive: false }));
          addNotification('EMERGENCY: All trading stopped and positions closed', 'error');
          break;
          
        case 'close_all_positions':
          // Close all open positions at market price
          const positionCount = positions.length;
          await orderAPI.closeAllPositions();
          setPositions([]);
          addNotification(`${positionCount} positions closed at market prices`, 'warning');
          break;
          
        case 'cancel_all_orders':
          // Cancel all pending orders
          const orderCount = orders.length;
          await orderAPI.cancelAllOrders();
          setOrders([]);
          addNotification(`${orderCount} pending orders cancelled`, 'warning');
          break;
          
        case 'pause_trading':
          const newTradingState = !systemStatus?.tradingActive;
          await orderAPI.setTradingState(newTradingState);
          setSystemStatus(prev => ({ ...prev, tradingActive: newTradingState }));
          addNotification(`Trading ${newTradingState ? 'resumed' : 'paused'}`, 'info');
          break;
      }
    } catch (error) {
      console.error('Emergency action failed:', error);
      addNotification(`Emergency action failed: ${error.message}`, 'error');
    }
  };

  const addNotification = (message, type) => {
    const notification = {
      id: Date.now(),
      message,
      type,
      timestamp: new Date()
    };
    setNotifications(prev => [notification, ...prev?.slice(0, 4)]);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev?.filter(n => n?.id !== notification?.id));
    }, 5000);
  };

  const tabs = [
    { id: 'entry', label: 'Order Entry', icon: 'Plus' },
    { id: 'orders', label: 'Active Orders', icon: 'ShoppingCart', badge: orders?.length },
    { id: 'positions', label: 'Positions', icon: 'TrendingUp', badge: positions?.length },
    { id: 'metrics', label: 'Execution Metrics', icon: 'BarChart3' },
    { id: 'emergency', label: 'Emergency Controls', icon: 'AlertTriangle' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Order Management</h1>
            <p className="text-muted-foreground">
              Execute trades and monitor positions with institutional-grade precision
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Dry Run Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsDryRun(!isDryRun)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  isDryRun ? 'bg-primary' : 'bg-muted'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isDryRun ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="text-sm font-medium text-foreground">
                Dry Run Mode
              </span>
              {isDryRun && (
                <span className="text-xs px-2 py-1 bg-warning/20 text-warning rounded-full">
                  SIMULATION
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Notifications */}
        {notifications?.length > 0 && (
          <div className="fixed top-20 right-6 z-40 space-y-2 w-80">
            {notifications?.map((notification) => (
              <div
                key={notification?.id}
                className={`p-4 rounded-lg border backdrop-blur-sm animate-in slide-in-from-right duration-300 ${
                  notification?.type === 'success' ? 'bg-success/10 border-success/20 text-success' :
                  notification?.type === 'warning' ? 'bg-warning/10 border-warning/20 text-warning' :
                  notification?.type === 'error'? 'bg-destructive/10 border-destructive/20 text-destructive' : 'bg-primary/10 border-primary/20 text-primary'
                }`}
              >
                <div className="flex items-start space-x-2">
                  <Icon 
                    name={
                      notification?.type === 'success' ? 'CheckCircle' :
                      notification?.type === 'warning' ? 'AlertTriangle' :
                      notification?.type === 'error' ? 'XCircle' : 'Info'
                    } 
                    size={16} 
                    className="mt-0.5" 
                  />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{notification?.message}</div>
                    <div className="text-xs opacity-80 mt-1">
                      {notification?.timestamp?.toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mobile Tab Navigation */}
        <div className="lg:hidden mb-6">
          <div className="flex space-x-1 bg-muted/30 rounded-lg p-1 overflow-x-auto">
            {tabs?.map((tab) => (
              <button
                key={tab?.id}
                onClick={() => setActiveTab(tab?.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab?.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon name={tab?.icon} size={16} />
                <span>{tab?.label}</span>
                {tab?.badge !== undefined && (
                  <span className="bg-primary/20 text-primary px-1.5 py-0.5 rounded-full text-xs">
                    {tab?.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8">
          {/* Left Column - Order Entry */}
          <div className="lg:col-span-4">
            <OrderEntryPanel
              onOrderSubmit={handleOrderSubmit}
              currentSpread={currentSpread}
              executionMetrics={executionMetrics}
            />
          </div>

          {/* Middle Column - Orders and Positions */}
          <div className="lg:col-span-5 space-y-8">
            <ActiveOrdersPanel
              orders={orders}
              onModifyOrder={handleModifyOrder}
              onCancelOrder={handleCancelOrder}
            />
            <PositionsPanel
              positions={positions}
              onClosePosition={handleClosePosition}
              onModifyPosition={handleModifyPosition}
            />
          </div>

          {/* Right Column - Metrics and Emergency */}
          <div className="lg:col-span-3 space-y-8">
            <ExecutionMetrics metrics={executionMetrics} />
            <EmergencyControls
              onEmergencyAction={handleEmergencyAction}
              systemStatus={systemStatus}
            />
          </div>
        </div>

        {/* Mobile Content */}
        <div className="lg:hidden">
          {activeTab === 'entry' && (
            <OrderEntryPanel
              onOrderSubmit={handleOrderSubmit}
              currentSpread={currentSpread}
              executionMetrics={executionMetrics}
            />
          )}
          {activeTab === 'orders' && (
            <ActiveOrdersPanel
              orders={orders}
              onModifyOrder={handleModifyOrder}
              onCancelOrder={handleCancelOrder}
            />
          )}
          {activeTab === 'positions' && (
            <PositionsPanel
              positions={positions}
              onClosePosition={handleClosePosition}
              onModifyPosition={handleModifyPosition}
            />
          )}
          {activeTab === 'metrics' && (
            <ExecutionMetrics metrics={executionMetrics} />
          )}
          {activeTab === 'emergency' && (
            <EmergencyControls
              onEmergencyAction={handleEmergencyAction}
              systemStatus={systemStatus}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderManagement;
