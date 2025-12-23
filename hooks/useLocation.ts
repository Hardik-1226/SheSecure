// Hook for location tracking
import { useState, useEffect, useCallback } from 'react';
import * as locationService from '@/services/locationService';
import type { Coordinates } from '@/services/locationService';

export function useLocation() {
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const requestPermission = useCallback(async () => {
    const granted = await locationService.requestPermissions();
    setHasPermission(granted);
    return granted;
  }, []);

  const getLocation = useCallback(async () => {
    const location = await locationService.getCurrentLocation();
    setCurrentLocation(location);
    return location;
  }, []);

  const startTracking = useCallback(() => {
    if (!hasPermission) {
      requestPermission().then((granted) => {
        if (granted) {
          const unsubscribe = locationService.watchLocation(
            (coords) => {
              setCurrentLocation(coords);
              setIsTracking(true);
            },
            (err) => {
              setError(err);
              setIsTracking(false);
            }
          );
          return unsubscribe;
        }
      });
    } else {
      const unsubscribe = locationService.watchLocation(
        (coords) => {
          setCurrentLocation(coords);
          setIsTracking(true);
        },
        (err) => {
          setError(err);
          setIsTracking(false);
        }
      );
      return unsubscribe;
    }
  }, [hasPermission, requestPermission]);

  const stopTracking = useCallback(() => {
    locationService.stopWatchingLocation();
    setIsTracking(false);
  }, []);

  useEffect(() => {
    // Request permission on mount
    requestPermission();
  }, [requestPermission]);

  return {
    currentLocation,
    isTracking,
    hasPermission,
    error,
    requestPermission,
    getLocation,
    startTracking,
    stopTracking,
  };
}

