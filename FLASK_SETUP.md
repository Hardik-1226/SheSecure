# Flask API Setup Guide

## Common API Connection Issues

### 1. CORS (Cross-Origin Resource Sharing) Error

If you see CORS errors, add this to your Flask app:

```python
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Or configure specific origins:
# CORS(app, resources={r"/api/*": {"origins": "*"}})
```

Install flask-cors:
```bash
pip install flask-cors
```

### 2. Network Connection Issues

**For Android Emulator:**
- Use `http://10.0.2.2:5000` (already configured)
- This is the special IP that maps to host machine's localhost

**For iOS Simulator:**
- Use `http://localhost:5000` (already configured)

**For Physical Device:**
- Find your computer's IP address:
  - Windows: `ipconfig` (look for IPv4 Address)
  - Mac/Linux: `ifconfig` or `ip addr`
- Update `constants/api.ts`:
  ```typescript
  export const API_BASE_URL = 'http://YOUR_IP_ADDRESS:5000';
  ```
- Make sure your phone and computer are on the same WiFi network
- Make sure Flask is listening on `0.0.0.0` not `127.0.0.1`:
  ```python
  app.run(host='0.0.0.0', port=5000, debug=True)
  ```

### 3. Flask Server Not Running

Make sure Flask server is running:
```bash
python app.py
# or
flask run --host=0.0.0.0 --port=5000
```

### 4. Firewall Issues

- Windows: Allow Python through Windows Firewall
- Mac: Allow incoming connections in System Preferences > Security

### 5. Testing API Connection

Test with curl:
```bash
curl http://localhost:5000/api/v1/health
```

Expected response:
```json
{
  "service": "Distress Voice Detection API",
  "status": "ok",
  "timestamp": "2025-12-04T22:24:42.689855",
  "version": "1.0.0"
}
```

## Debugging Steps

1. Check console logs in React Native - it will show the API URL being used
2. Check Flask server logs for incoming requests
3. Verify Flask is listening on `0.0.0.0:5000` not just `127.0.0.1:5000`
4. Test with curl/Postman first to verify Flask is working
5. Check network connectivity between device and server

