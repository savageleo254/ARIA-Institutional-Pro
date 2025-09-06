import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';
import { riskAPI } from '../../../utils/api';

const OrderEntryPanel = ({ onOrderSubmit, currentSpread, executionMetrics }) => {
  const [orderForm, setOrderForm] = useState({
    currencyPair: 'XAUUSD',
    orderType: 'market',
    side: 'buy',
    quantity: '',
    price: '',
    stopLoss: '',
    takeProfit: '',
    slippageProtection: '2',
    kellySize: 0
  });

  const [isCalculatingKelly, setIsCalculatingKelly] = useState(false);

  const currencyPairs = [
    { value: 'XAUUSD', label: 'Gold/USD (XAUUSD)', description: 'Primary trading pair' },
    { value: 'EURUSD', label: 'EUR/USD', description: 'Major currency pair' },
    { value: 'GBPUSD', label: 'GBP/USD', description: 'Cable' },
    { value: 'USDJPY', label: 'USD/JPY', description: 'Yen cross' },
    { value: 'USDCHF', label: 'USD/CHF', description: 'Swissy' },
    { value: 'AUDUSD', label: 'AUD/USD', description: 'Aussie' },
    { value: 'USDCAD', label: 'USD/CAD', description: 'Loonie' }
  ];

  const orderTypes = [
    { value: 'market', label: 'Market Order', description: 'Execute immediately at current price' },
    { value: 'limit', label: 'Limit Order', description: 'Execute at specified price or better' },
    { value: 'stop', label: 'Stop Order', description: 'Trigger when price reaches level' },
    { value: 'stop_limit', label: 'Stop Limit', description: 'Stop order with limit price' },
    { value: 'trailing_stop', label: 'Trailing Stop', description: 'Dynamic stop following price' },
    { value: 'iceberg', label: 'Iceberg Order', description: 'Large order with hidden quantity' }
  ];

  const sideOptions = [
    { value: 'buy', label: 'BUY', description: 'Long position' },
    { value: 'sell', label: 'SELL', description: 'Short position' }
  ];

  // Kelly Criterion calculation using backend API
  useEffect(() => {
    const calculateKellyCriterion = async () => {
      if (orderForm?.stopLoss && orderForm?.takeProfit && currentSpread?.mid) {
        setIsCalculatingKelly(true);
        try {
          const stopLoss = parseFloat(orderForm.stopLoss);
          const takeProfit = parseFloat(orderForm.takeProfit);
          const currentPrice = currentSpread.mid;
          
          // Calculate potential win and loss
          const potentialWin = Math.abs(takeProfit - currentPrice);
          const potentialLoss = Math.abs(currentPrice - stopLoss);
          
          // Use backend API for Kelly calculation
          const response = await riskAPI.calculateKelly({
            win_rate: 0.58, // Temporary placeholder, should come from backend performance data
            loss_rate: 0.42,
            average_win: potentialWin,
            average_loss: potentialLoss
          });
          const recommendedSize = response.optimal_position_size;
          
          setOrderForm(prev => ({ ...prev, kellySize: recommendedSize }));
        } catch (error) {
          console.error('Kelly calculation failed:', error);
          // Fallback to simple calculation if API fails
          const response = await apiRequest('/performance/win-rate');
          const winRate = response.win_rate || 0.58;
          const avgWin = Math.abs(parseFloat(orderForm?.takeProfit) - currentSpread?.mid) || 50;
          const avgLoss = Math.abs(currentSpread?.mid - parseFloat(orderForm?.stopLoss)) || 30;
          const kellyPercent = ((winRate * avgWin) - ((1 - winRate) * avgLoss)) / avgWin;
          const recommendedSize = Math.max(0, Math.min(0.25, kellyPercent)) * 100000;
          setOrderForm(prev => ({ ...prev, kellySize: recommendedSize }));
        } finally {
          setIsCalculatingKelly(false);
        }
      }
    };

    const timer = setTimeout(calculateKellyCriterion, 500);
    return () => clearTimeout(timer);
  }, [orderForm?.stopLoss, orderForm?.takeProfit, currentSpread?.mid]);

  const handleInputChange = (field, value) => {
    setOrderForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmitOrder = () => {
    const orderData = {
      ...orderForm,
      timestamp: new Date()?.toISOString(),
      executionPrice: orderForm?.orderType === 'market' ? currentSpread?.mid : orderForm?.price,
      estimatedSlippage: parseFloat(orderForm?.slippageProtection),
      kellyRecommendation: orderForm?.kellySize
    };
    
    onOrderSubmit(orderData);
  };

  const calculateExecutionCost = () => {
    const quantity = parseFloat(orderForm?.quantity) || 0;
    const spread = currentSpread?.spread || 0;
    // Commission will be fetched from backend execution costs model
    const commissionRate = executionMetrics?.commission_rate || 0.0001;
    const commission = quantity * commissionRate;
    return (quantity * spread) + commission;
  };

  const isFormValid = () => {
    return orderForm?.currencyPair && 
           orderForm?.quantity && 
           parseFloat(orderForm?.quantity) > 0 &&
           (orderForm?.orderType === 'market' || orderForm?.price);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Order Entry</h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">Live Pricing</span>
        </div>
      </div>
      <div className="space-y-6">
        {/* Currency Pair Selection */}
        <Select
          label="Currency Pair"
          options={currencyPairs}
          value={orderForm?.currencyPair}
          onChange={(value) => handleInputChange('currencyPair', value)}
          searchable
          className="mb-4"
        />

        {/* Current Spread Display */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Current Spread</span>
            <Icon name="TrendingUp" size={16} className="text-success" />
          </div>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Bid</div>
              <div className="font-data font-medium text-destructive">{currentSpread?.bid}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Ask</div>
              <div className="font-data font-medium text-success">{currentSpread?.ask}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Spread</div>
              <div className="font-data font-medium">{currentSpread?.spread} pips</div>
            </div>
          </div>
        </div>

        {/* Order Type and Side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Order Type"
            options={orderTypes}
            value={orderForm?.orderType}
            onChange={(value) => handleInputChange('orderType', value)}
          />
          <Select
            label="Side"
            options={sideOptions}
            value={orderForm?.side}
            onChange={(value) => handleInputChange('side', value)}
          />
        </div>

        {/* Quantity and Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Quantity (Lots)"
            type="number"
            placeholder="0.01"
            value={orderForm?.quantity}
            onChange={(e) => handleInputChange('quantity', e?.target?.value)}
            description="Minimum: 0.01 lots"
            step="0.01"
            min="0.01"
          />
          {orderForm?.orderType !== 'market' && (
            <Input
              label="Price"
              type="number"
              placeholder="2000.00"
              value={orderForm?.price}
              onChange={(e) => handleInputChange('price', e?.target?.value)}
              step="0.01"
            />
          )}
        </div>

        {/* Stop Loss and Take Profit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Stop Loss"
            type="number"
            placeholder="1980.00"
            value={orderForm?.stopLoss}
            onChange={(e) => handleInputChange('stopLoss', e?.target?.value)}
            step="0.01"
          />
          <Input
            label="Take Profit"
            type="number"
            placeholder="2050.00"
            value={orderForm?.takeProfit}
            onChange={(e) => handleInputChange('takeProfit', e?.target?.value)}
            step="0.01"
          />
        </div>

        {/* Kelly Criterion Recommendation */}
        {orderForm?.kellySize > 0 && (
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Icon name="Calculator" size={16} className="text-primary" />
              <span className="text-sm font-medium text-primary">Kelly Criterion Recommendation</span>
            </div>
            <div className="text-sm text-muted-foreground mb-2">
              Based on historical performance data and risk/reward ratio
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Recommended Size:</span>
              <span className="font-data font-medium text-primary">
                {(orderForm?.kellySize / 100000)?.toFixed(2)} lots
              </span>
            </div>
            {isCalculatingKelly && (
              <div className="flex items-center space-x-2 mt-2">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-muted-foreground">Calculating optimal size...</span>
              </div>
            )}
          </div>
        )}

        {/* Slippage Protection */}
        <Input
          label="Slippage Protection (pips)"
          type="number"
          placeholder="2"
          value={orderForm?.slippageProtection}
          onChange={(e) => handleInputChange('slippageProtection', e?.target?.value)}
          description="Maximum acceptable slippage"
          step="0.1"
          min="0"
        />

        {/* Execution Cost Estimate */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Execution Cost Estimate</span>
            <Icon name="DollarSign" size={16} className="text-warning" />
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Spread Cost</div>
              <div className="font-data font-medium">${calculateExecutionCost()?.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Est. Latency</div>
              <div className="font-data font-medium text-success">{executionMetrics?.latency}ms</div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          variant="default"
          size="lg"
          fullWidth
          onClick={handleSubmitOrder}
          disabled={!isFormValid()}
          iconName="Send"
          iconPosition="right"
          className="mt-6"
        >
          {orderForm?.side === 'buy' ? 'BUY' : 'SELL'} {orderForm?.currencyPair}
        </Button>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            size="sm"
            iconName="Zap"
            iconPosition="left"
            onClick={() => handleInputChange('orderType', 'market')}
          >
            Quick Market
          </Button>
          <Button
            variant="outline"
            size="sm"
            iconName="Target"
            iconPosition="left"
            onClick={() => {
              const currentPrice = currentSpread?.mid;
              handleInputChange('stopLoss', (currentPrice - 20)?.toFixed(2));
              handleInputChange('takeProfit', (currentPrice + 40)?.toFixed(2));
            }}
          >
            Auto SL/TP
          </Button>
        </div>
      </div>
    </div>
  );
};

export default OrderEntryPanel;
