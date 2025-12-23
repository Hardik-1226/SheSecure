# API Integration Guide

## Problem: Alerts Not Showing on App

Previously, the app was only showing "detection inactive" even when your API was returning alerts.

### Root Cause
The `deviceService` was generating mock random alerts instead of fetching real alerts from your API.

## Solution Implemented

### 1. Added `getAlerts()` Function
- New API endpoint: `/api/v1/alerts`
- Fetches recent alerts from your Flask backend
- Returns array of alert objects with type, level, timestamp, coordinates

**Location**: `services/apiService.ts`

```typescript
export async function getAlerts(limit: number = 50): Promise<AlertResponse[]>
```

### 2. Updated Device Service to Poll API
- Changed `deviceService.ts` to poll alerts from the API every 2 seconds
- No more random mock data generation
- Real alerts from your API now flow directly to the app
- Tracks last alert timestamp to avoid duplicate notifications

**Location**: `services/deviceService.ts`

### 3. Updated API Constants
- Added `ALERTS: '/api/v1/alerts'` endpoint constant

**Location**: `constants/api.ts`

## How It Works Now

```
Your Flask API (http://10.0.2.2:5000)
    ↓
app.getAlerts() [polls every 2 seconds]
    ↓
deviceService.pollAlerts()
    ↓
Notifies subscribers (useDevice hook)
    ↓
Device screen shows alerts in real-time ✅
```

## What Your API Should Return

### Endpoint: `/api/v1/alerts`

**Response Format** (JSON):
```json
[
  {
    "id": "alert_001",
    "type": "suspicious_gaze",
    "level": "high",
    "timestamp": 1733307600000,
    "coords": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "message": "Suspicious gaze detected"
  },
  {
    "id": "alert_002",
    "type": "distress_keyword",
    "level": "high",
    "timestamp": 1733307620000,
    "coords": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "message": "Distress keyword 'Help' detected"
  }
]
```

### Expected Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique alert identifier |
| `type` | string | Yes | Alert type (e.g., "suspicious_gaze", "distress_keyword", "abnormal_movement") |
| `level` | string | Yes | Risk level: "low", "medium", or "high" |
| `timestamp` | number | Yes | Unix timestamp (milliseconds) when alert occurred |
| `coords` | object | No | GPS coordinates `{latitude, longitude}` |
| `message` | string | No | Human-readable alert description |

### Optional Query Parameters

```
GET /api/v1/alerts?limit=50
```

- `limit`: Maximum number of recent alerts to return (default: 50)

## Detection Status

Your `/api/v1/detection/status` endpoint should return:

```json
{
  "status": "active",
  "is_active": true,
  "listening": true,
  "detection_count": 5,
  "last_detection": "2025-12-04T10:30:15Z",
  "timestamp": "2025-12-04T10:35:00Z"
}
```

## Testing

### 1. Start Your API
```bash
python app.py  # or your Flask server command
```

### 2. Run the App
```powershell
cd d:\NewAppSheSecure\SheSecureNew
npm run start
# Press 'a' for Android emulator
```

### 3. Manually Trigger Alerts
While the app is running, send a POST request to your API:

```bash
curl -X POST http://localhost:5000/api/v1/alerts \
  -H "Content-Type: application/json" \
  -d '{
    "type": "suspicious_gaze",
    "level": "high",
    "message": "Test alert from API"
  }'
```

### 4. Watch Device Screen
- Open the **Device** tab in the app
- You should see alerts appear in real-time with timestamps
- Detection status should show as "Active" if your endpoint returns `is_active: true`

## Polling Frequency

The app polls `/api/v1/alerts` every **2 seconds**. You can adjust this in:

**Location**: `services/deviceService.ts`, line ~62

```typescript
_pollInterval = setInterval(pollAlerts, 2000); // Change 2000 to different milliseconds
```

Examples:
- `1000` = Poll every 1 second (more responsive, higher API load)
- `2000` = Poll every 2 seconds (default, balanced)
- `5000` = Poll every 5 seconds (less responsive, lower API load)

## API Base URL Configuration

If your Flask server is running on a different IP/port, update:

**Location**: `constants/api.ts`

```typescript
export const API_BASE_URL = 'http://192.168.1.100:5000'; // Your server IP
```

For Android emulator: Use `http://10.0.2.2:5000` (this is the emulator's gateway to host machine)
For physical device: Use your machine's actual IP address (find with `ipconfig` on Windows)

## Debugging

### Check Console Logs
In the terminal running `npm run start`, you'll see:
- `Fetching alerts from: http://10.0.2.2:5000/api/v1/alerts`
- `Alerts received: [...]`
- Any errors from the API

### Common Issues

**Issue**: "Cannot connect to Flask API"
- **Solution**: Ensure Flask server is running on correct port/IP
- Check `API_BASE_URL` in `constants/api.ts`

**Issue**: Alerts still showing as "inactive"
- **Solution**: Verify your `/api/v1/detection/status` endpoint returns `"is_active": true`

**Issue**: Alerts not updating in real-time
- **Solution**: Check polling interval; decrease from 2000ms if needed
- Ensure your API returns alerts with recent `timestamp` values

## Next Steps

1. ✅ Ensure your Flask API returns alerts in the format shown above
2. ✅ Update `API_BASE_URL` if needed
3. ✅ Run the app and check Device screen for real-time alerts
4. ✅ Optional: Adjust polling frequency based on your needs
5. ✅ Once working, integrate GPS coordinates with SOS button

---

**Questions?** Check the main README.md for more info on the app architecture.
