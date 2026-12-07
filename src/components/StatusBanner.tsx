import React from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';

interface StatusBannerProps {
  isLoading: boolean;
  isPermissionGranted: boolean;
  trackingMode: 'stationary' | 'walking' | 'emergency_transit';
  error: string | null;
  activeEmergency: boolean;
}

export const StatusBanner: React.FC<StatusBannerProps> = React.memo(
  ({ isLoading, isPermissionGranted, trackingMode, error, activeEmergency }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 600;

    if (activeEmergency) {
      return (
        <View style={[styles.banner, styles.emergencyBanner]}>
          <Text style={styles.emergencyText}>🚨 STATUS DARURAT AKTIF — AMBULANS SEDANG MENUJU LOKASI</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={[styles.banner, styles.warningBanner]}>
          <Text style={styles.warningText}>⚠️ {error}</Text>
        </View>
      );
    }

    return (
      <View style={[styles.banner, styles.infoBanner]}>
        <View style={styles.indicatorContainer}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isPermissionGranted ? '#10B981' : '#F59E0B' },
            ]}
          />
          <Text style={[styles.infoText, isPhone && { fontSize: 11 }]} numberOfLines={1}>
            {isLoading
              ? 'Mencari sinyal GPS...'
              : `LBS Aktif • ${
                  trackingMode === 'stationary'
                    ? 'Hemat Daya'
                    : trackingMode === 'walking'
                    ? 'Bergerak'
                    : 'Darurat Akurat'
                }`}
          </Text>
        </View>
        {!isPhone && (
          <Text style={styles.subText}>16ms Profile: 60 FPS • Haversine Ready</Text>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  banner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  emergencyBanner: {
    backgroundColor: '#DC2626',
  },
  emergencyText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    textAlign: 'center',
    width: '100%',
  },
  warningBanner: {
    backgroundColor: '#FEF3C7',
  },
  warningText: {
    color: '#92400E',
    fontSize: 12,
  },
  infoBanner: {
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  indicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  infoText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  subText: {
    fontSize: 11,
    color: '#6B7280',
    fontStyle: 'italic',
  },
});
