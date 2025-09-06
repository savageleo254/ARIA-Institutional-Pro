import logging
import asyncio
import time
import random
from typing import Optional

logger = logging.getLogger("aria.mt5")

try:
    import MetaTrader5 as mt5
    MT5_AVAILABLE = True
except Exception:
    MT5_AVAILABLE = False


class MT5Adapter:
    def __init__(self, dry_run: bool = False):
        self.dry_run = dry_run or not MT5_AVAILABLE
        self._connected = False
        if not self.dry_run:
            self._connected = self._connect_live()

    def _connect_live(self) -> bool:
        try:
            ok = mt5.initialize()
            logger.info("MT5 initialized: %s", ok)
            return ok
        except Exception as e:
            logger.exception("MT5 initialize failed: %s", e)
            return False

    def is_connected(self) -> bool:
        return self._connected

    async def open_order(self, symbol: str, side: str, volume: float, price: float = 0.0, sl: Optional[float] = None, tp: Optional[float] = None, comment: Optional[str] = None) -> dict:
        """
        Open an order. Returns an order dict with standardized fields.
        In dry_run, fabricates an order with simulated ticket id and filled price.
        """
        if self.dry_run:
            await asyncio.sleep(0.1)  # simulate latency
            ticket = int(time.time() * 1000) + random.randint(0, 9999)
            filled_price = price if price > 0 else random.uniform(1800, 2100)
            order = {
                "ticket": ticket,
                "symbol": symbol,
                "side": side,
                "volume": volume,
                "price": filled_price,
                "sl": sl,
                "tp": tp,
                "comment": comment or "dry-run",
                "status": "filled",
                "timestamp": time.time()
            }
            logger.info("Dry-run order: %s", order)
            return order

        # Live mode (blocking calls) — wrap in thread if calling from async
        loop = asyncio.get_running_loop()
        return await loop.run_in_executor(None, self._open_order_blocking, symbol, side, volume, price, sl, tp, comment)

    def _open_order_blocking(self, symbol, side, volume, price, sl, tp, comment):
        # Fill in with MT5 order send logic — this is a template; you must adapt to your broker specs
        symbol_info = mt5.symbol_info(symbol)
        if symbol_info is None:
            raise RuntimeError(f"Symbol {symbol} not found in MT5")

        # prepare request (example)
        point = symbol_info.point
        price_to_send = mt5.symbol_info_tick(symbol).ask if side == 'buy' else mt5.symbol_info_tick(symbol).bid

        order_type = mt5.ORDER_TYPE_BUY if side == 'buy' else mt5.ORDER_TYPE_SELL

        request = {
            "action": mt5.TRADE_ACTION_DEAL,
            "symbol": symbol,
            "volume": float(volume),
            "type": order_type,
            "price": float(price_to_send),
            "sl": float(sl) if sl else 0.0,
            "tp": float(tp) if tp else 0.0,
            "deviation": 10,
            "magic": 123456,
            "comment": comment or "ARIA live",
        }

        result = mt5.order_send(request)
        logger.info("MT5 order_send result: %s", result)
        # convert result to a dict
        return {
            "ticket": getattr(result, 'order', None) or getattr(result, 'request', {}).get('order'),
            "symbol": symbol,
            "side": side,
            "volume": volume,
            "price": price_to_send,
            "sl": sl,
            "tp": tp,
            "comment": comment,
            "status": getattr(result, 'retcode', 'unknown'),
            "raw": str(result),
            "timestamp": time.time()
        }
