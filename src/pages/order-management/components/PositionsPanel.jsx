import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const PositionsPanel = ({ positions, onClosePosition, onModifyPosition }) => {
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [partialCloseAmount, setPartialCloseAmount] = useState('');

  const calculateUnrealizedPL = (position) => {
    // Use backend-calculated P&L instead of mock multiplier
    return position?.unrealized_pnl || 0;
  };

  const formatPL = (pl) => {
    const isProfit = pl >= 0;
    return {
      value: Math.abs(pl)?.toFixed(2),
      isProfit,
      className: isProfit ? 'text-success' : 'text-destructive'
    };
  };

  const handlePartialClose = (positionId) => {
    const position = positions?.find(p => p?.id === positionId);
    if (position) {
      setSelectedPosition(position);
      setPartialCloseAmount('');
    }
  };

  const submitPartialClose = () => {
    if (selectedPosition && partialCloseAmount) {
      onClosePosition(selectedPosition?.id, parseFloat(partialCloseAmount));
      setSelectedPosition(null);
      setPartialCloseAmount('');
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp)?.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTotalUnrealizedPL = () => {
    return positions?.reduce((total, position) => total + calculateUnrealizedPL(position), 0);
  };

  const totalPL = getTotalUnrealizedPL();
  const totalPLFormatted = formatPL(totalPL);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Open Positions</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Total P&L:</span>
            <span className={`text-sm font-medium font-data ${totalPLFormatted?.className}`}>
              {totalPLFormatted?.isProfit ? '+' : '-'}${totalPLFormatted?.value}
            </span>
          </div>
          <Button
            variant="destructive"
            size="sm"
            iconName="Square"
            iconPosition="left"
            onClick={() => positions?.forEach(p => onClosePosition(p?.id, p?.quantity))}
          >
            Close All
          </Button>
        </div>
      </div>
      {positions?.length === 0 ? (
        <div className="text-center py-12">
          <Icon name="TrendingUp" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Open Positions</h3>
          <p className="text-muted-foreground">Your positions will appear here once orders are filled</p>
        </div>
      ) : (
        <div className="space-y-4">
          {positions?.map((position) => {
            const unrealizedPL = calculateUnrealizedPL(position);
            const plFormatted = formatPL(unrealizedPL);
            const plPercentage = ((unrealizedPL / (position?.openPrice * position?.quantity * 100)) * 100)?.toFixed(2);

            return (
              <div key={position?.id} className="bg-muted/30 rounded-lg p-4 border border-border/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      position?.side === 'buy' ? 'bg-success' : 'bg-destructive'
                    }`}></div>
                    <span className="font-medium text-foreground">
                      {position?.side?.toUpperCase()} {position?.currencyPair}
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                      {position?.quantity} lots
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className={`text-sm font-medium font-data ${plFormatted?.className}`}>
                        {plFormatted?.isProfit ? '+' : '-'}${plFormatted?.value}
                      </div>
                      <div className={`text-xs ${plFormatted?.className}`}>
                        ({plPercentage}%)
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handlePartialClose(position?.id)}
                        iconName="Scissors"
                        className="h-8 w-8"
                        title="Partial Close"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onModifyPosition(position?.id)}
                        iconName="Settings"
                        className="h-8 w-8"
                        title="Modify Position"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onClosePosition(position?.id, position?.quantity)}
                        iconName="X"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        title="Close Position"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Open Price</div>
                    <div className="font-data font-medium">${position?.openPrice}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Current Price</div>
                    <div className="font-data font-medium">${position?.currentPrice}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Stop Loss</div>
                    <div className="font-data font-medium">
                      {position?.stopLoss ? `$${position?.stopLoss}` : '-'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Take Profit</div>
                    <div className="font-data font-medium">
                      {position?.takeProfit ? `$${position?.takeProfit}` : '-'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Swap</div>
                    <div className="font-data font-medium text-muted-foreground">
                      ${position?.swap || '0.00'}
                    </div>
                  </div>
                </div>
                {/* Trailing Stop Indicator */}
                {position?.trailingStop && (
                  <div className="mt-3 p-2 bg-primary/10 border border-primary/20 rounded-md">
                    <div className="flex items-center space-x-2">
                      <Icon name="Target" size={14} className="text-primary" />
                      <span className="text-xs text-primary font-medium">
                        Trailing Stop Active: {position?.trailingStop?.distance} pips
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Current: ${position?.trailingStop?.currentLevel}
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <span>Position ID: {position?.id}</span>
                    <span>Opened: {formatTime(position?.openTime)}</span>
                    <span>Duration: {position?.duration}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {position?.breakeven && (
                      <span className="text-xs px-2 py-1 bg-success/20 text-success rounded-full">
                        Breakeven Lock
                      </span>
                    )}
                    {position?.partialCloses && position?.partialCloses?.length > 0 && (
                      <span className="text-xs px-2 py-1 bg-accent/20 text-accent rounded-full">
                        Partial Closes: {position?.partialCloses?.length}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {/* Partial Close Modal */}
      {selectedPosition && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg border border-border p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Partial Close</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedPosition(null)}
                iconName="X"
              />
            </div>

            <div className="space-y-4">
              <div className="bg-muted/30 rounded-lg p-3">
                <div className="text-sm font-medium text-foreground mb-1">
                  {selectedPosition?.side?.toUpperCase()} {selectedPosition?.currencyPair}
                </div>
                <div className="text-xs text-muted-foreground">
                  Current Size: {selectedPosition?.quantity} lots
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Close Amount (lots)
                </label>
                <input
                  type="number"
                  value={partialCloseAmount}
                  onChange={(e) => setPartialCloseAmount(e?.target?.value)}
                  className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground"
                  placeholder="0.01"
                  step="0.01"
                  min="0.01"
                  max={selectedPosition?.quantity}
                />
                <div className="text-xs text-muted-foreground mt-1">
                  Maximum: {selectedPosition?.quantity} lots
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => setSelectedPosition(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  fullWidth
                  onClick={submitPartialClose}
                  disabled={!partialCloseAmount || parseFloat(partialCloseAmount) <= 0}
                  iconName="Scissors"
                  iconPosition="left"
                >
                  Close Partial
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPartialCloseAmount((selectedPosition?.quantity * 0.25)?.toFixed(2))}
                >
                  25%
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPartialCloseAmount((selectedPosition?.quantity * 0.5)?.toFixed(2))}
                >
                  50%
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPartialCloseAmount((selectedPosition?.quantity * 0.75)?.toFixed(2))}
                >
                  75%
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PositionsPanel;
