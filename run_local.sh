#!/usr/bin/env bash
# Usage: bash run_local.sh
# - ensures backend virtualenv (optional), installs requirements, and runs uvicorn
set -e
ROOT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
cd "$ROOT_DIR"

# Activate venv if present
if [ -f venv/bin/activate ]; then
  echo "Activating venv"
  source venv/bin/activate
fi

# Install requirements if missing
if [ ! -d venv ]; then
  echo "Creating venv..."
  python3 -m venv venv
  source venv/bin/activate
  pip install --upgrade pip
  pip install -r backend/requirements.txt
else
  source venv/bin/activate
fi

# Ensure DB folder exists
mkdir -p backend/data

# Run uvicorn
echo "Starting ARIA backend on 0.0.0.0:8000"
uvicorn backend.app:app --host 0.0.0.0 --port 8000 --reload
