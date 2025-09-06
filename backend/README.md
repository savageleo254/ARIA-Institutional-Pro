# ARIA Backend (scaffold)

This scaffold provides a lean FastAPI backend for ARIA suitable for CPU-only laptops (e.g. T470).

Files created:
- backend/app.py  # main FastAPI app
- backend/execution/mt5_adapter.py  # MT5 adapter (live/dry-run)
- backend/memory/store.py  # SQLite trade memory engine
- backend/schemas.py  # Pydantic schemas
- backend/requirements.txt
- run_local.sh
- backend/.env.example

Quick start (from repo root):

1. Copy environment file:
   cp backend/.env.example backend/.env
   Edit values as needed (set ARIA_DRY_RUN=false only if you have MT5 configured)

2. Run backend (ensure python3.9+):
   bash run_local.sh

3. Open frontend (if your Vite app runs on 5173) and point VITE_API_URL to http://localhost:8000

Notes:
- MT5 live trading requires the MetaTrader5 Python package and an installed MT5 terminal running on the same machine.
- TradeStore uses sqlite for simplicity. For institution deployments switch to Postgres and async DB driver.
