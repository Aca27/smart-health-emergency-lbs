import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { ConnectionStatus, RealtimeStreamService } from '../services/realtimeStreamService';
import { Coordinates } from '../types/location';
import {
  flushOfflineDispatchQueue,
  getPendingOfflineQueue,
} from '../services/offlineFallbackService';

interface BackgroundTaskSyncOptions {
  connectionStatus: ConnectionStatus;
  onAmbulanceMoved: (ambulanceId: string, newCoords: Coordinates) => void;
  onBedUpdated: (hospitalId: string, newBeds: number) => void;
  onQueueFlushed?: (flushedCount: number) => void;
}

/**
 * Custom Hook: useBackgroundTaskSync (Bagian Dila - Milestone 3 / Sub-CPMK 9)
 * Mengelola siklus hidup background/foreground (AppState):
 * - Saat aplikasi masuk ke background/inactive: menjeda interval telemetri agar baterai & kuota hemat.
 * - Saat aplikasi kembali aktif (foreground): menyambungkan ulang stream & mem-flush antrean offline.
 */
export function useBackgroundTaskSync({
  connectionStatus,
  onAmbulanceMoved,
  onBedUpdated,
  onQueueFlushed,
}: BackgroundTaskSyncOptions) {
  const initialState: AppStateStatus = (AppState.currentState as AppStateStatus) ?? 'active';
  const appStateRef = useRef<AppStateStatus>(initialState);
  const [appState, setAppState] = useState<AppStateStatus>(initialState);
  const [lastBackgroundSyncAt, setLastBackgroundSyncAt] = useState<number | null>(null);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(
    getPendingOfflineQueue().length
  );

  // Sync queue counter whenever connection recovers
  useEffect(() => {
    if (connectionStatus === 'connected') {
      const pending = getPendingOfflineQueue();
      if (pending.length > 0) {
        flushOfflineDispatchQueue().then((res) => {
          setPendingQueueCount(0);
          setLastBackgroundSyncAt(Date.now());
          if (res.flushedCount > 0 && onQueueFlushed) {
            onQueueFlushed(res.flushedCount);
          }
        });
      } else {
        setPendingQueueCount(0);
      }
    } else {
      setPendingQueueCount(getPendingOfflineQueue().length);
    }
  }, [connectionStatus, onQueueFlushed]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState: AppStateStatus) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;
      setAppState(nextState);

      const realtimeService = RealtimeStreamService.getInstance();

      // Transitioning from background/inactive back to active foreground
      if (prevState.match(/inactive|background/) && nextState === 'active') {
        if (realtimeService.isStreamOnline()) {
          realtimeService.startRealtimeStream(onAmbulanceMoved, onBedUpdated);
          const flushed = await flushOfflineDispatchQueue();
          setPendingQueueCount(0);
          setLastBackgroundSyncAt(Date.now());
          if (flushed.flushedCount > 0 && onQueueFlushed) {
            onQueueFlushed(flushed.flushedCount);
          }
        }
      } else if (nextState.match(/inactive|background/)) {
        // Pause high-frequency simulation when app goes to background
        realtimeService.stopRealtimeStream();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [onAmbulanceMoved, onBedUpdated, onQueueFlushed]);

  const refreshQueueCount = () => {
    setPendingQueueCount(getPendingOfflineQueue().length);
  };

  return {
    appState,
    lastBackgroundSyncAt,
    pendingQueueCount,
    refreshQueueCount,
  };
}
