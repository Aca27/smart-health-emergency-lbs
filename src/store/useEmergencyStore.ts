import { create } from 'zustand';
import { Coordinates, PointOfInterest, UserMedicalProfile } from '../types/location';
import { EmergencyAlert, EmergencyStoreState, TriageLevel } from '../types/emergency';
import { INITIAL_HOSPITALS_AND_RESCUE, DEFAULT_CAMPUS_COORDS, INITIAL_USER_PROFILE } from '../constants/mockData';
import {
  loadMedicalProfileEncrypted,
  saveMedicalProfileEncrypted,
} from '../services/secureStorageService';
import {
  listVaultDocuments,
  deleteVaultDocument,
  VaultDocument,
} from '../services/scopedStorageService';
import { loadOfflinePOISnapshot } from '../services/offlineFallbackService';
import { ConnectionStatus, RealtimeTelemetryEvent } from '../services/realtimeStreamService';

export const useEmergencyStore = create<EmergencyStoreState>((set) => ({
  currentLocation: DEFAULT_CAMPUS_COORDS,
  selectedPOI: null,
  activeAlert: null,
  pois: INITIAL_HOSPITALS_AND_RESCUE,
  filterCategory: 'all',
  searchQuery: '',
  isTrackingActive: true,
  userProfile: INITIAL_USER_PROFILE,
  isProfileModalOpen: false,
  isVaultModalOpen: false,
  vaultDocuments: [],
  mapDisplayMode: 'radar',
  isSecureStoreLoaded: false,
  connectionStatus: 'connected',
  lastRealtimeEvent: null,

  setCurrentLocation: (coords: Coordinates) => {
    set((state) => {
      if (
        state.currentLocation &&
        state.currentLocation.latitude === coords.latitude &&
        state.currentLocation.longitude === coords.longitude
      ) {
        return state;
      }
      return { currentLocation: coords };
    });
  },

  setSelectedPOI: (id: string | null) => {
    set({ selectedPOI: id });
  },

  triggerPanicButton: (triage: TriageLevel = 'P1_CRITICAL', notes: string = 'Darurat Medis Segera!') => {
    set((state) => {
      const newAlert: EmergencyAlert = {
        id: `ALERT-${Date.now()}`,
        timestamp: Date.now(),
        userNIM: state.userProfile.nim,
        userName: state.userProfile.fullName,
        triage,
        location: state.currentLocation || DEFAULT_CAMPUS_COORDS,
        notes,
        assignedAmbulanceId: 'poi-amb-01',
        assignedAmbulanceName: 'Unit Ambulans Siaga UMM Kampus III',
        status: 'dispatched',
      };
      return { activeAlert: newAlert };
    });
  },

  cancelEmergencyAlert: () => {
    set({ activeAlert: null });
  },

  setFilterCategory: (category: 'all' | 'hospital' | 'ambulance') => {
    set({ filterCategory: category });
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  setTrackingActive: (active: boolean) => {
    set({ isTrackingActive: active });
  },

  setProfileModalOpen: (open: boolean) => {
    set({ isProfileModalOpen: open });
  },

  setVaultModalOpen: (open: boolean) => {
    set({ isVaultModalOpen: open });
  },

  setMapDisplayMode: (mode: 'radar' | 'satellite') => {
    set({ mapDisplayMode: mode });
  },

  loadInitialOfflineData: async () => {
    try {
      const [encryptedProfile, documents, cachedSnapshot] = await Promise.all([
        loadMedicalProfileEncrypted(),
        listVaultDocuments(),
        loadOfflinePOISnapshot(),
      ]);
      set((state) => ({
        userProfile: encryptedProfile,
        vaultDocuments: documents,
        pois: cachedSnapshot && cachedSnapshot.pois.length > 0 ? cachedSnapshot.pois : state.pois,
        isSecureStoreLoaded: true,
      }));
    } catch {
      set({ isSecureStoreLoaded: true });
    }
  },

  updateUserProfile: async (profile: UserMedicalProfile) => {
    set({ userProfile: profile });
    await saveMedicalProfileEncrypted(profile);
  },

  addVaultDocument: (doc: VaultDocument) => {
    set((state) => ({
      vaultDocuments: [doc, ...state.vaultDocuments],
    }));
  },

  removeVaultDocument: async (docId: string) => {
    await deleteVaultDocument(docId);
    set((state) => ({
      vaultDocuments: state.vaultDocuments.filter((d) => d.id !== docId),
    }));
  },

  /**
   * Milestone 3 (Bagian Aca): Real-time telemetry patch for moving ambulances & dynamic IGD beds
   */
  updatePOIRealtime: (id: string, updates: Partial<PointOfInterest>) => {
    set((state) => ({
      pois: state.pois.map((poi) => (poi.id === id ? { ...poi, ...updates } : poi)),
    }));
  },

  setConnectionStatus: (status: ConnectionStatus) => {
    set({ connectionStatus: status });
  },

  setLastRealtimeEvent: (event: RealtimeTelemetryEvent | null) => {
    set({ lastRealtimeEvent: event });
  },
}));

// Precision Selectors
export const selectCurrentLocation = (state: EmergencyStoreState) => state.currentLocation;
export const selectSelectedPOI = (state: EmergencyStoreState) => state.selectedPOI;
export const selectActiveAlert = (state: EmergencyStoreState) => state.activeAlert;
export const selectPOIs = (state: EmergencyStoreState) => state.pois;
export const selectFilterCategory = (state: EmergencyStoreState) => state.filterCategory;
export const selectUserProfile = (state: EmergencyStoreState) => state.userProfile;
export const selectIsProfileModalOpen = (state: EmergencyStoreState) => state.isProfileModalOpen;
export const selectIsVaultModalOpen = (state: EmergencyStoreState) => state.isVaultModalOpen;
export const selectVaultDocuments = (state: EmergencyStoreState) => state.vaultDocuments;
export const selectConnectionStatus = (state: EmergencyStoreState) => state.connectionStatus;
export const selectLastRealtimeEvent = (state: EmergencyStoreState) => state.lastRealtimeEvent;
export const selectIsSecureStoreLoaded = (state: EmergencyStoreState) => state.isSecureStoreLoaded;
