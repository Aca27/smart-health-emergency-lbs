import React from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';

interface TopSearchBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  filterCategory: 'all' | 'hospital' | 'ambulance';
  onFilterChange: (category: 'all' | 'hospital' | 'ambulance') => void;
  poisCount: number;
  hospitalsCount: number;
  ambulancesCount: number;
}

export const TopSearchBar: React.FC<TopSearchBarProps> = React.memo(
  ({
    searchQuery,
    onSearchChange,
    filterCategory,
    onFilterChange,
    poisCount,
    hospitalsCount,
    ambulancesCount,
  }) => {
    return (
      <View style={styles.topContainer}>
        {/* Main Search Input */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.input}
            placeholder="Ketik nama RS (UMM, Hermina, RSSA), ambulans, atau nama jalan..."
            placeholderTextColor="#991B1B"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange('')} style={styles.clearBtn}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Category Pills Bar */}
        <View style={styles.filterPillsRow}>
          <TouchableOpacity
            style={[styles.pill, filterCategory === 'all' && styles.pillActive]}
            onPress={() => onFilterChange('all')}
          >
            <Text style={[styles.pillText, filterCategory === 'all' && styles.pillTextActive]}>
              Semua Fasilitas ({poisCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pill, filterCategory === 'hospital' && styles.pillActive]}
            onPress={() => onFilterChange('hospital')}
          >
            <Text style={[styles.pillText, filterCategory === 'hospital' && styles.pillTextActive]}>
              🏥 Rumah Sakit ({hospitalsCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.pill, filterCategory === 'ambulance' && styles.pillActive]}
            onPress={() => onFilterChange('ambulance')}
          >
            <Text style={[styles.pillText, filterCategory === 'ambulance' && styles.pillTextActive]}>
              🚑 Ambulans & Relawan ({ambulancesCount})
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  topContainer: {
    backgroundColor: '#7F1D1D', // UMM Red
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#991B1B',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 2,
    borderColor: '#FCA5A5',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: '#7F1D1D',
    fontWeight: '600',
    outlineStyle: 'none' as any,
  },
  clearBtn: {
    padding: 4,
  },
  clearText: {
    color: '#991B1B',
    fontWeight: '800',
    fontSize: 14,
  },
  filterPillsRow: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
    flexWrap: 'wrap',
  },
  pill: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  pillActive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  pillText: {
    fontSize: 11,
    color: '#FEE2E2',
    fontWeight: '700',
  },
  pillTextActive: {
    color: '#7F1D1D',
  },
});
