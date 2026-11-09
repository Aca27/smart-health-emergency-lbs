import React, { useMemo, useCallback } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar, Alert } from 'react-native';
import {
  useEmergencyStore,
  selectCurrentLocation,
  selectSelectedPOI,
  selectActiveAlert,
  selectPOIs,
  selectFilterCategory,
} from '../store/useEmergencyStore';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { sortPOIsByDistance } from '../utils/haversine';
import { StatusBanner } from '../components/StatusBanner';
import { EmergencyMap } from '../components/EmergencyMap';
import { HospitalListCard } from '../components/HospitalListCard';
import { PanicButtonModal } from '../components/PanicButtonModal';
import { PointOfInterest } from '../types/location';

export const EmergencyHomeScreen: React.FC = () => {
  // Precision Selectors from Zustand UDF Store
  const currentLocation = useEmergencyStore(selectCurrentLocation);
  const selectedPoiId = useEmergencyStore(selectSelectedPOI);
  const activeAlert = useEmergencyStore(selectActiveAlert);
  const pois = useEmergencyStore(selectPOIs);
  const filterCategory = useEmergencyStore(selectFilterCategory);

  const setSelectedPOI = useEmergencyStore((s) => s.setSelectedPOI);
  const setFilterCategory = useEmergencyStore((s) => s.setFilterCategory);
  const triggerPanicButton = useEmergencyStore((s) => s.triggerPanicButton);
  const cancelEmergencyAlert = useEmergencyStore((s) => s.cancelEmergencyAlert);

  // Custom Hook: Adaptive Location Tracking with battery conservation & zero memory leak cleanup
  const { isLoading, error, isPermissionGranted, trackingMode } = useLocationTracking({
    enabled: true,
    isEmergencyActive: !!activeAlert,
  });

  // Haversine Spasial Processing memoized for 60 FPS compliance
  const sortedPois = useMemo(() => {
    if (!currentLocation) return pois;
    return sortPOIsByDistance(currentLocation, pois);
  }, [currentLocation, pois]);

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

  const handlePanicTrigger = useCallback(() => {
    Alert.alert(
      'Konfirmasi Tombol Panik (SDG 3)',
      'Apakah Anda memerlukan bantuan medis darurat segera? Lokasi Anda akan dikirim ke unit siaga.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'PANGGIL BANTUAN',
          style: 'destructive',
          onPress: () => triggerPanicButton('P1_CRITICAL', 'Panggilan Darurat Korban Medis'),
        },
      ]
    );
  }, [triggerPanicButton]);

  const handleDispatchPOI = useCallback((poi: PointOfInterest) => {
    Alert.alert(
      `Panggilan Darurat: ${poi.name}`,
      `Menghubungi nomor darurat ${poi.phone || '118'}...\nEstimasi respon jarak: ${poi.distanceKm} km.`,
      [{ text: 'OK' }]
    );
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Real-Time GPS Tracking Status & 16ms Indicator */}
      <StatusBanner
        isLoading={isLoading}
        isPermissionGranted={isPermissionGranted}
        trackingMode={trackingMode}
        error={error}
        activeEmergency={!!activeAlert}
      />

      <View style={styles.container}>
        {/* Interactive Map Engine (react-native-maps / Web Radar Fallback) */}
        <View style={styles.mapContainer}>
          <EmergencyMap
            currentLocation={currentLocation}
            pois={sortedPois}
            selectedPoiId={selectedPoiId}
            onSelectPoi={handleSelectPoi}
            isEmergencyActive={!!activeAlert}
          />
        </View>

        {/* Sorted POI List (Haversine nearest hospital & ambulance engine) */}
        <View style={styles.listContainer}>
          <HospitalListCard
            pois={sortedPois}
            selectedPoiId={selectedPoiId}
            onSelectPoi={handleSelectPoi}
            filterCategory={filterCategory}
            onFilterChange={handleFilterChange}
            onEmergencyDispatch={handleDispatchPOI}
          />
        </View>

        {/* Floating One-Tap Panic Button & Modal */}
        <PanicButtonModal
          visible={!!activeAlert}
          activeAlert={activeAlert}
          onTrigger={handlePanicTrigger}
          onCancel={cancelEmergencyAlert}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    position: 'relative',
  },
  mapContainer: {
    height: '48%',
    width: '100%',
  },
  listContainer: {
    height: '52%',
    width: '100%',
  },
});
