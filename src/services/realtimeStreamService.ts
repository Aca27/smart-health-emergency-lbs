import { BehaviorSubject, Observable, interval, Subscription } from 'rxjs';
import { Coordinates } from '../types/location';

export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'reconnecting';

export interface RealtimeTelemetryEvent {
  type: 'AMBULANCE_LOCATION_UPDATE' | 'BED_AVAILABILITY_UPDATE' | 'DISPATCH_STATUS';
  timestamp: number;
  payload: {
    poiId: string;
    coords?: Coordinates;
    availableBeds?: number;
    speedKmH?: number;
    statusNote?: string;
  };
}

/**
 * Real-Time Data Pipeline & Live Telemetry Service (Bagian Aca - Milestone 3 / Sub-CPMK 9)
 * Implements:
 *  - Simulated WebSocket / Supabase Realtime Event Channel via RxJS BehaviorSubject
 *  - Live streaming of moving ambulance telemetry & hospital IGD bed availability
 *  - Connection state stream ready for Dila's Graceful Offline Fallback & NetworkStatusBar
 */
export class RealtimeStreamService {
  private static instance: RealtimeStreamService;
  private connectionStatusSubject = new BehaviorSubject<ConnectionStatus>('connected');
  private telemetrySubject = new BehaviorSubject<RealtimeTelemetryEvent | null>(null);
  private simulationSubscription: Subscription | null = null;
  private isOnline = true;
  private intervalMs = 3500;

  private constructor() {}

  public static getInstance(): RealtimeStreamService {
    if (!RealtimeStreamService.instance) {
      RealtimeStreamService.instance = new RealtimeStreamService();
    }
    return RealtimeStreamService.instance;
  }

  public getConnectionStatus$(): Observable<ConnectionStatus> {
    return this.connectionStatusSubject.asObservable();
  }

  public getTelemetryStream$(): Observable<RealtimeTelemetryEvent | null> {
    return this.telemetrySubject.asObservable();
  }

  public isStreamOnline(): boolean {
    return this.isOnline;
  }

  /**
   * Starts real-time telemetry simulation stream (WebSocket / Realtime Event channel)
   */
  public startRealtimeStream(
    onAmbulanceMoved: (ambulanceId: string, newCoords: Coordinates) => void,
    onBedUpdated: (hospitalId: string, newBeds: number) => void,
    customIntervalMs?: number
  ): void {
    this.stopRealtimeStream();
    if (customIntervalMs) {
      this.intervalMs = customIntervalMs;
    }

    let step = 0;
    this.simulationSubscription = interval(this.intervalMs).subscribe(() => {
      if (!this.isOnline) return;

      step++;
      const deltaLat = Math.sin(step * 0.4) * 0.0018;
      const deltaLon = Math.cos(step * 0.4) * 0.0018;

      const dynamicCoords: Coordinates = {
        latitude: -7.9208 + deltaLat,
        longitude: 112.5982 + deltaLon,
        speed: 38 + Math.floor(Math.sin(step) * 10),
        heading: (step * 35) % 360,
      };

      const event: RealtimeTelemetryEvent = {
        type: 'AMBULANCE_LOCATION_UPDATE',
        timestamp: Date.now(),
        payload: {
          poiId: 'poi-amb-01',
          coords: dynamicCoords,
          speedKmH: dynamicCoords.speed || 40,
          statusNote: 'Ambulans Siaga UMM bergerak dalam patroli gawat darurat',
        },
      };

      this.telemetrySubject.next(event);
      onAmbulanceMoved('poi-amb-01', dynamicCoords);

      // Periodically update hospital bed telemetry every 4th packet
      if (step % 4 === 0) {
        const dynamicBeds = 15 + (step % 5);
        this.telemetrySubject.next({
          type: 'BED_AVAILABILITY_UPDATE',
          timestamp: Date.now(),
          payload: {
            poiId: 'poi-rsumm',
            availableBeds: dynamicBeds,
            statusNote: 'Kamar IGD RS UMM diperbarui dari IoT Rumah Sakit',
          },
        });
        onBedUpdated('poi-rsumm', dynamicBeds);
      }
    });
  }

  /**
   * Hooks for Dila's Offline Fallback & Background Task module
   */
  public setNetworkStatus(online: boolean): void {
    this.isOnline = online;
    this.connectionStatusSubject.next(online ? 'connected' : 'disconnected');
  }

  public reconnect(): void {
    this.connectionStatusSubject.next('reconnecting');
    setTimeout(() => {
      this.isOnline = true;
      this.connectionStatusSubject.next('connected');
    }, 1200);
  }

  public stopRealtimeStream(): void {
    if (this.simulationSubscription) {
      this.simulationSubscription.unsubscribe();
      this.simulationSubscription = null;
    }
  }
}
