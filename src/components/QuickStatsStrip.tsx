import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { PointOfInterest } from '../types/location';

interface QuickStatsStripProps {
  nearestPoi: (PointOfInterest & { distanceKm?: number; etaMinutes?: number }) | null;
  totalBedsAvailable: number;
  availableAmbulances: number;
  onCallHotline: (number: string) => void;
}

export const QuickStatsStrip: React.FC<QuickStatsStripProps> = React.memo(
  ({ nearestPoi, totalBedsAvailable, availableAmbulances, onCallHotline }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 640;

    return (
      <View style={[styles.container, isPhone && styles.containerPhone]}>
        {/* Metric 1: Fasilitas Terdekat */}
        <View style={[styles.metricCard, isPhone ? styles.metricCardPhone : styles.metricCardDesktop]}>
          <Text style={styles.metricLabel}>📍 TERDEKAT</Text>
          <Text style={styles.metricValue} numberOfLines={1}>
            {nearestPoi
              ? nearestPoi.name.split(' ').slice(0, 2).join(' ')
              : 'Mencari...'}
          </Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            {nearestPoi?.distanceKm ?? 0} km • {nearestPoi?.etaMinutes ?? 1} mnt tiba
          </Text>
        </View>

        {/* Metric 2: IGD Ready Beds */}
        <View style={[styles.metricCard, isPhone ? styles.metricCardPhone : styles.metricCardDesktop]}>
          <Text style={styles.metricLabel}>🛏️ BED IGD SIAP</Text>
          <Text style={[styles.metricValue, { color: '#4ADE80' }]}>
            {totalBedsAvailable} Kamar
          </Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            Live Update RS Malang
          </Text>
        </View>

        {/* Metric 3: Ambulans Standby */}
        <View style={[styles.metricCard, isPhone ? styles.metricCardPhone : styles.metricCardDesktop]}>
          <Text style={styles.metricLabel}>🚑 ARMADA SIAGA</Text>
          <Text style={[styles.metricValue, { color: '#FDE047' }]}>
            {availableAmbulances} Unit
          </Text>
          <Text style={styles.metricSub} numberOfLines={1}>
            GPS Active Tracking
          </Text>
        </View>

        {/* Metric 4: Hotline Cepat */}
        <TouchableOpacity
          style={[
            styles.metricCard,
            styles.hotlineCard,
            isPhone ? styles.metricCardPhone : styles.metricCardDesktop,
          ]}
          onPress={() => onCallHotline('118')}
          activeOpacity={0.8}
        >
          <Text style={[styles.metricLabel, { color: '#DC2626' }]}>📞 HOTLINE 118</Text>
          <Text style={[styles.metricValue, { color: '#991B1B' }]}>DARURAT</Text>
          <Text style={[styles.metricSub, { color: '#B91C1C' }]} numberOfLines={1}>
            Siaga 24 Jam UMM
          </Text>
        </TouchableOpacity>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#450A0A',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#7F1D1D',
  },
  containerPhone: {
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },
  metricCard: {
    backgroundColor: '#5C0D11',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#991B1B',
  },
  metricCardDesktop: {
    flex: 1,
  },
  metricCardPhone: {
    width: '48.8%',
  },
  hotlineCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FCA5A5',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FCA5A5',
    letterSpacing: 0.4,
  },
  metricValue: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
  },
  metricSub: {
    fontSize: 9,
    color: '#FECACA',
    marginTop: 2,
    fontWeight: '600',
  },
});
