export interface Coordinates {
  latitude: number;
  longitude: number;
  altitude?: number | null;
  accuracy?: number | null;
  speed?: number | null;
  heading?: number | null;
}

export interface LocationState {
  coords: Coordinates | null;
  timestamp: number | null;
  isLoading: boolean;
  error: string | null;
  isPermissionGranted: boolean;
  trackingMode: 'stationary' | 'walking' | 'emergency_transit';
}

export interface PointOfInterest {
  id: string;
  name: string;
  category: 'hospital' | 'clinic' | 'ambulance' | 'first_responder';
  coords: Coordinates;
  phone?: string;
  address?: string;
  distanceKm?: number;
  etaMinutes?: number;
  availableBeds?: number;
  totalBeds?: number;
  status: 'available' | 'busy' | 'en_route';
  tags?: string[];
  rating?: number;
}

export interface UserMedicalProfile {
  fullName: string;
  nim: string;
  bloodType: string;
  allergies: string;
  chronicConditions: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  insuranceNumber: string;
}
