import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Callout, Circle } from 'react-native-maps';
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
    const safeCoords = useMemo(
      () =>
        currentLocation || {
          latitude: -7.9208,
          longitude: 112.5982,
        },
      [currentLocation]
    );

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
          {/* Geofence Buffer Circle */}
          <Circle
            center={{
              latitude: safeCoords.latitude,
              longitude: safeCoords.longitude,
            }}
            radius={isEmergencyActive ? 3000 : 1500}
            strokeColor={isEmergencyActive ? 'rgba(220, 38, 38, 0.8)' : 'rgba(59, 130, 246, 0.6)'}
            fillColor={isEmergencyActive ? 'rgba(220, 38, 38, 0.15)' : 'rgba(59, 130, 246, 0.1)'}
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
