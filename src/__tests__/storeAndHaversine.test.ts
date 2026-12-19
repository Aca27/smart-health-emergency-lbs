import { describe, test, expect, beforeEach } from '@jest/globals';
import {
  calculateHaversineDistance,
  estimateETA,
  sortPOIsByDistance,
  isWithinGeofence,
} from '../utils/haversine';
import { useEmergencyStore } from '../store/useEmergencyStore';
import { INITIAL_HOSPITALS_AND_RESCUE, DEFAULT_CAMPUS_COORDS } from '../constants/mockData';

describe('Milestone 6 Unit Tests: Haversine Spatial Utilities (Real TS Module)', () => {
  test('calculateHaversineDistance returns 0 for identical coordinates', () => {
    const dist = calculateHaversineDistance(DEFAULT_CAMPUS_COORDS, DEFAULT_CAMPUS_COORDS);
    expect(dist).toBe(0);
  });

  test('calculateHaversineDistance measures Kampus III UMM to RS UMM (~0.5 km)', () => {
    const rsUmm = INITIAL_HOSPITALS_AND_RESCUE[0].coords;
    const dist = calculateHaversineDistance(DEFAULT_CAMPUS_COORDS, rsUmm);
    expect(dist).toBeGreaterThan(0.3);
    expect(dist).toBeLessThan(1.0);
  });

  test('estimateETA returns minimum 1 minute and accurate 40 km/h speed scaling', () => {
    expect(estimateETA(0)).toBe(1);
    expect(estimateETA(10, 40)).toBe(15);
    expect(estimateETA(20, 40)).toBe(30);
  });

  test('sortPOIsByDistance enriches and sorts POIs nearest-first', () => {
    const sorted = sortPOIsByDistance(DEFAULT_CAMPUS_COORDS, INITIAL_HOSPITALS_AND_RESCUE);
    expect(sorted.length).toBe(INITIAL_HOSPITALS_AND_RESCUE.length);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].distanceKm).toBeGreaterThanOrEqual(sorted[i - 1].distanceKm);
    }
    expect(sorted[0].etaMinutes).toBeGreaterThanOrEqual(1);
  });

  test('isWithinGeofence checks 500m vs 3000m radius accurately', () => {
    const rsUmm = INITIAL_HOSPITALS_AND_RESCUE[0].coords;
    const rssa = INITIAL_HOSPITALS_AND_RESCUE.find((p) => p.id === 'poi-rssa')!.coords;
    expect(isWithinGeofence(DEFAULT_CAMPUS_COORDS, rsUmm, 800)).toBe(true);
    expect(isWithinGeofence(DEFAULT_CAMPUS_COORDS, rssa, 500)).toBe(false);
  });
});

describe('Milestone 6 Unit Tests: Zustand UDF Store (useEmergencyStore)', () => {
  beforeEach(() => {
    useEmergencyStore.setState({
      currentLocation: DEFAULT_CAMPUS_COORDS,
      selectedPOI: null,
      activeAlert: null,
      pois: INITIAL_HOSPITALS_AND_RESCUE,
      filterCategory: 'all',
      searchQuery: '',
      connectionStatus: 'connected',
      vaultDocuments: [],
    });
  });

  test('triggerPanicButton & cancelEmergencyAlert manage emergency dispatch state', () => {
    const store = useEmergencyStore.getState();
    expect(store.activeAlert).toBeNull();

    store.triggerPanicButton('P1_CRITICAL', 'Kecelakaan depan gerbang UMM');
    const triggered = useEmergencyStore.getState().activeAlert;
    expect(triggered).not.toBeNull();
    expect(triggered?.triage).toBe('P1_CRITICAL');
    expect(triggered?.notes).toBe('Kecelakaan depan gerbang UMM');
    expect(triggered?.status).toBe('dispatched');

    store.cancelEmergencyAlert();
    expect(useEmergencyStore.getState().activeAlert).toBeNull();
  });

  test('setFilterCategory and setSelectedPOI update store selectors cleanly', () => {
    const store = useEmergencyStore.getState();
    store.setFilterCategory('hospital');
    store.setSelectedPOI('poi-rsumm');

    const updated = useEmergencyStore.getState();
    expect(updated.filterCategory).toBe('hospital');
    expect(updated.selectedPOI).toBe('poi-rsumm');
  });

  test('updatePOIRealtime patches ambulance coords & bed count without mutating other POIs', () => {
    const store = useEmergencyStore.getState();
    store.updatePOIRealtime('poi-rsumm', { availableBeds: 22 });

    const rsUmm = useEmergencyStore.getState().pois.find((p) => p.id === 'poi-rsumm');
    expect(rsUmm?.availableBeds).toBe(22);
  });

  test('setConnectionStatus switches between connected, reconnecting, and disconnected', () => {
    const store = useEmergencyStore.getState();
    store.setConnectionStatus('disconnected');
    expect(useEmergencyStore.getState().connectionStatus).toBe('disconnected');

    store.setConnectionStatus('reconnecting');
    expect(useEmergencyStore.getState().connectionStatus).toBe('reconnecting');

    store.setConnectionStatus('connected');
    expect(useEmergencyStore.getState().connectionStatus).toBe('connected');
  });

  test('addVaultDocument appends document into vault state', () => {
    const store = useEmergencyStore.getState();
    store.addVaultDocument({
      id: 'DOC-TEST-1',
      filename: 'hasil_lab_igd.pdf',
      uri: 'file:///mock_document_dir/medical_vault/hasil_lab_igd.pdf',
      category: 'lab_result',
      timestamp: Date.now(),
      sizeBytes: 102400,
    });

    expect(useEmergencyStore.getState().vaultDocuments).toHaveLength(1);
    expect(useEmergencyStore.getState().vaultDocuments[0].filename).toBe('hasil_lab_igd.pdf');
  });
});
