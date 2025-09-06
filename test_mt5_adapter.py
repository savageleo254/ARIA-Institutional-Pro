from backend.execution.mt5_adapter import MT5Adapter

adapter = MT5Adapter(dry_run=False)

if adapter.is_connected():
    print("MT5 adapter is connected")
else:
    print("MT5 adapter is not connected")
