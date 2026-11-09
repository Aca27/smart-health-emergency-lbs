import { create } from 'zustand';
import { Coordinates } from '../types/location';
import { EmergencyAlert, EmergencyStoreState, TriageLevel } from '../types/emergency';
import { INITIAL_HOSPITALS_AND_RESCUE, DEFAULT_CAMPUS_COORDS } from '../constants/mockData';

export const useEmergencyStore = create<EmergencyStoreState>((set) => ({
  currentLocation: DEFAULT_CAMPUS_COORDS,
  selectedPOI: null,
  activeAlert: null,
  pois: INITIAL_HOSPITALS_AND_RESCUE,
  filterCategory: 'all',
  isTrackingActive: true,

  setCurrentLocation: (coords: Coordinates) => {
    set((state) => {
      // Prevent redundant re-renders if coordinates have not changed significantly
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
        userNIM: '202410370110111',
        userName: 'Nadila Aliza',
        triage,
        location: state.currentLocation || DEFAULT_CAMPUS_COORDS,
        notes,
        assignedAmbulanceId: 'poi-amb-01',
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

  setTrackingActive: (active: boolean) => {
    set({ isTrackingActive: active });
  },
}));

// Precision Selectors to strictly honor the 16-Millisecond Mandate (avoiding full-component re-renders)
export const selectCurrentLocation = (state: EmergencyStoreState) => state.currentLocation;
export const selectSelectedPOI = (state: EmergencyStoreState) => state.selectedPOI;
export const selectActiveAlert = (state: EmergencyStoreState) => state.activeAlert;
export const selectPOIs = (state: EmergencyStoreState) => state.pois;
export const selectFilterCategory = (state: EmergencyStoreState) => state.filterCategory;
export const selectIsTrackingActive = (state: EmergencyStoreState) => state.isTrackingActive;
