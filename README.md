# SheSecure – Women's Safety Mobile Application

A **React Native** mobile application designed to enhance women's safety through real-time alert monitoring, emergency SOS triggering, and visualization of unsafe hotspot zones. The app integrates with an IoT pendant device and backend services to provide comprehensive situational awareness and rapid emergency response.

## Overview

**SheSecure** adopts a modular, user-centered, and IoT-integrated methodology:

- **IoT Pendant Device**: Performs local sensing (camera, microphone, motion sensor) to detect suspicious gaze behavior, distress keywords ("Help", "Bachao"), and abnormal movements.
- **Mobile Application**: Listens for device alerts, combines them with real-time GPS location data, manages emergency contacts, and triggers SOS notifications.
- **Hotspot Mapping**: Visualizes unsafe areas for women based on historically reported incidents and risk scores.
- **Mock-Driven Development**: The app runs with mock data out of the box, enabling rapid UX validation before hardware and backend integration.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **Framework** | React Native (Expo SDK ~54) |
| **Language** | TypeScript |
| **Navigation** | React Navigation + Expo Router |
| **State Management** | React Context API |
| **UI Components** | React Native built-ins + custom themed components |
| **Styling** | React Native StyleSheet (pastel-themed design system) |
| **Storage** | AsyncStorage (persistent local data) |
| **Networking** | Axios + service abstraction layer |
| **Maps** | react-native-maps (optional; fallback list view included) |
| **Device Integration** | Abstracted DeviceService (BLE/Wi-Fi/WebSocket ready) |

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- Android Emulator or iOS Simulator (or Expo Go app)

### Installation & Run

```powershell
cd "d:\NewAppSheSecure\SheSecureNew"
npm install
npm run start
```

Press `a` for Android, `i` for iOS, or `w` for web.

## Project Structure

```
app/                    # Expo Router screens & navigation
  ├── _layout.tsx      # Root layout with AppProvider
  ├── sos.tsx          # Emergency SOS screen
  └── (tabs)/          # Tab navigator
      ├── index.tsx    # Home screen
      ├── explore.tsx  # Info screen
      ├── device.tsx   # Device alerts & status
      └── hotspots.tsx # Unsafe zone map

components/            # Reusable React Native components
  ├── ui/
  │   ├── sos-button.tsx
  │   ├── Button.tsx
  │   └── Card.tsx
  └── themed-*.tsx    # Theme-aware wrappers

context/               # Global state management
  └── AppContext.tsx  # Device, alerts, SOS workflow

services/              # API & device abstraction layers
  ├── apiService.ts   # Backend communication (with mock fallback)
  ├── deviceService.ts # Device/pendant communication
  └── alertService.ts # SOS & alert handling

hooks/                 # Custom React hooks
  ├── use-app.ts      # AppContext helper
  ├── useDevice.ts    # Device connection hook
  └── useVoiceDetection.ts # Keyword detection

constants/             # Config & theme
  ├── api.ts          # API endpoints
  └── theme.ts        # Colors & fonts
```

## Features

✅ **Core Screens**
- Home screen with device status
- Device management (alerts, detection, config)
- Hotspots visualization (map or list fallback)
- SOS emergency screen with large red button
- Info/explore screen

✅ **Global State**
- App context manages device connectivity, alerts, emergency contacts
- Mock device emits random alerts for testing
- Alert history tracking

✅ **Service Abstraction**
- `deviceService.ts`: Mock device (ready for BLE/Wi-Fi/WebSocket)
- `alertService.ts`: SOS payload transmission
- `apiService.ts`: Backend with offline fallback

✅ **UI & Design**
- SOS button (large, red, accessible)
- Themed components (light/dark mode)
- Responsive layouts
- Pastel color scheme

## Running the App

### Development Server
```powershell
npm run start
```

### Android Emulator
```powershell
npm run android
```

### iOS Simulator (macOS)
```powershell
npm run ios
```

### Web Browser
```powershell
npm run web
```

## Using the SOS Feature

1. Navigate to the **SOS** screen
2. Press the large red **SOS** button
3. Emergency notification sent to contacts (currently: `+911234567890`)
4. Confirmation alert appears

## Device Alerts & Hotspots

### Mock Device Behavior
- Emits random alerts every ~15 seconds
- Alert types: `suspicious_gaze`, `distress_keyword`
- Risk levels: `low`, `medium`, `high`

### Viewing Data
- **Device** tab: Live alerts and detection status
- **Hotspots** tab: Map view of unsafe zones (or fallback list)

### Future Integration
Replace `services/deviceService.ts` with real BLE/Wi-Fi/WebSocket communication.

## Backend API

### Current State
The app uses **mock fallbacks** for all API calls. When your Flask/Django backend is ready:

1. Update `API_BASE_URL` in `constants/api.ts`
2. Implement real endpoints in `services/apiService.ts`
3. Replace mock device service with real hardware integration

### Available Endpoints (Mocked)
- `/api/v1/health` → Server health
- `/api/v1/detection/status` → Device status
- `/api/v1/config` → System config
- `/api/v1/hotspots` → Unsafe zones
- More in `services/apiService.ts`

## Customization

### Change Theme Colors
Edit `constants/theme.ts`:
```typescript
export const Colors = {
  light: {
    background: '#FFF5F7',
    tint: '#FF6B9D',
  },
};
```

### Add Emergency Contacts
Edit `context/AppContext.tsx`:
```typescript
const [contacts] = useState<string[]>(['+911234567890', '+919876543210']);
```

### Customize SOS Button
Edit `components/ui/sos-button.tsx` styles.

## Code Quality

```powershell
npm run lint          # Check code
npm run lint -- --fix # Auto-fix issues
```

## Troubleshooting

**App won't start?**
- Clear cache: `rm -r node_modules && npm install`
- Check port 8081 is free
- Restart Expo dev server

**"Cannot find module" errors?**
- Verify TypeScript imports use `@/` path aliases
- Run `npm install`

**Emulator not responding?**
- Restart emulator from Android Studio / Xcode
- Press `r` in Expo CLI to reload

**Maps not showing?**
- Install: `npm install react-native-maps`
- Or use built-in fallback list view

## Next Steps

### Short Term
- [ ] User authentication (login/registration)
- [ ] Device pairing/setup
- [ ] GPS location tracking for SOS
- [ ] Persistent emergency contacts
- [ ] Local alert notifications

### Medium Term
- [ ] Real BLE device integration
- [ ] Backend API connection
- [ ] Real hotspot data
- [ ] Incident reporting UI
- [ ] Push notifications

### Long Term
- [ ] Police API integration
- [ ] Geofencing & advanced alerts
- [ ] Community safety features
- [ ] Multi-language support
- [ ] Offline-first sync

## Resources

- [Expo Docs](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [Expo Router Docs](https://docs.expo.dev/router/)

## License

Proprietary – SheSecure Initiative

---

**Stay safe. 🛡️**
