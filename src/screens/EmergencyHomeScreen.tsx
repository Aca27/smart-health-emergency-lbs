import React, { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Alert,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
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
import { PointOfInterest, Coordinates } from '../types/location';
import { TriageLevel } from '../types/emergency';
import { RxJSSearchPipeline } from '../services/rxjsSearchPipeline';
import { RealtimeStreamService } from '../services/realtimeStreamService';

export const EmergencyHomeScreen: React.FC = () => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 768;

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
  const updatePOIRealtime = useEmergencyStore((s) => s.updatePOIRealtime);
  const setConnectionStatus = useEmergencyStore((s) => s.setConnectionStatus);
  const setLastRealtimeEvent = useEmergencyStore((s) => s.setLastRealtimeEvent);

  // RxJS Search State & Pipeline Ref (Milestone 3 - Bagian Aca)
  const [searchQuery, setSearchQuery] = useState('');
  const [rxjsFilteredPois, setRxjsFilteredPois] = useState<PointOfInterest[]>(pois);
  const searchPipelineRef = useRef<RxJSSearchPipeline | null>(null);

  // 1. Initial Offline Hydration (SecureStore & Scoped Storage)
  useEffect(() => {
    loadInitialOfflineData();
  }, [loadInitialOfflineData]);

  // 2. Milestone 3 (Bagian Aca): Initialize RxJS Search Pipeline once (debounceTime 300ms + distinctUntilChanged + switchMap)
  useEffect(() => {
    const pipeline = new RxJSSearchPipeline();
    pipeline.initialize(pois, (filtered) => {
      setRxjsFilteredPois(filtered);
    });
    searchPipelineRef.current = pipeline;

    return () => {
      pipeline.destroy();
    };
  }, []);

  // Sync updated realtime POI data into RxJS source stream without resetting debounce
  useEffect(() => {
    if (searchPipelineRef.current) {
      searchPipelineRef.current.updateSourcePois(pois);
    }
  }, [pois]);

  // Emit search/category event whenever user types or switches category filter
  useEffect(() => {
    if (searchPipelineRef.current) {
      searchPipelineRef.current.emitSearch(searchQuery, filterCategory);
    }
  }, [searchQuery, filterCategory]);

  // 3. Milestone 3 (Bagian Aca): Real-Time Telemetry Stream (WebSocket / Supabase Event simulation)
  useEffect(() => {
    const realtimeService = RealtimeStreamService.getInstance();

    const connSub = realtimeService.getConnectionStatus$().subscribe((status) => {
      setConnectionStatus(status);
    });

    const telemetrySub = realtimeService.getTelemetryStream$().subscribe((event) => {
      if (event) {
        setLastRealtimeEvent(event);
      }
    });

    realtimeService.startRealtimeStream(
      (ambulanceId: string, newCoords: Coordinates) => {
        updatePOIRealtime(ambulanceId, { coords: newCoords });
      },
      (hospitalId: string, newBeds: number) => {
        updatePOIRealtime(hospitalId, { availableBeds: newBeds });
      }
    );

    return () => {
      connSub.unsubscribe();
      telemetrySub.unsubscribe();
      realtimeService.stopRealtimeStream();
    };
  }, [updatePOIRealtime, setConnectionStatus, setLastRealtimeEvent]);

  // TODO (Dila - Bagian 2 Milestone 3):
  // 1. Pasang hook useBackgroundTaskSync() untuk menangani AppState background/foreground
  // 2. Integrasikan offlineFallbackService untuk cache POI & antrean darurat saat offline

  // Custom Hook: Adaptive LBS
  const { isLoading, error, isPermissionGranted, trackingMode } = useLocationTracking({
    enabled: true,
    isEmergencyActive: !!activeAlert,
  });

  // Haversine Spatial Processing memoized on RxJS filtered POIs
  const sortedPois = useMemo(() => {
    if (!currentLocation) return rxjsFilteredPois;
    return sortPOIsByDistance(currentLocation, rxjsFilteredPois);
  }, [currentLocation, rxjsFilteredPois]);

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
      <StatusBar barStyle="light-content" />

      {/* 1. Header with UMM Branding, Vault, & Medical ID */}
      <HeaderBar
        userProfile={userProfile}
        onOpenProfile={() => setProfileModalOpen(true)}
        onOpenVault={() => setVaultModalOpen(true)}
        vaultCount={vaultDocuments.length}
      />

      {/* TODO (Dila - Bagian 2 Milestone 3): Pasang komponen <NetworkStatusBar /> (Graceful Offline Fallback Banner) di bawah ini */}

      {/* 2. Top Search Bar with Category Pills (Powered by Aca's RxJS Pipeline) */}
      <TopSearchBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterCategory={filterCategory}
        onFilterChange={handleFilterChange}
        poisCount={pois.length}
        hospitalsCount={pois.filter((p) => p.category === 'hospital').length}
        ambulancesCount={pois.filter((p) => p.category !== 'hospital').length}
      />

      {isDesktop ? (
        /* Laptop / Tablet Layout: Command Center 2-Column Split */
        <>
          <QuickStatsStrip
            nearestPoi={nearestPoi}
            totalBedsAvailable={totalBedsAvailable}
            availableAmbulances={availableAmbulances}
            onCallHotline={handleCallHotline}
          />
          <StatusBanner
            isLoading={isLoading}
            isPermissionGranted={isPermissionGranted}
            trackingMode={trackingMode}
            error={error}
            activeEmergency={!!activeAlert}
          />
          <View style={styles.desktopBody}>
            <View style={styles.desktopMapCol}>
              <EmergencyMap
                currentLocation={currentLocation}
                pois={sortedPois}
                selectedPoiId={selectedPoiId}
                onSelectPoi={handleSelectPoi}
                isEmergencyActive={!!activeAlert}
              />
            </View>
            <View style={styles.desktopListCol}>
              <HospitalListCard
                pois={sortedPois}
                selectedPoiId={selectedPoiId}
                onSelectPoi={handleSelectPoi}
                onEmergencyDispatch={handleDispatchPOI}
                onCallPhone={handleCallPhone}
              />
            </View>
          </View>
        </>
      ) : (
        /* Mobile Phone Layout (iOS & Android): Smooth Vertical Scroll */
        <ScrollView
          style={styles.mobileScroll}
          contentContainerStyle={styles.mobileScrollContent}
          showsVerticalScrollIndicator={false}
        >
          <QuickStatsStrip
            nearestPoi={nearestPoi}
            totalBedsAvailable={totalBedsAvailable}
            availableAmbulances={availableAmbulances}
            onCallHotline={handleCallHotline}
          />
          <StatusBanner
            isLoading={isLoading}
            isPermissionGranted={isPermissionGranted}
            trackingMode={trackingMode}
            error={error}
            activeEmergency={!!activeAlert}
          />
          <View style={styles.mobileMapContainer}>
            <EmergencyMap
              currentLocation={currentLocation}
              pois={sortedPois}
              selectedPoiId={selectedPoiId}
              onSelectPoi={handleSelectPoi}
              isEmergencyActive={!!activeAlert}
            />
          </View>
          <View style={styles.mobileListContainer}>
            <HospitalListCard
              pois={sortedPois}
              selectedPoiId={selectedPoiId}
              onSelectPoi={handleSelectPoi}
              onEmergencyDispatch={handleDispatchPOI}
              onCallPhone={handleCallPhone}
              nestedInScroll={true}
            />
          </View>
        </ScrollView>
      )}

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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#7F1D1D',
  },
  desktopBody: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
  },
  desktopMapCol: {
    flex: 1.15,
    height: '100%',
  },
  desktopListCol: {
    flex: 0.95,
    height: '100%',
    borderLeftWidth: 1,
    borderLeftColor: '#E2E8F0',
  },
  mobileScroll: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  mobileScrollContent: {
    flexGrow: 1,
  },
  mobileMapContainer: {
    height: 315,
    width: '100%',
  },
  mobileListContainer: {
    flex: 1,
    width: '100%',
    marginTop: -12,
  },
});
