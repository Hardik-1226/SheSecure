// Location service for GPS tracking
import * as Location from 'expo-location';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

let watchSubscription: Location.LocationSubscription | null = null;

export async function requestPermissions(): Promise<boolean> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Location permission error:', error);
    return false;
  }
}

export async function getCurrentLocation(): Promise<Coordinates | null> {
  try {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      console.warn('Location permission not granted');
      return null;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error('Failed to get location:', error);
    return null;
  }
}

export function watchLocation(
  callback: (coords: Coordinates) => void,
  errorCallback?: (error: Error) => void
): () => void {
  requestPermissions().then(async (hasPermission) => {
    if (!hasPermission) {
      errorCallback?.(new Error('Location permission not granted'));
      return;
    }

    try {
      watchSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (location) => {
          callback({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      );
    } catch (error) {
      errorCallback?.(error as Error);
    }
  });

  return () => {
    if (watchSubscription) {
      watchSubscription.remove();
      watchSubscription = null;
    }
  };
}

export function stopWatchingLocation(): void {
  if (watchSubscription) {
    watchSubscription.remove();
    watchSubscription = null;
  }
}

export default {
  requestPermissions,
  getCurrentLocation,
  watchLocation,
  stopWatchingLocation,
};

