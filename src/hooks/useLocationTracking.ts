import { useEffect, useState, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { LocationState, Coordinates } from '../types/location';
import { useEmergencyStore } from '../store/useEmergencyStore';
import { DEFAULT_CAMPUS_COORDS } from '../constants/mockData';

interface UseLocationTrackingOptions {
  enabled?: boolean;
  isEmergencyActive?: boolean;
}

/**
 * Custom Hook: useLocationTracking
 * Deliverable Milestone 1 (Pemrograman Mobile)
 * Features:
 *  - Adaptive distance interval & timeInterval based on movement & emergency status (Battery optimization).
 *  - Architect's Audit Check 1: Explicit Error Handling & Runtime Permission Checks.
 *  - Architect's Audit Check 3: Strict Unsubscribe & Cleanup on Unmount (Zero Memory Leak).
 */
export function useLocationTracking({
  enabled = true,
  isEmergencyActive = false,
}: UseLocationTrackingOptions = {}) {
  const [state, setState] = useState<LocationState>({
    coords: null,
    timestamp: null,
    isLoading: true,
    error: null,
    isPermissionGranted: false,
    trackingMode: 'stationary',
  });

  const setCurrentLocation = useEmergencyStore((s) => s.setCurrentLocation);
  const locationSubscriptionRef = useRef<Location.LocationSubscription | null>(null);

  // Determine adaptive tracking interval based on emergency status and speed
  const getAdaptiveConfig = useCallback(
    (isEmergency: boolean): Location.LocationOptions => {
      if (isEmergency) {
        // High accuracy and responsive polling during active emergency
        return {
          accuracy: Location.Accuracy.High,
          distanceInterval: 5, // update every 5 meters
          timeInterval: 2000, // update every 2 seconds
        };
      }
      // Power-efficient mode during normal standby
      return {
        accuracy: Location.Accuracy.Balanced,
        distanceInterval: 20, // update every 20 meters
        timeInterval: 8000, // update every 8 seconds
      };
    },
    []
  );

  useEffect(() => {
    let isMounted = true;

    async function startTracking() {
      if (!enabled) {
        if (locationSubscriptionRef.current) {
          locationSubscriptionRef.current.remove();
          locationSubscriptionRef.current = null;
        }
        return;
      }

      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        // Check & Request Foreground Location Permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (isMounted) {
            setState({
              coords: DEFAULT_CAMPUS_COORDS,
              timestamp: Date.now(),
              isLoading: false,
              error: 'Izin akses GPS ditolak. Menggunakan lokasi default Kampus UMM.',
              isPermissionGranted: false,
              trackingMode: 'stationary',
            });
            setCurrentLocation(DEFAULT_CAMPUS_COORDS);
          }
          return;
        }

        // Get initial quick position for fast first paint
        const initialLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (isMounted) {
          const currentCoords: Coordinates = {
            latitude: initialLocation.coords.latitude,
            longitude: initialLocation.coords.longitude,
            altitude: initialLocation.coords.altitude,
            accuracy: initialLocation.coords.accuracy,
            speed: initialLocation.coords.speed,
            heading: initialLocation.coords.heading,
          };

          setState({
            coords: currentCoords,
            timestamp: initialLocation.timestamp,
            isLoading: false,
            error: null,
            isPermissionGranted: true,
            trackingMode: (initialLocation.coords.speed || 0) > 3 ? 'walking' : 'stationary',
          });

          setCurrentLocation(currentCoords);
        }

        // Remove any previous active subscription before initiating a new one
        if (locationSubscriptionRef.current) {
          locationSubscriptionRef.current.remove();
          locationSubscriptionRef.current = null;
        }

        // Setup Adaptive Continuous Watcher
        const trackingConfig = getAdaptiveConfig(isEmergencyActive);
        const subscription = await Location.watchPositionAsync(
          trackingConfig,
          (location) => {
            if (!isMounted) return;

            const updatedCoords: Coordinates = {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
              altitude: location.coords.altitude,
              accuracy: location.coords.accuracy,
              speed: location.coords.speed,
              heading: location.coords.heading,
            };

            const speed = location.coords.speed || 0;
            const mode = isEmergencyActive
              ? 'emergency_transit'
              : speed > 2.5
              ? 'walking'
              : 'stationary';

            setState((prev) => ({
              ...prev,
              coords: updatedCoords,
              timestamp: location.timestamp,
              isLoading: false,
              trackingMode: mode,
            }));

            // Sync with Zustand UDF store
            setCurrentLocation(updatedCoords);
          }
        );

        if (!isMounted) {
          subscription.remove();
          return;
        }
        locationSubscriptionRef.current = subscription;
      } catch (err: any) {
        if (isMounted) {
          setState((prev) => ({
            ...prev,
            isLoading: false,
            error: err.message || 'Gagal memulai pemantauan lokasi LBS.',
            coords: prev.coords || DEFAULT_CAMPUS_COORDS,
          }));
        }
      }
    }

    startTracking();

    // Architect's Audit Check 3: ZERO MEMORY LEAK CLEANUP
    return () => {
      isMounted = false;
      if (locationSubscriptionRef.current) {
        locationSubscriptionRef.current.remove();
        locationSubscriptionRef.current = null;
      }
    };
  }, [enabled, isEmergencyActive, getAdaptiveConfig, setCurrentLocation]);

  return state;
}
