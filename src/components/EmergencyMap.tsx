import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Coordinates, PointOfInterest } from '../types/location';

function loadMapsModule(): {
  MapView: any;
  Marker: any;
  Callout: any;
  Circle: any;
  UrlTile: any;
} | null {
  try {
    if (Platform.OS === 'android') {
      const Constants = require('expo-constants').default;
      const isExpoGo = Constants?.appOwnership === 'expo';
      const hasGoogleMapsKey = Boolean(Constants?.expoConfig?.android?.config?.googleMaps?.apiKey);
      if (!isExpoGo && !hasGoogleMapsKey) {
        return null;
      }
    }
    const maps = require('react-native-maps');
    if (!maps || !maps.default) return null;
    return {
      MapView: maps.default,
      Marker: maps.Marker,
      Callout: maps.Callout,
      Circle: maps.Circle,
      UrlTile: maps.UrlTile,
    };
  } catch (err) {
    console.warn('[EmergencyMap] react-native-maps unavailable:', err);
    return null;
  }
}

interface EmergencyMapProps {
  currentLocation: Coordinates | null;
  pois: (PointOfInterest & { distanceKm?: number; etaMinutes?: number })[];
  selectedPoiId: string | null;
  onSelectPoi: (id: string | null) => void;
  isEmergencyActive: boolean;
}

/**
 * Dual-Mode Native Emergency Map & Tactical Radar HUD (iOS & Android Expo Go)
 * - Mode 'radar' (Default): Pure React Native Tactical Radar HUD — bekerja 100% di semua HP Android & iOS tanpa Google Maps API Key.
 * - Mode 'map': Native MapView dengan OpenStreetMap tiles (Android) & Apple Maps (iOS).
 */
export const EmergencyMap: React.FC<EmergencyMapProps> = React.memo(
  ({ currentLocation, pois, selectedPoiId, onSelectPoi, isEmergencyActive }) => {
    const { width } = useWindowDimensions();
    const isCompact = width < 480;
    const [viewMode, setViewMode] = useState<'radar' | 'map'>('radar');
    const sweepAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      const loop = Animated.loop(
        Animated.timing(sweepAnim, {
          toValue: 1,
          duration: 3200,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      loop.start();
      return () => loop.stop();
    }, [sweepAnim]);

    const sweepRotate = sweepAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    const safeCoords = useMemo(
      () =>
        currentLocation || {
          latitude: -7.9255,
          longitude: 112.5975,
        },
      [currentLocation]
    );

    const selectedPoi = useMemo(
      () => pois.find((p) => p.id === selectedPoiId) || pois[0] || null,
      [pois, selectedPoiId]
    );

    const radarSize = isCompact ? 186 : 210;
    const radarCenter = radarSize / 2;

    return (
      <View style={styles.wrapper}>
        {/* Responsive Map Toolbar */}
        <View style={styles.toolbar}>
          <View style={styles.hudStatusBox}>
            <View style={styles.statusDotRow}>
              <View style={styles.radarDotPulse} />
              <Text style={styles.hudSystemName} numberOfLines={1}>
                UMM MEDICAL RADAR LBS
              </Text>
            </View>
            <Text style={styles.coordsValue} numberOfLines={1}>
              {safeCoords.latitude.toFixed(4)}° S • {safeCoords.longitude.toFixed(4)}° E
            </Text>
          </View>

          <View style={styles.viewToggleGroup}>
            <TouchableOpacity
              style={[styles.toggleBtn, viewMode === 'radar' && styles.toggleBtnActive]}
              onPress={() => setViewMode('radar')}
              activeOpacity={0.8}
            >
              <Text style={[styles.toggleBtnText, viewMode === 'radar' && styles.toggleBtnTextActive]}>
                📡 Radar HUD
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, viewMode === 'map' && styles.toggleBtnActive]}
              onPress={() => setViewMode('map')}
              activeOpacity={0.8}
            >
              <Text style={[styles.toggleBtnText, viewMode === 'map' && styles.toggleBtnTextActive]}>
                🗺️ Peta GPS
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {viewMode === 'map' ? (
          (() => {
            const mapsMod = loadMapsModule();
            if (!mapsMod) {
              return (
                <View style={styles.mapUnavailableBox}>
                  <Text style={styles.mapUnavailableTitle}>🗺️ Peta Native Tidak Tersedia</Text>
                  <Text style={styles.mapUnavailableSub}>
                    Perangkat tidak mendukung modul Google Maps/MapKit tanpa API Key. Gunakan Radar HUD untuk pemantauan LBS real-time.
                  </Text>
                  <TouchableOpacity
                    style={styles.mapFallbackInlineBtn}
                    onPress={() => setViewMode('radar')}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.mapFallbackChipText}>📡 Buka Radar HUD</Text>
                  </TouchableOpacity>
                </View>
              );
            }
            const { MapView, Marker, Callout, Circle, UrlTile } = mapsMod;
            return (
              <View style={styles.nativeMapContainer}>
                <MapView
                  style={styles.map}
                  mapType={Platform.OS === 'android' ? 'none' : 'standard'}
                  initialRegion={{
                    latitude: safeCoords.latitude,
                    longitude: safeCoords.longitude,
                    latitudeDelta: 0.045,
                    longitudeDelta: 0.045,
                  }}
                  showsUserLocation={false}
                  showsMyLocationButton={false}
                >
                  {/* OpenStreetMap free street tiles for Android & fallback */}
                  <UrlTile
                    urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    maximumZ={19}
                    flipY={false}
                  />

                  {/* Geofence Buffer Circle */}
                  <Circle
                    center={{
                      latitude: safeCoords.latitude,
                      longitude: safeCoords.longitude,
                    }}
                    radius={isEmergencyActive ? 3000 : 1500}
                    strokeColor={isEmergencyActive ? 'rgba(220, 38, 38, 0.85)' : 'rgba(59, 130, 246, 0.7)'}
                    fillColor={isEmergencyActive ? 'rgba(220, 38, 38, 0.16)' : 'rgba(59, 130, 246, 0.12)'}
                  />

                  {/* User Marker */}
                  <Marker
                    coordinate={{
                      latitude: safeCoords.latitude,
                      longitude: safeCoords.longitude,
                    }}
                    title="Posisi Anda Saat Ini"
                    description="Titik LBS Terkini"
                    pinColor="#2563EB"
                  />

                  {/* POI Markers */}
                  {pois.map((poi) => (
                    <Marker
                      key={poi.id}
                      coordinate={{
                        latitude: poi.coords.latitude,
                        longitude: poi.coords.longitude,
                      }}
                      pinColor={poi.category === 'hospital' ? '#DC2626' : '#F59E0B'}
                      onPress={() => onSelectPoi(poi.id)}
                    >
                      <Callout>
                        <View style={styles.calloutContainer}>
                          <Text style={styles.calloutTitle}>{poi.name}</Text>
                          <Text style={styles.calloutSubtitle}>
                            Jarak: {poi.distanceKm ?? '-'} km • ETA: {poi.etaMinutes ?? '-'} mnt
                          </Text>
                          {poi.phone && <Text style={styles.calloutPhone}>📞 {poi.phone}</Text>}
                          {poi.availableBeds !== undefined && (
                            <Text style={styles.calloutBeds}>Tersedia {poi.availableBeds} Bed IGD</Text>
                          )}
                        </View>
                      </Callout>
                    </Marker>
                  ))}
                </MapView>

                <TouchableOpacity
                  style={styles.mapFallbackChip}
                  onPress={() => setViewMode('radar')}
                  activeOpacity={0.85}
                >
                  <Text style={styles.mapFallbackChipText}>📡 Kembali ke Radar HUD</Text>
                </TouchableOpacity>
              </View>
            );
          })()
        ) : (
          /* Tactical Cockpit Radar HUD Screen (100% Reliable on iOS & Android) */
          <View style={styles.tacticalHudWrapper}>
            {/* Side Telemetry Left (Compact) */}
            {!isCompact && (
              <View style={styles.hudTelemetryLeft}>
                <Text style={styles.telemetryTag}>LBS LOCK</Text>
                <Text style={styles.telemetryValue}>100% OK</Text>
                <Text style={styles.telemetryTag}>RANGE</Text>
                <Text style={styles.telemetryValue}>5.0 KM</Text>
              </View>
            )}

            {/* Side Telemetry Right (Compact) */}
            {!isCompact && (
              <View style={styles.hudTelemetryRight}>
                <Text style={styles.telemetryTag}>TARGETS</Text>
                <Text style={styles.telemetryValue}>{pois.length} TITIK</Text>
                <Text style={styles.telemetryTag}>STATUS</Text>
                <Text style={[styles.telemetryValue, { color: '#4ADE80' }]}>
                  {isEmergencyActive ? 'DARURAT' : 'SIAGA'}
                </Text>
              </View>
            )}

            {/* Radar Scope */}
            <View
              style={[
                styles.radarCircle,
                { width: radarSize, height: radarSize, borderRadius: radarSize / 2 },
              ]}
            >
              <View style={styles.radarCrosshairH} />
              <View style={styles.radarCrosshairV} />

              <View
                style={[
                  styles.radarRing,
                  {
                    width: radarSize * 0.72,
                    height: radarSize * 0.72,
                    borderRadius: (radarSize * 0.72) / 2,
                  },
                ]}
              />
              <View
                style={[
                  styles.radarRing,
                  {
                    width: radarSize * 0.42,
                    height: radarSize * 0.42,
                    borderRadius: (radarSize * 0.42) / 2,
                  },
                ]}
              />

              {/* Animated Rotating Sweep Beam */}
              <Animated.View
                style={[
                  styles.sweepArm,
                  {
                    width: radarSize / 2,
                    left: radarCenter,
                    top: radarCenter - 1,
                    transform: [
                      { translateX: -(radarSize / 4) },
                      { rotate: sweepRotate },
                      { translateX: radarSize / 4 },
                    ],
                  },
                ]}
              />

              {/* Dynamic Plotted POI Blips */}
              {pois.map((poi) => {
                const scaleDeg = 0.045; // +/- 0.045 deg (~5km)
                const dx = ((poi.coords.longitude - safeCoords.longitude) / scaleDeg) * (radarSize * 0.42);
                const dy = -((poi.coords.latitude - safeCoords.latitude) / scaleDeg) * (radarSize * 0.42);
                const clampedX = Math.max(-(radarSize * 0.42), Math.min(radarSize * 0.42, dx));
                const clampedY = Math.max(-(radarSize * 0.42), Math.min(radarSize * 0.42, dy));
                const isSelected = selectedPoi?.id === poi.id;
                const isHospital = poi.category === 'hospital';

                return (
                  <TouchableOpacity
                    key={poi.id}
                    onPress={() => onSelectPoi(poi.id)}
                    activeOpacity={0.8}
                    style={[
                      styles.poiBlip,
                      {
                        left: radarCenter + clampedX - (isSelected ? 9 : 7),
                        top: radarCenter + clampedY - (isSelected ? 9 : 7),
                        width: isSelected ? 18 : 14,
                        height: isSelected ? 18 : 14,
                        borderRadius: isSelected ? 9 : 7,
                        backgroundColor: isHospital ? '#EF4444' : '#FACC15',
                        borderColor: isSelected ? '#FFFFFF' : '#450A0A',
                        borderWidth: isSelected ? 2.5 : 1.5,
                      },
                    ]}
                  />
                );
              })}

              {/* Center User Beacon */}
              <View style={styles.userCenterDot} />
            </View>

            {/* Bottom Selected POI Overlay Pill */}
            {selectedPoi && (
              <View style={styles.selectedOverlayCard}>
                <Text style={styles.selectedOverlayTitle} numberOfLines={1}>
                  {selectedPoi.category === 'hospital' ? '🏥' : '🚑'} {selectedPoi.name}
                </Text>
                <Text style={styles.selectedOverlayMeta} numberOfLines={1}>
                  📍 {selectedPoi.distanceKm ?? 0} km • ⏱️ ~{selectedPoi.etaMinutes ?? 1} mnt
                  {selectedPoi.availableBeds !== undefined
                    ? ` • 🛏️ ${selectedPoi.availableBeds} Bed`
                    : ''}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#450A0A',
    overflow: 'hidden',
  },
  toolbar: {
    backgroundColor: '#5C0D11',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#7F1D1D',
    gap: 8,
    flexWrap: 'wrap',
  },
  hudStatusBox: {
    flex: 1,
    minWidth: 140,
  },
  statusDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  radarDotPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ADE80',
  },
  hudSystemName: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  coordsValue: {
    color: '#FCA5A5',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  viewToggleGroup: {
    flexDirection: 'row',
    backgroundColor: '#450A0A',
    borderRadius: 10,
    padding: 3,
    gap: 4,
    borderWidth: 1,
    borderColor: '#991B1B',
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  toggleBtnText: {
    color: '#FECACA',
    fontSize: 10,
    fontWeight: '800',
  },
  toggleBtnTextActive: {
    color: '#7F1D1D',
  },
  nativeMapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  mapFallbackChip: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(127, 29, 29, 0.92)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  mapFallbackChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  tacticalHudWrapper: {
    flex: 1,
    backgroundColor: '#2B0505',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  hudTelemetryLeft: {
    position: 'absolute',
    left: 14,
    top: 14,
    gap: 2,
  },
  hudTelemetryRight: {
    position: 'absolute',
    right: 14,
    top: 14,
    alignItems: 'flex-end',
    gap: 2,
  },
  telemetryTag: {
    color: '#F87171',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  telemetryValue: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    marginBottom: 4,
  },
  radarCircle: {
    backgroundColor: 'rgba(127, 29, 29, 0.25)',
    borderWidth: 2,
    borderColor: 'rgba(248, 113, 113, 0.65)',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarCrosshairH: {
    position: 'absolute',
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(248, 113, 113, 0.25)',
  },
  radarCrosshairV: {
    position: 'absolute',
    height: '100%',
    width: 1,
    backgroundColor: 'rgba(248, 113, 113, 0.25)',
  },
  radarRing: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(252, 165, 165, 0.35)',
  },
  sweepArm: {
    position: 'absolute',
    height: 2,
    backgroundColor: 'rgba(74, 222, 128, 0.85)',
  },
  poiBlip: {
    position: 'absolute',
    zIndex: 5,
  },
  userCenterDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3B82F6',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    zIndex: 6,
  },
  selectedOverlayCard: {
    marginTop: 10,
    backgroundColor: 'rgba(69, 10, 10, 0.9)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(252, 165, 165, 0.45)',
    maxWidth: '90%',
  },
  selectedOverlayTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  selectedOverlayMeta: {
    color: '#FDE047',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 2,
  },
  calloutContainer: {
    padding: 8,
    maxWidth: 220,
  },
  calloutTitle: {
    fontWeight: '700',
    fontSize: 13,
    marginBottom: 4,
  },
  calloutSubtitle: {
    fontSize: 11,
    color: '#1E40AF',
    marginBottom: 2,
  },
  calloutPhone: {
    fontSize: 11,
    color: '#059669',
    marginTop: 2,
  },
  calloutBeds: {
    fontSize: 11,
    color: '#D97706',
    fontWeight: '600',
  },
  mapUnavailableBox: {
    flex: 1,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  mapUnavailableTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  mapUnavailableSub: {
    color: '#CBD5E1',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  mapFallbackInlineBtn: {
    backgroundColor: '#7F1D1D',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
});
