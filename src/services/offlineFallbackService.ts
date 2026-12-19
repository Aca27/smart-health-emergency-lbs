import { Platform } from 'react-native';
import { Paths, File } from 'expo-file-system';
import { PointOfInterest } from '../types/location';
import { EmergencyAlert } from '../types/emergency';

const OFFLINE_CACHE_FILENAME = 'medrescue_offline_cache.json';
const PENDING_QUEUE_STORAGE_KEY = 'medrescue_pending_offline_queue_v1';

export interface OfflineSnapshot {
  cachedAt: number;
  pois: PointOfInterest[];
}

export interface PendingDispatchItem {
  id: string;
  createdAt: number;
  type: 'PANIC_ALERT' | 'DISPATCH_UNIT';
  payload: EmergencyAlert | { poiId: string; poiName: string; timestamp: number };
}

// In-memory fallback for environments where localStorage/documentDirectory is unavailable
let memorySnapshot: OfflineSnapshot | null = null;
let memoryQueue: PendingDispatchItem[] = [];

function getWebStorage(): Storage | null {
  const g = globalThis as { window?: { localStorage?: Storage } };
  return g?.window?.localStorage || null;
}

/**
 * Pure helper for queue deduplication & flush simulation (testable in Node.js)
 */
export function mergePendingDispatch(
  queue: PendingDispatchItem[],
  item: PendingDispatchItem
): PendingDispatchItem[] {
  if (queue.some((q) => q.id === item.id)) {
    return queue;
  }
  return [item, ...queue];
}

/**
 * Graceful Offline Fallbacks Service (Bagian Dila - Milestone 3 / Sub-CPMK 9)
 * - Menyimpan snapshot cache POI terakhir saat online untuk fallback ketika offline
 * - Mengelola antrean sinyal darurat (offline queue) agar sinkron otomatis saat koneksi pulih
 */
export const saveOfflinePOISnapshot = async (pois: PointOfInterest[]): Promise<boolean> => {
  const snapshot: OfflineSnapshot = {
    cachedAt: Date.now(),
    pois,
  };
  memorySnapshot = snapshot;

  try {
    if (Platform.OS === 'web') {
      getWebStorage()?.setItem('medrescue_poi_snapshot', JSON.stringify(snapshot));
      return true;
    }

    const cacheFile = new File(Paths.document, OFFLINE_CACHE_FILENAME);
    if (!cacheFile.exists) {
      cacheFile.create({ intermediates: true, overwrite: true });
    }
    cacheFile.write(JSON.stringify(snapshot));
    return true;
  } catch (err) {
    console.warn('[OfflineFallback] Gagal menyimpan snapshot lokal:', err);
    return false;
  }
};

export const loadOfflinePOISnapshot = async (): Promise<OfflineSnapshot | null> => {
  try {
    if (Platform.OS === 'web') {
      const raw = getWebStorage()?.getItem('medrescue_poi_snapshot');
      if (raw) return JSON.parse(raw) as OfflineSnapshot;
      return memorySnapshot;
    }

    const cacheFile = new File(Paths.document, OFFLINE_CACHE_FILENAME);
    if (cacheFile.exists) {
      const raw = await cacheFile.text();
      return JSON.parse(raw) as OfflineSnapshot;
    }
    return memorySnapshot;
  } catch (err) {
    console.warn('[OfflineFallback] Gagal membaca snapshot lokal:', err);
    return memorySnapshot;
  }
};

export const enqueueOfflineDispatch = async (
  item: PendingDispatchItem
): Promise<PendingDispatchItem[]> => {
  memoryQueue = mergePendingDispatch(memoryQueue, item);
  try {
    if (Platform.OS === 'web') {
      getWebStorage()?.setItem(PENDING_QUEUE_STORAGE_KEY, JSON.stringify(memoryQueue));
    }
  } catch {
    // Fallback remains in memoryQueue
  }
  return memoryQueue;
};

export const getPendingOfflineQueue = (): PendingDispatchItem[] => {
  return [...memoryQueue];
};

export const flushOfflineDispatchQueue = async (): Promise<{
  flushedCount: number;
  items: PendingDispatchItem[];
}> => {
  const flushedItems = [...memoryQueue];
  memoryQueue = [];
  try {
    if (Platform.OS === 'web') {
      getWebStorage()?.removeItem(PENDING_QUEUE_STORAGE_KEY);
    }
  } catch {
    // Ignore web storage cleanup errors
  }
  return {
    flushedCount: flushedItems.length,
    items: flushedItems,
  };
};
