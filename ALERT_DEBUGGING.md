# Alert Debugging Guide

## Issue: Alerts Not Showing on App

Your API is giving alerts, but they're not appearing on the Device screen.

## Debug Steps

### 1. Check the Console Logs

Run the app and watch the **PowerShell terminal** for these log patterns:

```
[API] Fetching alerts from: http://10.0.2.2:5000/api/v1/alerts?limit=10
[API] Alerts response: [{ "type": "suspicious_gaze", ... }]
[API] Returning 1 alerts
```

**What This Means:**
- ✅ API call is working
- ✅ Server returned alert data
- ✅ Alert is being processed

### 2. Check Device Connection

Look for these logs:

```
[DEVICE] Connecting to device...
[DEVICE] Device connected, subscribing to alerts
[POLL] Got alerts: 5 items
[POLL] Processing alerts, last timestamp: 1733307600000
```

**What To Check:**
- Is it showing "Got alerts: 0 items"? → Your `/api/v1/alerts` endpoint is not returning data
- Is it showing "Got alerts: 5 items"? → Alerts are being fetched ✅

### 3. Check If Alerts Are Being Received

Look for these logs:

```
[POLL] Notifying 1 subscribers of new alert: suspicious_gaze
[DEVICE] Received alert: suspicious_gaze level: high
[DEVICE] Adding alert to state, total alerts will be: 1
```

**What To Check:**
- If you see "Notifying 0 subscribers" → The app hasn't subscribed yet (wait a moment after pressing "Connect")
- If you see "Received alert:" → The alert made it through! But check step 4

### 4. Verify API Response Format

Your `/api/v1/alerts` endpoint **must** return JSON with these fields:

```json
[
  {
    "id": "unique_id",
    "type": "suspicious_gaze",
    "level": "high",
    "timestamp": 1733307600000,
    "coords": null
  }
]
```

**Important:**
- `timestamp` must be a **number** (Unix milliseconds), NOT a string
- `level` must be one of: `"low"`, `"medium"`, or `"high"`
- The response must be an **array** `[...]`, even if there's only 1 alert

### 5. Check If Timestamps Are Blocking Alerts

The app only shows **new** alerts (newer than the last one). Look for:

```
[POLL] Alert timestamp: 1733307600000 vs last: 1733307595000 is new: true
```

**If it says "is new: false":**
- Your alerts have old timestamps
- Solution: Make sure new alerts have `timestamp` > previous alert's `timestamp`

### 6. Verify Device Screen is Connected

On the app:
1. Open the **Device** tab
2. Press **"Connect Device"** button (should change to "Disconnect Device")
3. You should see a green indicator showing "Connected"

**If not connected:**
- Check health status by pressing "Check API Health" button
- Verify your API is running and accessible

## Common Issues & Fixes

### "Failed to get device contacts, using fallback mock data"

This is just the `getDeviceContacts()` call failing. **This is OK and expected** if you don't have that endpoint. It doesn't affect alerts.

Alerts use the `/api/v1/alerts` endpoint, which is separate.

### Alerts Show in Console But Not on Screen

Check:
1. Did you press "Connect Device" button? (Not just load the screen)
2. Look for "[DEVICE] Device connected, subscribing to alerts" in console
3. Are you on the Device tab when the alert arrives?

### Still Not Working?

Follow this checklist:

- [ ] Flask/backend API is running (`python app.py` or similar)
- [ ] API is accessible at `http://10.0.2.2:5000` (from Android emulator)
- [ ] `/api/v1/alerts` endpoint returns valid JSON array
- [ ] Each alert has `id`, `type`, `level`, `timestamp` (as number)
- [ ] Alerts have timestamps >= last alert timestamp
- [ ] App shows "Connected" on Device tab
- [ ] Console logs show "[API] Fetching alerts from..." (check PowerShell terminal)

### Test Endpoint from Command Line

```bash
# Windows PowerShell
Invoke-WebRequest -Uri http://localhost:5000/api/v1/alerts -Method Get | ConvertFrom-Json

# Or using curl
curl http://localhost:5000/api/v1/alerts
```

Expected response:
```json
[
  {
    "id": "alert_123",
    "type": "suspicious_gaze",
    "level": "high",
    "timestamp": 1733307600000
  }
]
```

## Manually Trigger an Alert (for Testing)

While the app is running and connected:

```bash
# PowerShell
$body = @{
    type = "test_alert"
    level = "high"
    timestamp = (Get-Date -AsUTC).Ticks / 10000
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:5000/api/v1/alerts `
  -Method Post `
  -Headers @{"Content-Type"="application/json"} `
  -Body $body
```

Then check the app Device tab - the alert should appear within 2 seconds.

## Enable Detailed Logging

If you still need more info, edit your API endpoint to log all requests:

### Flask Example
```python
@app.route('/api/v1/alerts')
def get_alerts():
    print(f"[LOG] GET /api/v1/alerts")
    alerts = get_recent_alerts()  # Your function
    print(f"[LOG] Returning {len(alerts)} alerts")
    for a in alerts:
        print(f"[LOG]   - {a.get('type')} at {a.get('timestamp')}")
    return jsonify(alerts)
```

## Next Steps

1. Add verbose logging to your Flask API
2. Test the `/api/v1/alerts` endpoint manually using curl or PowerShell
3. Verify response format matches the expected JSON structure
4. Check console logs while running the app
5. Ensure timestamps are Unix milliseconds (numbers, not strings)

---

**Still stuck?** Double-check:
- Terminal shows "[API] Fetching alerts from: http://10.0.2.2:5000/api/v1/alerts?limit=10"
- Your Flask server is listening on port 5000
- The endpoint returns valid JSON (can copy-paste response into a JSON validator)
