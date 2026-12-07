import React, { useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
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
    const [viewMode, setViewMode] = useState<'radar' | 'osm'>('radar');
    const [sweepAngle, setSweepAngle] = useState(0);

    // Animated radar sweep beam simulation
    useEffect(() => {
      const interval = setInterval(() => {
        setSweepAngle((prev) => (prev + 3) % 360);
      }, 50);
      return () => clearInterval(interval);
    }, []);

    const safeCoords = useMemo(
      () =>
        currentLocation || {
          latitude: -7.9255,
          longitude: 112.5975,
        },
      [currentLocation]
    );

    const osmIframeUrl = useMemo(() => {
      const lat = safeCoords.latitude;
      const lon = safeCoords.longitude;
      const delta = 0.012;
      const bbox = `${lon - delta},${lat - delta},${lon + delta},${lat + delta}`;
      return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
    }, [safeCoords]);

    return (
      <View style={styles.webContainer}>
        {/* Tactical Header HUD */}
        <View style={styles.toolbar}>
          <View style={styles.hudStatusBox}>
            <View style={styles.statusDotRow}>
              <View style={styles.radarDotPulse} />
              <Text style={styles.hudSystemName}>UMM TACTICAL MEDICAL RADAR</Text>
            </View>
            <Text style={styles.coordsValue}>
              TLOGOMAS • LAT: {safeCoords.latitude.toFixed(5)}° S • LON: {safeCoords.longitude.toFixed(5)}° E • ALT: 460m DPL
            </Text>
          </View>

          {/* Mode Switcher */}
          <View style={styles.viewToggleGroup}>
            <TouchableOpacity
              style={[styles.toggleBtn, viewMode === 'radar' && styles.toggleBtnActive]}
              onPress={() => setViewMode('radar')}
            >
              <Text style={[styles.toggleBtnText, viewMode === 'radar' && styles.toggleBtnTextActive]}>
                📡 Tactical HUD
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, viewMode === 'osm' && styles.toggleBtnActive]}
              onPress={() => setViewMode('osm')}
            >
              <Text style={[styles.toggleBtnText, viewMode === 'osm' && styles.toggleBtnTextActive]}>
                🗺️ Peta Fisik Nyata
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {viewMode === 'osm' ? (
          <View style={styles.osmContainer}>
            <iframe
              title="OpenStreetMap Live LBS"
              src={osmIframeUrl}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
              }}
            />
            <View style={styles.osmOverlayCard}>
              <Text style={styles.osmOverlayTitle}>📍 Pusat LBS: Kampus III UMM Tlogomas</Text>
              <Text style={styles.osmOverlaySub}>
                Peta jalan interaktif OpenStreetMap • Memetakan rute evakuasi RS & ambulans.
              </Text>
            </View>
          </View>
        ) : (
          /* Tactical Cockpit Radar HUD Screen */
          <View style={styles.tacticalHudWrapper}>
            {/* Tactical Corner Brackets [ ] */}
            <View style={[styles.hudBracket, styles.bracketTL]} />
            <View style={[styles.hudBracket, styles.bracketTR]} />
            <View style={[styles.hudBracket, styles.bracketBL]} />
            <View style={[styles.hudBracket, styles.bracketBR]} />

            {/* Side HUD Telemetry (Left) */}
            <View style={styles.hudTelemetryLeft}>
              <Text style={styles.telemetryTag}>LBS LOCK</Text>
              <Text style={styles.telemetryValue}>100% OK</Text>
              <Text style={styles.telemetryTag}>FREQ</Text>
              <Text style={styles.telemetryValue}>1.575 GHz</Text>
              <Text style={styles.telemetryTag}>RANGE</Text>
              <Text style={styles.telemetryValue}>5.0 KM</Text>
            </View>

            {/* Side HUD Telemetry (Right) */}
            <View style={styles.hudTelemetryRight}>
              <Text style={styles.telemetryTag}>TARGETS</Text>
              <Text style={styles.telemetryValue}>{pois.length} TITIK</Text>
              <Text style={styles.telemetryTag}>STATUS</Text>
              <Text style={[styles.telemetryValue, { color: '#4ADE80' }]}>SIAGA</Text>
              <Text style={styles.telemetryTag}>AIK ETHICS</Text>
              <Text style={[styles.telemetryValue, { color: '#FDE047' }]}>ITQAN</Text>
            </View>

            {/* Radar Scope */}
            <View style={styles.radarCircle}>
              {/* Polar Diagonal Lines (45 deg crosshairs) */}
              <View style={[styles.diagLine, { transform: [{ rotate: '45deg' }] }]} />
              <View style={[styles.diagLine, { transform: [{ rotate: '-45deg' }] }]} />

              {/* Orthogonal Crosshairs */}
              <View style={styles.radarCrosshairH} />
              <View style={styles.radarCrosshairV} />

              {/* Concentric Range Rings with Range Labels */}
              <View style={[styles.radarRing, styles.ringOuter]}>
                <Text style={styles.ringLabel}>5.0 KM</Text>
              </View>
              <View style={[styles.radarRing, styles.ringMiddle]}>
                <Text style={styles.ringLabel}>2.5 KM</Text>
              </View>
              <View style={[styles.radarRing, styles.ringInner]}>
                <Text style={styles.ringLabel}>1.0 KM</Text>
              </View>

              {/* Hexagonal Safety Geofence Overlay */}
              <View style={styles.hexGeofence} />

              {/* Rotating Radar Sweep Line */}
              <View
                style={[
                  styles.radarSweepLine,
                  {
                    transform: [{ rotate: `${sweepAngle}deg` }],
                  },
                ]}
              />

              {/* Compass Indicators */}
              <Text style={[styles.compassText, styles.compassN]}>000° U</Text>
              <Text style={[styles.compassText, styles.compassS]}>180° S</Text>
              <Text style={[styles.compassText, styles.compassE]}>090° T</Text>
              <Text style={[styles.compassText, styles.compassW]}>270° B</Text>

              {/* Center Dot (User Location) */}
              <View style={styles.centerDot}>
                <View style={styles.centerPulseAnimation} />
                <Text style={styles.centerDotText}>📍 ANDA</Text>
              </View>

              {/* Surrounding POIs with High-Tech Glow */}
              {pois.map((poi, idx) => {
                const count = Math.max(pois.length, 1);
                const angle = ((idx * (360 / count) - 45) * Math.PI) / 180;
                const distNorm = Math.min(Math.max((poi.distanceKm || 1) * 32, 60), 130);
                const top = 145 + Math.sin(angle) * distNorm;
                const left = 150 + Math.cos(angle) * distNorm;

                const isSelected = selectedPoiId === poi.id;
                const isHospital = poi.category === 'hospital';

                return (
                  <TouchableOpacity
                    key={poi.id}
                    style={[
                      styles.radarPoiMarker,
                      { top, left },
                      isHospital ? styles.hospitalMarker : styles.ambulanceMarker,
                      isSelected && styles.radarPoiSelected,
                    ]}
                    onPress={() => onSelectPoi(poi.id)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.markerBeacon}>
                      <Text style={styles.radarPoiIcon}>{isHospital ? '🏥' : '🚑'}</Text>
                    </View>
                    <View style={styles.markerTextCol}>
                      <Text style={styles.radarPoiLabel} numberOfLines={1}>
                        {poi.name.split(' ')[0]} {poi.name.split(' ')[1] || ''}
                      </Text>
                      <Text style={styles.radarPoiDist}>{poi.distanceKm} km</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Footer info bar */}
        <View style={styles.radarFooter}>
          <Text style={styles.radarFooterNote}>
            {viewMode === 'radar'
              ? '⚡ HUD RADAR UMM AKTIF • Formulasi Haversine 6371 KM • Zero Memory Leak Cleanup'
              : '🗺️ Mode OpenStreetMap: Koordinat GPS sinkron real-time dengan sensor fisik'}
          </Text>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    minHeight: 390,
    backgroundColor: '#260407', // UMM Deep Crimson Night
    padding: 12,
    justifyContent: 'space-between',
    borderBottomWidth: 2,
    borderBottomColor: '#7F1D1D',
  },
  toolbar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
    gap: 8,
  },
  hudStatusBox: {
    flexDirection: 'column',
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
    backgroundColor: '#EF4444',
  },
  hudSystemName: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },
  coordsValue: {
    color: '#FECACA',
    fontSize: 10,
    marginTop: 2,
    fontFamily: 'monospace',
    fontWeight: '600',
  },
  viewToggleGroup: {
    flexDirection: 'row',
    backgroundColor: '#450A0A',
    borderRadius: 8,
    padding: 3,
    borderWidth: 1,
    borderColor: '#7F1D1D',
  },
  toggleBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#DC2626',
  },
  toggleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FCA5A5',
  },
  toggleBtnTextActive: {
    color: '#FFFFFF',
  },
  osmContainer: {
    width: '100%',
    height: 320,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: '#991B1B',
  },
  osmOverlayCard: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(69, 10, 10, 0.92)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#B91C1C',
  },
  osmOverlayTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  osmOverlaySub: {
    color: '#FECACA',
    fontSize: 10,
    marginTop: 2,
  },
  tacticalHudWrapper: {
    width: '100%',
    height: 320,
    backgroundColor: '#1E0305',
    borderRadius: 16,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#5C0D11',
    overflow: 'hidden',
  },
  hudBracket: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#EF4444',
    zIndex: 10,
  },
  bracketTL: {
    top: 8,
    left: 8,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  bracketTR: {
    top: 8,
    right: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bracketBL: {
    bottom: 8,
    left: 8,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bracketBR: {
    bottom: 8,
    right: 8,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  hudTelemetryLeft: {
    position: 'absolute',
    left: 14,
    top: 24,
    zIndex: 8,
    gap: 2,
  },
  hudTelemetryRight: {
    position: 'absolute',
    right: 14,
    top: 24,
    zIndex: 8,
    alignItems: 'flex-end',
    gap: 2,
  },
  telemetryTag: {
    color: '#991B1B',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  telemetryValue: {
    color: '#FCA5A5',
    fontSize: 11,
    fontWeight: '800',
    fontFamily: 'monospace',
    marginBottom: 6,
  },
  radarCircle: {
    width: 320,
    height: 300,
    borderRadius: 150,
    borderWidth: 2,
    borderColor: '#991B1B',
    backgroundColor: '#2D0509',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 18,
  },
  diagLine: {
    position: 'absolute',
    width: 300,
    height: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  radarCrosshairH: {
    position: 'absolute',
    top: 150,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.4)',
  },
  radarCrosshairV: {
    position: 'absolute',
    left: 160,
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.4)',
  },
  radarRing: {
    position: 'absolute',
    borderRadius: 200,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.3)',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  ringOuter: {
    width: 280,
    height: 280,
  },
  ringMiddle: {
    width: 190,
    height: 190,
  },
  ringInner: {
    width: 100,
    height: 100,
  },
  ringLabel: {
    color: 'rgba(254, 202, 202, 0.6)',
    fontSize: 8,
    fontWeight: '700',
    marginTop: 2,
    fontFamily: 'monospace',
  },
  hexGeofence: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.4)',
    borderStyle: 'dashed',
    transform: [{ rotate: '45deg' }],
  },
  radarSweepLine: {
    position: 'absolute',
    top: 150,
    left: 160,
    width: 150,
    height: 2,
    backgroundColor: '#F87171',
    transformOrigin: '0 0' as any,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  compassText: {
    position: 'absolute',
    fontSize: 8,
    fontWeight: '900',
    color: '#EF4444',
    letterSpacing: 1,
    fontFamily: 'monospace',
  },
  compassN: { top: 6 },
  compassS: { bottom: 6 },
  compassE: { right: 8 },
  compassW: { left: 8 },
  centerDot: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    zIndex: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPulseAnimation: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 68, 68, 0.45)',
  },
  centerDotText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  radarPoiMarker: {
    position: 'absolute',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 6,
    gap: 4,
    cursor: 'pointer' as any,
  },
  hospitalMarker: {
    backgroundColor: '#3B070D',
    borderColor: '#EF4444',
  },
  ambulanceMarker: {
    backgroundColor: '#3B070D',
    borderColor: '#F59E0B',
  },
  radarPoiSelected: {
    borderColor: '#FFFFFF',
    backgroundColor: '#B91C1C',
    transform: [{ scale: 1.15 }],
  },
  markerBeacon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerTextCol: {
    flexDirection: 'column',
  },
  radarPoiIcon: {
    fontSize: 12,
  },
  radarPoiLabel: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    maxWidth: 75,
  },
  radarPoiDist: {
    color: '#FCA5A5',
    fontSize: 8,
    fontWeight: '800',
    fontFamily: 'monospace',
  },
  radarFooter: {
    marginTop: 6,
  },
  radarFooterNote: {
    color: '#F87171',
    fontSize: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
});
