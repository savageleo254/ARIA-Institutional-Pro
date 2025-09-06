import sqlite3
import os
import asyncio
from dataclasses import dataclass, asdict
import time
from typing import Optional, List


@dataclass
class TradeRecord:
    ticket: int
    symbol: str
    side: str
    volume: float
    price: float
    sl: Optional[float]
    tp: Optional[float]
    comment: Optional[str]
    status: str
    timestamp: float

    @classmethod
    def from_order_dict(cls, d: dict):
        return cls(
            ticket=int(d.get('ticket', int(time.time() * 1000))),
            symbol=d.get('symbol'),
            side=d.get('side'),
            volume=float(d.get('volume', 0)),
            price=float(d.get('price', 0)),
            sl=d.get('sl'),
            tp=d.get('tp'),
            comment=d.get('comment'),
            status=d.get('status', 'unknown'),
            timestamp=float(d.get('timestamp', time.time()))
        )

    def to_dict(self):
        return asdict(self)


class TradeStore:
    def __init__(self, db_path: str = './backend/data/aria_trades.db'):
        self.db_path = db_path
        self._loop = asyncio.get_event_loop()

    async def ensure_db(self):
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        await self._run_in_thread(self._init_db)

    def db_exists(self):
        return os.path.exists(self.db_path)

    async def insert_trade(self, record: TradeRecord):
        await self._run_in_thread(self._insert_trade_blocking, record)

    async def get_trades(self, limit: int = 100) -> List[TradeRecord]:
        rows = await self._run_in_thread(self._get_trades_blocking, limit)
        return [TradeRecord(**r) for r in rows]

    def _init_db(self):
        conn = sqlite3.connect(self.db_path)
        cur = conn.cursor()
        cur.execute('''CREATE TABLE IF NOT EXISTS trades (
            ticket INTEGER PRIMARY KEY,
            symbol TEXT,
            side TEXT,
            volume REAL,
            price REAL,
            sl REAL,
            tp REAL,
            comment TEXT,
            status TEXT,
            timestamp REAL
        )''')
        conn.commit()
        conn.close()

    def _insert_trade_blocking(self, record: TradeRecord):
        conn = sqlite3.connect(self.db_path)
        cur = conn.cursor()
        cur.execute('''INSERT OR REPLACE INTO trades (ticket,symbol,side,volume,price,sl,tp,comment,status,timestamp)
                       VALUES (?,?,?,?,?,?,?,?,?,?)''', (record.ticket, record.symbol, record.side, record.volume, record.price, record.sl, record.tp, record.comment, record.status, record.timestamp))
        conn.commit()
        conn.close()

    def _get_trades_blocking(self, limit: int):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()
        cur.execute('SELECT * FROM trades ORDER BY timestamp DESC LIMIT ?', (limit,))
        rows = cur.fetchall()
        result = []
        for r in rows:
            result.append({k: r[k] for k in r.keys()})
        conn.close()
        return result

    async def _run_in_thread(self, func, *args):
        loop = asyncio.get_running_loop()
        return await loop.run_in_executor(None, lambda: func(*args))
