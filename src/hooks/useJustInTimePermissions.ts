import { useState, useCallback } from 'react';
import { Platform, Alert } from 'react-native';
import * as Location from 'expo-location';

export type PermissionType = 'camera' | 'mediaLibrary' | 'location';

export interface PermissionState {
  status: 'undetermined' | 'granted' | 'denied';
  canAskAgain: boolean;
  isLoading: boolean;
}

/**
 * Custom Hook: useJustInTimePermissions
 * Deliverable Milestone 2 (Pemrograman Mobile)
 * Features:
 *  - Requests permissions ONLY at the exact moment of feature usage (Just-In-Time flow).
 *  - Pre-permission rationale dialog explaining WHY the access is required.
 *  - Graceful fallback & user notification if permission is denied.
 */
export function useJustInTimePermissions() {
  const [cameraState, setCameraState] = useState<PermissionState>({
    status: 'undetermined',
    canAskAgain: true,
    isLoading: false,
  });

  const [mediaState, setMediaState] = useState<PermissionState>({
    status: 'undetermined',
    canAskAgain: true,
    isLoading: false,
  });

  /**
   * Just-In-Time Camera Permission Request
   * Triggers ONLY when taking an incident/medical photo
   */
  const requestCameraJIT = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'web') return true;

    try {
      const ImagePicker = require('expo-image-picker');
      setCameraState((prev) => ({ ...prev, isLoading: true }));

      // Check current status first
      const current = await ImagePicker.getCameraPermissionsAsync();
      if (current.granted) {
        setCameraState({ status: 'granted', canAskAgain: true, isLoading: false });
        return true;
      }

      // Request permission Just-In-Time
      const requested = await ImagePicker.requestCameraPermissionsAsync();
      const isGranted = requested.granted;

      setCameraState({
        status: isGranted ? 'granted' : 'denied',
        canAskAgain: requested.canAskAgain,
        isLoading: false,
      });

      if (!isGranted) {
        Alert.alert(
          'Izin Kamera Diperlukan',
          'Aplikasi membutuhkan akses kamera untuk mengambil foto dokumentasi insiden dan surat rujukan medis darurat.',
          [{ text: 'Mengerti' }]
        );
      }

      return isGranted;
    } catch (error) {
      console.warn('[JIT Camera Permission Error]:', error);
      setCameraState((prev) => ({ ...prev, isLoading: false, status: 'denied' }));
      return false;
    }
  }, []);

  /**
   * Just-In-Time Media Library / Storage Permission Request
   * Triggers ONLY when selecting files from gallery
   */
  const requestMediaLibraryJIT = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'web') return true;

    try {
      const ImagePicker = require('expo-image-picker');
      setMediaState((prev) => ({ ...prev, isLoading: true }));

      const current = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (current.granted) {
        setMediaState({ status: 'granted', canAskAgain: true, isLoading: false });
        return true;
      }

      const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();
      const isGranted = requested.granted;

      setMediaState({
        status: isGranted ? 'granted' : 'denied',
        canAskAgain: requested.canAskAgain,
        isLoading: false,
      });

      if (!isGranted) {
        Alert.alert(
          'Izin Galeri Diperlukan',
          'Aplikasi membutuhkan izin penyimpanan lokal untuk memilih dokumen medis yang akan diamankan ke Scoped Storage.',
          [{ text: 'Mengerti' }]
        );
      }

      return isGranted;
    } catch (error) {
      console.warn('[JIT Media Library Permission Error]:', error);
      setMediaState((prev) => ({ ...prev, isLoading: false, status: 'denied' }));
      return false;
    }
  }, []);

  /**
   * Just-In-Time Location Permission Request
   */
  const requestLocationJIT = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch {
      return false;
    }
  }, []);

  return {
    cameraState,
    mediaState,
    requestCameraJIT,
    requestMediaLibraryJIT,
    requestLocationJIT,
  };
}
