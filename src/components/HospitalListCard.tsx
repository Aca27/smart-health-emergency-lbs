import React, { useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { PointOfInterest } from '../types/location';
import { SkeletonLoader } from './SkeletonLoader';

interface HospitalListCardProps {
  pois: (PointOfInterest & { distanceKm?: number; etaMinutes?: number })[];
  selectedPoiId: string | null;
  onSelectPoi: (id: string | null) => void;
  onEmergencyDispatch: (poi: PointOfInterest) => void;
  onCallPhone: (phone: string, name: string) => void;
  nestedInScroll?: boolean;
  isLoading?: boolean;
}

export const HospitalListCard: React.FC<HospitalListCardProps> = React.memo(
  ({
    pois,
    selectedPoiId,
    onSelectPoi,
    onEmergencyDispatch,
    onCallPhone,
    nestedInScroll = false,
    isLoading = false,
  }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 600;
    const renderItem = useCallback(
      ({
        item,
        index,
      }: {
        item: PointOfInterest & { distanceKm?: number; etaMinutes?: number };
        index: number;
      }) => {
        const isSelected = selectedPoiId === item.id;
        const isHospital = item.category === 'hospital';
        const bedPercent = item.totalBeds ? Math.round(((item.availableBeds || 0) / item.totalBeds) * 100) : null;

        return (
          <Animated.View entering={FadeInDown.delay(Math.min(index * 45, 220)).duration(280)}>
            <TouchableOpacity
              style={[styles.card, isSelected && styles.selectedCard]}
              onPress={() => onSelectPoi(isSelected ? null : item.id)}
              activeOpacity={0.88}
            >
            {/* Card Top Row: Category + Distance */}
            <View style={styles.cardHeader}>
              <View style={styles.badgeRow}>
                <View
                  style={[
                    styles.categoryBadge,
                    isHospital ? styles.catHospital : styles.catAmbulance,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isHospital ? styles.catTextHospital : styles.catTextAmbulance,
                    ]}
                  >
                    {isHospital ? '🏥 RUMAH SAKIT' : item.category === 'first_responder' ? '🩺 RELAWAN MEDIS' : '🚑 UNIT AMBULANS'}
                  </Text>
                </View>

                {item.rating && (
                  <View style={styles.ratingBadge}>
                    <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
                  </View>
                )}
              </View>

              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>📍 {item.distanceKm ?? 0} km</Text>
              </View>
            </View>

            {/* Title & Address */}
            <Text style={styles.nameText}>{item.name}</Text>
            {item.address && <Text style={styles.addressText} numberOfLines={1}>📍 {item.address}</Text>}

            {/* Tags Chips */}
            {item.tags && item.tags.length > 0 && (
              <View style={styles.tagsContainer}>
                {item.tags.map((tag, i) => (
                  <View key={i} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Bed Availability Bar (For Hospitals) */}
            {isHospital && item.availableBeds !== undefined && (
              <View style={styles.bedProgressContainer}>
                <View style={styles.bedTextRow}>
                  <Text style={styles.bedTitle}>🛏️ Ketersediaan Bed IGD:</Text>
                  <Text style={styles.bedCount}>
                    <Text style={styles.bedHighlight}>{item.availableBeds}</Text> / {item.totalBeds || 25} Kamar Siap
                  </Text>
                </View>
                <View style={styles.progressBarTrack}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${bedPercent || 60}%`,
                        backgroundColor: (item.availableBeds || 0) > 10 ? '#10B981' : '#F59E0B',
                      },
                    ]}
                  />
                </View>
              </View>
            )}

            {/* Card Footer: ETA + Action Buttons */}
            <View style={styles.cardFooter}>
              <View style={styles.etaContainer}>
                <Text style={styles.etaLabel}>Estimasi Tiba:</Text>
                <Text style={styles.etaValue}>⏱️ ~{item.etaMinutes ?? 1} Menit</Text>
              </View>

              <View style={styles.actionButtonGroup}>
                {item.phone && (
                  <TouchableOpacity
                    style={styles.callButton}
                    onPress={() => onCallPhone(item.phone!, item.name)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.callButtonText}>📞 Telepon</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[
                    styles.dispatchButton,
                    !isHospital && { backgroundColor: '#7F1D1D' },
                  ]}
                  onPress={() => onEmergencyDispatch(item)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dispatchButtonText}>
                    {isHospital ? '🚨 Hubungi RS' : '⚡ Panggil Unit'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
          </Animated.View>
        );
      },
      [selectedPoiId, onSelectPoi, onCallPhone, onEmergencyDispatch]
    );

    return (
      <View style={[styles.container, isPhone && styles.containerPhone]}>
        <View style={styles.listHeaderRow}>
          <Text style={styles.listHeaderTitle}>
            {isPhone ? '📋 FASILITAS TERDEKAT (HAVERSINE)' : '📋 DAFTAR FASILITAS TERURUT JARAK (HAVERSINE)'}
          </Text>
          <Text style={styles.listHeaderSub}>
            {isLoading ? 'Memuat...' : `${pois.length} titik siaga`}
          </Text>
        </View>

        {isLoading ? (
          <SkeletonLoader count={3} />
        ) : (
          <FlatList
            data={pois}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={[styles.listContent, isPhone && styles.listContentPhone]}
            showsVerticalScrollIndicator={false}
            scrollEnabled={!nestedInScroll}
            initialNumToRender={5}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>🏥🔍</Text>
                <Text style={styles.emptyTitle}>Fasilitas Tidak Ditemukan</Text>
                <Text style={styles.emptySubtitle}>
                  Coba ubah kata kunci pencarian di bagian atas layar.
                </Text>
              </View>
            }
          />
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
  },
  containerPhone: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingTop: 10,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  listHeaderTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#7F1D1D',
    letterSpacing: 0.4,
    flex: 1,
  },
  listHeaderSub: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 96,
    gap: 12,
  },
  listContentPhone: {
    paddingHorizontal: 12,
    paddingBottom: 96,
    gap: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    shadowColor: '#7F1D1D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  selectedCard: {
    borderColor: '#B91C1C',
    borderWidth: 2,
    backgroundColor: '#FFF5F5',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catHospital: {
    backgroundColor: '#FEE2E2',
  },
  catAmbulance: {
    backgroundColor: '#FEF3C7',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  catTextHospital: {
    color: '#991B1B',
  },
  catTextAmbulance: {
    color: '#B45309',
  },
  ratingBadge: {
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  distanceBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#991B1B',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  tagChip: {
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FFE4E6',
  },
  tagText: {
    fontSize: 10,
    color: '#9F1239',
    fontWeight: '600',
  },
  bedProgressContainer: {
    backgroundColor: '#FFF5F5',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  bedTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  bedTitle: {
    fontSize: 11,
    color: '#7F1D1D',
    fontWeight: '600',
  },
  bedCount: {
    fontSize: 11,
    color: '#0F172A',
    fontWeight: '600',
  },
  bedHighlight: {
    color: '#10B981',
    fontWeight: '800',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#FEE2E2',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#FEE2E2',
    paddingTop: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  etaContainer: {
    flexDirection: 'column',
  },
  etaLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '500',
  },
  etaValue: {
    fontSize: 13,
    fontWeight: '800',
    color: '#059669',
    marginTop: 1,
  },
  actionButtonGroup: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  callButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callButtonText: {
    color: '#991B1B',
    fontSize: 12,
    fontWeight: '700',
  },
  dispatchButton: {
    backgroundColor: '#B91C1C', // UMM Red
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    minHeight: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#B91C1C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  dispatchButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 36,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#7F1D1D',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
    textAlign: 'center',
  },
});
