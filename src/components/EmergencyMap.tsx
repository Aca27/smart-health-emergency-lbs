import React, { useMemo, useRef } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Coordinates, PointOfInterest } from '../types/location';

interface EmergencyMapProps {
  currentLocation: Coordinates | null;
  pois: (PointOfInterest & { distanceKm?: number; etaMinutes?: number })[];
  selectedPoiId: string | null;
  onSelectPoi: (id: string | null) => void;
  isEmergencyActive: boolean;
}

export const EmergencyMap: React.FC<EmergencyMapProps> = React.memo(
  ({ currentLocation, pois, selectedPoiId, onSelectPoi, isEmergencyActive }) => {
    // If running on web or map library fallback
    const isWeb = Platform.OS === 'web';

    const safeCoords = useMemo(
      () =>
        currentLocation || {
          latitude: -7.9208,
          longitude: 112.5982,
        },
      [currentLocation]
    );

    // Conditional require for react-native-maps to avoid crashes on web or unsupported devices
    let MapView: any = null;
    let Marker: any = null;
    let Callout: any = null;
    let Circle: any = null;

    if (!isWeb) {
      try {
        const Maps = require('react-native-maps');
        MapView = Maps.default || Maps;
        Marker = Maps.Marker;
        Callout = Maps.Callout;
        Circle = Maps.Circle;
      } catch (e) {
        // Fallback gracefully
      }
    }

    if (!MapView || isWeb) {
      // Graceful Fallback Radar Map for Web & Emulators without Google Play Services
      return (
        <View style={styles.webFallbackContainer}>
          <View style={styles.radarHeader}>
            <Text style={styles.radarTitle}>🛰️ Radar Peta Spasial (Web / Emulasi LBS)</Text>
            <Text style={styles.coordsText}>
              Koordinat Anda: {safeCoords.latitude.toFixed(4)}, {safeCoords.longitude.toFixed(4)}
            </Text>
          </View>

          <View style={styles.radarCircle}>
            <View style={styles.radarCrosshairH} />
            <View style={styles.radarCrosshairV} />
            <View style={styles.centerDot}>
              <Text style={styles.centerDotText}>📍 Anda</Text>
            </View>

            {pois.slice(0, 5).map((poi, idx) => {
              const angle = (idx * (360 / Math.min(pois.length, 5)) * Math.PI) / 180;
              const radius = 60 + (idx % 3) * 35;
              const top = 130 + Math.sin(angle) * radius;
              const left = 140 + Math.cos(angle) * radius;

              const isSelected = selectedPoiId === poi.id;

              return (
                <TouchableOpacity
                  key={poi.id}
                  style={[
                    styles.radarPoiMarker,
                    { top, left },
                    isSelected && styles.radarPoiSelected,
                  ]}
                  onPress={() => onSelectPoi(poi.id)}
                >
                  <Text style={styles.radarPoiIcon}>
                    {poi.category === 'hospital' ? '🏥' : '🚑'}
                  </Text>
                  <Text style={styles.radarPoiLabel} numberOfLines={1}>
                    {poi.name.split(' ')[0]} ({poi.distanceKm} km)
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.radarFooterNote}>
            * Mode Native Android/iOS akan merender Peta Vektor Interaktif Google Maps / Apple Maps.
          </Text>
        </View>
      );
    }

    // Native Mobile Google/Apple Maps rendering
    return (
      <View style={styles.container}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: safeCoords.latitude,
            longitude: safeCoords.longitude,
            latitudeDelta: 0.045,
            longitudeDelta: 0.045,
          }}
          showsUserLocation={true}
          showsMyLocationButton={true}
          followsUserLocation={isEmergencyActive}
        >
          {/* User Geofence / Buffer Radius Circle */}
          <Circle
            center={{
              latitude: safeCoords.latitude,
              longitude: safeCoords.longitude,
            }}
            radius={isEmergencyActive ? 3000 : 1500}
            strokeColor={isEmergencyActive ? 'rgba(220, 38, 38, 0.8)' : 'rgba(59, 130, 246, 0.6)'}
            fillColor={isEmergencyActive ? 'rgba(220, 38, 38, 0.15)' : 'rgba(59, 130, 246, 0.1)'}
          />

          {/* User Custom Pin */}
          <Marker
            coordinate={{
              latitude: safeCoords.latitude,
              longitude: safeCoords.longitude,
            }}
            title="Posisi Anda Saat Ini"
            description="Titik LBS Terkini"
            pinColor="#2563EB"
          />

          {/* Points of Interest Custom Markers */}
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
                    Jarak: {poi.distanceKm} km • Estimasi: {poi.etaMinutes} mnt
                  </Text>
                  {poi.phone && <Text style={styles.calloutPhone}>📞 {poi.phone}</Text>}
                  {poi.availableBeds && (
                    <Text style={styles.calloutBeds}>Tersedia {poi.availableBeds} Kamar IGD</Text>
                  )}
                </View>
              </Callout>
            </Marker>
          ))}
        </MapView>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 320,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  webFallbackContainer: {
    flex: 1,
    minHeight: 340,
    backgroundColor: '#0F172A',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  radarTitle: {
    color: '#38BDF8',
    fontSize: 15,
    fontWeight: '700',
  },
  coordsText: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2,
  },
  radarCircle: {
    width: 320,
    height: 300,
    borderRadius: 150,
    borderWidth: 2,
    borderColor: '#0284C7',
    backgroundColor: '#03203c',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarCrosshairH: {
    position: 'absolute',
    top: 150,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.4)',
  },
  radarCrosshairV: {
    position: 'absolute',
    left: 160,
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.4)',
  },
  centerDot: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  centerDotText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  radarPoiMarker: {
    position: 'absolute',
    backgroundColor: '#1E293B',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 6,
  },
  radarPoiSelected: {
    borderColor: '#EF4444',
    backgroundColor: '#7F1D1D',
  },
  radarPoiIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  radarPoiLabel: {
    color: '#F8FAFC',
    fontSize: 10,
    fontWeight: '600',
    maxWidth: 95,
  },
  radarFooterNote: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 10,
    textAlign: 'center',
  },
  calloutContainer: {
    padding: 8,
    maxWidth: 240,
  },
  calloutTitle: {
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 4,
  },
  calloutSubtitle: {
    fontSize: 12,
    color: '#1E40AF',
    marginBottom: 2,
  },
  calloutPhone: {
    fontSize: 12,
    color: '#059669',
    marginTop: 2,
  },
  calloutBeds: {
    fontSize: 11,
    color: '#D97706',
    fontWeight: '600',
  },
});
