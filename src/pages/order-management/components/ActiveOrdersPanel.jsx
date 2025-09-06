import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const ActiveOrdersPanel = ({ orders, onModifyOrder, onCancelOrder }) => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modifyForm, setModifyForm] = useState({
    price: '',
    quantity: '',
    stopLoss: '',
    takeProfit: ''
  });

  const getOrderTypeColor = (type) => {
    const colors = {
      'market': 'text-primary',
      'limit': 'text-success',
      'stop': 'text-warning',
      'stop_limit': 'text-accent',
      'trailing_stop': 'text-purple-400',
      'iceberg': 'text-cyan-400'
    };
    return colors?.[type] || 'text-muted-foreground';
  };

  const getOrderStatusColor = (status) => {
    const colors = {
      'pending': 'text-warning',
      'partial': 'text-accent',
      'filled': 'text-success',
      'cancelled': 'text-muted-foreground',
      'rejected': 'text-destructive'
    };
    return colors?.[status] || 'text-muted-foreground';
  };

  const handleModifyOrder = (orderId) => {
    const order = orders?.find(o => o?.id === orderId);
    if (order) {
      setSelectedOrder(order);
      setModifyForm({
        price: order?.price || '',
        quantity: order?.quantity || '',
        stopLoss: order?.stopLoss || '',
        takeProfit: order?.takeProfit || ''
      });
    }
  };

  const submitModification = () => {
    if (selectedOrder) {
      onModifyOrder(selectedOrder?.id, modifyForm);
      setSelectedOrder(null);
      setModifyForm({ price: '', quantity: '', stopLoss: '', takeProfit: '' });
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp)?.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Active Orders</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Total:</span>
            <span className="text-sm font-medium">{orders?.length}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            iconName="RefreshCw"
            iconPosition="left"
          >
            Refresh
          </Button>
        </div>
      </div>
      {orders?.length === 0 ? (
        <div className="text-center py-12">
          <Icon name="Inbox" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Active Orders</h3>
          <p className="text-muted-foreground">Submit an order to see it here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders?.map((order) => (
            <div key={order?.id} className="bg-muted/30 rounded-lg p-4 border border-border/50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    order?.side === 'buy' ? 'bg-success' : 'bg-destructive'
                  }`}></div>
                  <span className="font-medium text-foreground">
                    {order?.side?.toUpperCase()} {order?.currencyPair}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded-full bg-muted ${getOrderTypeColor(order?.type)}`}>
                    {order?.type?.replace('_', ' ')?.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${getOrderStatusColor(order?.status)}`}>
                    {order?.status?.toUpperCase()}
                  </span>
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleModifyOrder(order?.id)}
                      iconName="Edit2"
                      className="h-8 w-8"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onCancelOrder(order?.id)}
                      iconName="X"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Quantity</div>
                  <div className="font-data font-medium">{order?.quantity} lots</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Price</div>
                  <div className="font-data font-medium">
                    {order?.price ? `$${order?.price}` : 'Market'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Stop Loss</div>
                  <div className="font-data font-medium">
                    {order?.stopLoss ? `$${order?.stopLoss}` : '-'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Take Profit</div>
                  <div className="font-data font-medium">
                    {order?.takeProfit ? `$${order?.takeProfit}` : '-'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                  <span>Order ID: {order?.id}</span>
                  <span>Time: {formatTime(order?.timestamp)}</span>
                  {order?.filled && (
                    <span>Filled: {order?.filled}/{order?.quantity}</span>
                  )}
                </div>
                {order?.estimatedFill && (
                  <div className="text-xs text-muted-foreground">
                    Est. Fill: {order?.estimatedFill}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Modification Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg border border-border p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Modify Order</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedOrder(null)}
                iconName="X"
              />
            </div>

            <div className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-3">
                <div className="text-sm font-medium text-foreground mb-1">
                  {selectedOrder?.side?.toUpperCase()} {selectedOrder?.currencyPair}
                </div>
                <div className="text-xs text-muted-foreground">
                  Order ID: {selectedOrder?.id}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Price</label>
                  <input
                    type="number"
                    value={modifyForm?.price}
                    onChange={(e) => setModifyForm(prev => ({ ...prev, price: e?.target?.value }))}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground text-sm"
                    placeholder="2000.00"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Quantity</label>
                  <input
                    type="number"
                    value={modifyForm?.quantity}
                    onChange={(e) => setModifyForm(prev => ({ ...prev, quantity: e?.target?.value }))}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground text-sm"
                    placeholder="0.01"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Stop Loss</label>
                  <input
                    type="number"
                    value={modifyForm?.stopLoss}
                    onChange={(e) => setModifyForm(prev => ({ ...prev, stopLoss: e?.target?.value }))}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground text-sm"
                    placeholder="1980.00"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Take Profit</label>
                  <input
                    type="number"
                    value={modifyForm?.takeProfit}
                    onChange={(e) => setModifyForm(prev => ({ ...prev, takeProfit: e?.target?.value }))}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground text-sm"
                    placeholder="2050.00"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setSelectedOrder(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  fullWidth
                  onClick={submitModification}
                  iconName="Check"
                  iconPosition="left"
                >
                  Update Order
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActiveOrdersPanel;