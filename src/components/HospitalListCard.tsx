import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { PointOfInterest } from '../types/location';

interface HospitalListCardProps {
  pois: (PointOfInterest & { distanceKm?: number; etaMinutes?: number })[];
  selectedPoiId: string | null;
  onSelectPoi: (id: string | null) => void;
  filterCategory: 'all' | 'hospital' | 'ambulance';
  onFilterChange: (category: 'all' | 'hospital' | 'ambulance') => void;
  onEmergencyDispatch: (poi: PointOfInterest) => void;
}

export const HospitalListCard: React.FC<HospitalListCardProps> = React.memo(
  ({
    pois,
    selectedPoiId,
    onSelectPoi,
    filterCategory,
    onFilterChange,
    onEmergencyDispatch,
  }) => {
    const filteredList = React.useMemo(() => {
      if (filterCategory === 'all') return pois;
      return pois.filter((item) =>
        filterCategory === 'hospital'
          ? item.category === 'hospital'
          : item.category === 'ambulance' || item.category === 'first_responder'
      );
    }, [pois, filterCategory]);

    const renderItem = ({ item }: { item: PointOfInterest & { distanceKm?: number; etaMinutes?: number } }) => {
      const isSelected = selectedPoiId === item.id;
      const isHospital = item.category === 'hospital';

      return (
        <TouchableOpacity
          style={[styles.card, isSelected && styles.selectedCard]}
          onPress={() => onSelectPoi(isSelected ? null : item.id)}
          activeOpacity={0.8}
        >
          <View style={styles.cardHeader}>
            <View style={styles.titleRow}>
              <Text style={styles.categoryBadge}>
                {isHospital ? '🏥 RUMAH SAKIT' : '🚑 AMBULANS / RELAWAN'}
              </Text>
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>📍 {item.distanceKm ?? 0} km</Text>
              </View>
            </View>

            <Text style={styles.nameText}>{item.name}</Text>
            {item.address && <Text style={styles.addressText}>{item.address}</Text>}
          </View>

          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.etaText}>
                ⏱️ Estimasi Tiba: <Text style={styles.etaHighlight}>{item.etaMinutes ?? 1} Menit</Text>
              </Text>
              {item.availableBeds !== undefined && (
                <Text style={styles.bedsText}>
                  🛏️ IGD: <Text style={styles.bedsHighlight}>{item.availableBeds} Kamar Siap</Text>
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => onEmergencyDispatch(item)}
            >
              <Text style={styles.actionButtonText}>
                {isHospital ? 'Hubungi RS' : 'Panggil Unit'}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      );
    };

    return (
      <View style={styles.container}>
        <View style={styles.filterBar}>
          <TouchableOpacity
            style={[styles.filterChip, filterCategory === 'all' && styles.filterChipActive]}
            onPress={() => onFilterChange('all')}
          >
            <Text style={[styles.filterText, filterCategory === 'all' && styles.filterTextActive]}>
              Semua ({pois.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filterCategory === 'hospital' && styles.filterChipActive]}
            onPress={() => onFilterChange('hospital')}
          >
            <Text style={[styles.filterText, filterCategory === 'hospital' && styles.filterTextActive]}>
              Rumah Sakit
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filterCategory === 'ambulance' && styles.filterChipActive]}
            onPress={() => onFilterChange('ambulance')}
          >
            <Text style={[styles.filterText, filterCategory === 'ambulance' && styles.filterTextActive]}>
              Ambulans & Relawan
            </Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={4}
          maxToRenderPerBatch={4}
          windowSize={5}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 12,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#2563EB',
  },
  filterText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedCard: {
    borderColor: '#2563EB',
    borderWidth: 2,
    backgroundColor: '#EFF6FF',
  },
  cardHeader: {
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  distanceBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4F46E5',
  },
  nameText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  addressText: {
    fontSize: 12,
    color: '#64748B',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  etaText: {
    fontSize: 11,
    color: '#475569',
  },
  etaHighlight: {
    fontWeight: '700',
    color: '#059669',
  },
  bedsText: {
    fontSize: 11,
    color: '#475569',
    marginTop: 2,
  },
  bedsHighlight: {
    fontWeight: '700',
    color: '#D97706',
  },
  actionButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
