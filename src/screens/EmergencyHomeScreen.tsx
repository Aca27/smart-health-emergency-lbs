import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar, Alert } from 'react-native';
import {
  useEmergencyStore,
  selectCurrentLocation,
  selectSelectedPOI,
  selectActiveAlert,
  selectPOIs,
  selectFilterCategory,
  selectUserProfile,
  selectIsProfileModalOpen,
  selectIsVaultModalOpen,
  selectVaultDocuments,
} from '../store/useEmergencyStore';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { sortPOIsByDistance } from '../utils/haversine';
import { HeaderBar } from '../components/HeaderBar';
import { TopSearchBar } from '../components/TopSearchBar';
import { QuickStatsStrip } from '../components/QuickStatsStrip';
import { StatusBanner } from '../components/StatusBanner';
import { EmergencyMap } from '../components/EmergencyMap';
import { HospitalListCard } from '../components/HospitalListCard';
import { PanicButtonModal } from '../components/PanicButtonModal';
import { MedicalProfileModal } from '../components/MedicalProfileModal';
import { IncidentVaultModal } from '../components/IncidentVaultModal';
import { PointOfInterest } from '../types/location';
import { TriageLevel } from '../types/emergency';

export const EmergencyHomeScreen: React.FC = () => {
  // Precision Selectors
  const currentLocation = useEmergencyStore(selectCurrentLocation);
  const selectedPoiId = useEmergencyStore(selectSelectedPOI);
  const activeAlert = useEmergencyStore(selectActiveAlert);
  const pois = useEmergencyStore(selectPOIs);
  const filterCategory = useEmergencyStore(selectFilterCategory);
  const userProfile = useEmergencyStore(selectUserProfile);
  const isProfileModalOpen = useEmergencyStore(selectIsProfileModalOpen);
  const isVaultModalOpen = useEmergencyStore(selectIsVaultModalOpen);
  const vaultDocuments = useEmergencyStore(selectVaultDocuments);

  const setSelectedPOI = useEmergencyStore((s) => s.setSelectedPOI);
  const setFilterCategory = useEmergencyStore((s) => s.setFilterCategory);
  const triggerPanicButton = useEmergencyStore((s) => s.triggerPanicButton);
  const cancelEmergencyAlert = useEmergencyStore((s) => s.cancelEmergencyAlert);
  const setProfileModalOpen = useEmergencyStore((s) => s.setProfileModalOpen);
  const setVaultModalOpen = useEmergencyStore((s) => s.setVaultModalOpen);
  const updateUserProfile = useEmergencyStore((s) => s.updateUserProfile);
  const addVaultDocument = useEmergencyStore((s) => s.addVaultDocument);
  const removeVaultDocument = useEmergencyStore((s) => s.removeVaultDocument);
  const loadInitialOfflineData = useEmergencyStore((s) => s.loadInitialOfflineData);

  // Local Search Query State (Milestone 2 standard filter)
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Initial Offline Hydration (SecureStore & Scoped Storage)
  useEffect(() => {
    loadInitialOfflineData();
  }, [loadInitialOfflineData]);

  // Custom Hook: Adaptive LBS
  const { isLoading, error, isPermissionGranted, trackingMode } = useLocationTracking({
    enabled: true,
    isEmergencyActive: !!activeAlert,
  });

  // Haversine Spatial Processing memoized on filtered POIs
  const sortedPois = useMemo(() => {
    const cleanQuery = searchQuery.trim().toLowerCase();
    let filtered = pois;

    if (filterCategory === 'hospital') {
      filtered = filtered.filter((p) => p.category === 'hospital');
    } else if (filterCategory === 'ambulance') {
      filtered = filtered.filter(
        (p) => p.category === 'ambulance' || p.category === 'first_responder'
      );
    }

    if (cleanQuery.length > 0) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(cleanQuery) ||
          (item.address && item.address.toLowerCase().includes(cleanQuery)) ||
          (item.tags && item.tags.some((t) => t.toLowerCase().includes(cleanQuery)))
      );
    }

    if (!currentLocation) return filtered;
    return sortPOIsByDistance(currentLocation, filtered);
  }, [currentLocation, pois, filterCategory, searchQuery]);

  // Aggregate metrics
  const nearestPoi = sortedPois.length > 0 ? sortedPois[0] : null;
  const totalBedsAvailable = useMemo(() => {
    return pois.reduce((acc, curr) => acc + (curr.availableBeds || 0), 0);
  }, [pois]);
  const availableAmbulances = useMemo(() => {
    return pois.filter((p) => p.category === 'ambulance' || p.category === 'first_responder').length;
  }, [pois]);

  const handleSelectPoi = useCallback(
    (id: string | null) => {
      setSelectedPOI(id);
    },
    [setSelectedPOI]
  );

  const handleFilterChange = useCallback(
    (category: 'all' | 'hospital' | 'ambulance') => {
      setFilterCategory(category);
    },
    [setFilterCategory]
  );

  const handlePanicTrigger = useCallback(
    (triage: TriageLevel, notes: string) => {
      triggerPanicButton(triage, notes);
    },
    [triggerPanicButton]
  );

  const handleDispatchPOI = useCallback((poi: PointOfInterest) => {
    Alert.alert(
      `🚨 Panggilan Penugasan: ${poi.name}`,
      `Menghubungi unit medis (${poi.phone || '118'})...\nEstimasi jarak tempuh: ${poi.distanceKm} km.`,
      [{ text: 'OK' }]
    );
  }, []);

  const handleCallPhone = useCallback((phone: string, name: string) => {
    Alert.alert(
      `📞 Sambungkan Panggilan`,
      `Menghubungi nomor darurat ${name}:\n${phone}`,
      [{ text: 'Tutup' }]
    );
  }, []);

  const handleCallHotline = useCallback((number: string) => {
    Alert.alert(
      `📞 Panggilan Hotline ${number}`,
      `Menghubungi Pusat Komando Gawat Darurat Medis 118...`,
      [{ text: 'Tutup' }]
    );
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#7F1D1D" />

      {/* 1. Header with UMM Branding, Vault, & Medical ID */}
      <HeaderBar
        userProfile={userProfile}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenVault={() => setVaultModalOpen(true)}
        vaultCount={vaultDocuments.length}
      />

      {/* 2. Top Search Bar with Category Pills */}
      <TopSearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterCategory={filterCategory}
        onFilterChange={handleFilterChange}
        poisCount={pois.length}
        hospitalsCount={pois.filter((p) => p.category === 'hospital').length}
        ambulancesCount={pois.filter((p) => p.category !== 'hospital').length}
      />

      {/* 4. Quick Stats Metric Dashboard Strip */}
      <QuickStatsStrip
        nearestPoi={nearestPoi}
        totalBedsAvailable={totalBedsAvailable}
        availableAmbulances={availableAmbulances}
        onCallHotline={handleCallHotline}
      />

      {/* 5. Real-Time GPS Tracking Status & 16ms Indicator */}
      <StatusBanner
        isLoading={isLoading}
        isPermissionGranted={isPermissionGranted}
        trackingMode={trackingMode}
        error={error}
        activeEmergency={!!activeAlert}
      />

      <View style={styles.container}>
        {/* 6. Tactical Cockpit Radar HUD Screen / Real Map */}
        <View style={styles.mapContainer}>
          <EmergencyMap
            currentLocation={currentLocation}
            pois={sortedPois}
            selectedPoiId={selectedPoiId}
            onSelectPoi={handleSelectPoi}
            isEmergencyActive={!!activeAlert}
          />
        </View>

        {/* 7. Sorted Facility & Ambulance List (Powered by RxJS Pipeline) */}
        <View style={styles.listContainer}>
          <HospitalListCard
            pois={sortedPois}
            selectedPoiId={selectedPoiId}
            onSelectPoi={handleSelectPoi}
            onEmergencyDispatch={handleDispatchPOI}
            onCallPhone={handleCallPhone}
          />
        </View>

        {/* 8. Floating Panic Button & Confirmation/Tracker Modal */}
        <PanicButtonModal
          visible={!!activeAlert}
          activeAlert={activeAlert}
          onTrigger={handlePanicTrigger}
          onCancel={cancelEmergencyAlert}
        />

        {/* 9. Medical ID Profile Modal (Persisted with expo-secure-store) */}
        <MedicalProfileModal
          visible={isProfileModalOpen}
          profile={userProfile}
          onClose={() => setProfileModalOpen(false)}
          onSaveProfile={updateUserProfile}
        />

        {/* 10. Scoped Storage Document Vault Modal (FileSystem documentDirectory) */}
        <IncidentVaultModal
          visible={isVaultModalOpen}
          onClose={() => setVaultModalOpen(false)}
          vaultDocuments={vaultDocuments}
          currentLocation={currentLocation}
          onAddDocument={addVaultDocument}
          onRemoveDocument={removeVaultDocument}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#7F1D1D',
  },
  container: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#F8FAFC',
  },
  mapContainer: {
    height: '42%',
    width: '100%',
    minHeight: 330,
  },
  listContainer: {
    flex: 1,
    width: '100%',
  },
});
