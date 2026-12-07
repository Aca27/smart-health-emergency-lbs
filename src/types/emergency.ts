import { Coordinates, PointOfInterest, UserMedicalProfile } from './location';
import { VaultDocument } from '../services/scopedStorageService';
import { ConnectionStatus, RealtimeTelemetryEvent } from '../services/realtimeStreamService';

export type TriageLevel = 'P1_CRITICAL' | 'P2_URGENT' | 'P3_NON_URGENT';

export interface EmergencyAlert {
  id: string;
  timestamp: number;
  userNIM: string;
  userName: string;
  triage: TriageLevel;
  location: Coordinates;
  notes: string;
  assignedAmbulanceId?: string;
  assignedAmbulanceName?: string;
  status: 'pending' | 'dispatched' | 'arrived' | 'resolved';
}

export interface EmergencyStoreState {
  currentLocation: Coordinates | null;
  selectedPOI: string | null;
  activeAlert: EmergencyAlert | null;
  pois: PointOfInterest[];
  filterCategory: 'all' | 'hospital' | 'ambulance';
  searchQuery: string;
  isTrackingActive: boolean;
  userProfile: UserMedicalProfile;
  isProfileModalOpen: boolean;
  isVaultModalOpen: boolean;
  vaultDocuments: VaultDocument[];
  mapDisplayMode: 'radar' | 'satellite';
  isSecureStoreLoaded: boolean;
  connectionStatus: ConnectionStatus;
  lastRealtimeEvent: RealtimeTelemetryEvent | null;
  
  // Actions
  setCurrentLocation: (coords: Coordinates) => void;
  setSelectedPOI: (id: string | null) => void;
  triggerPanicButton: (triage: TriageLevel, notes?: string) => void;
  cancelEmergencyAlert: () => void;
  setFilterCategory: (category: 'all' | 'hospital' | 'ambulance') => void;
  setSearchQuery: (query: string) => void;
  setTrackingActive: (active: boolean) => void;
  setProfileModalOpen: (open: boolean) => void;
  setVaultModalOpen: (open: boolean) => void;
  setMapDisplayMode: (mode: 'radar' | 'satellite') => void;
  updateUserProfile: (profile: UserMedicalProfile) => Promise<void>;
  loadInitialOfflineData: () => Promise<void>;
  addVaultDocument: (doc: VaultDocument) => void;
  removeVaultDocument: (docId: string) => void;
  updatePOIRealtime: (id: string, updates: Partial<PointOfInterest>) => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
  setLastRealtimeEvent: (event: RealtimeTelemetryEvent | null) => void;
}
