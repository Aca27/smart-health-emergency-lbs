import { Coordinates } from './location';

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
  status: 'pending' | 'dispatched' | 'arrived' | 'resolved';
}

export interface EmergencyStoreState {
  currentLocation: Coordinates | null;
  selectedPOI: string | null;
  activeAlert: EmergencyAlert | null;
  pois: import('./location').PointOfInterest[];
  filterCategory: 'all' | 'hospital' | 'ambulance';
  isTrackingActive: boolean;
  
  // Actions adhering to Zustand UDF
  setCurrentLocation: (coords: Coordinates) => void;
  setSelectedPOI: (id: string | null) => void;
  triggerPanicButton: (triage: TriageLevel, notes?: string) => void;
  cancelEmergencyAlert: () => void;
  setFilterCategory: (category: 'all' | 'hospital' | 'ambulance') => void;
  setTrackingActive: (active: boolean) => void;
}
