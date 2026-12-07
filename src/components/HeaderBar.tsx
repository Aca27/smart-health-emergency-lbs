import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { UserMedicalProfile } from '../types/location';

interface HeaderBarProps {
  userProfile: UserMedicalProfile;
  onOpenProfile: () => void;
  onOpenVault: () => void;
  vaultCount: number;
}

export const HeaderBar: React.FC<HeaderBarProps> = React.memo(
  ({ userProfile, onOpenProfile, onOpenVault, vaultCount }) => {
    return (
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoIcon}>🚑</Text>
          </View>
          <View>
            <View style={styles.titleWithTag}>
              <Text style={styles.brandTitle}>MEDRESCUE LBS</Text>
              <View style={styles.sdgTag}>
                <Text style={styles.sdgTagText}>UMM RED</Text>
              </View>
              <View style={styles.sdgBadge}>
                <Text style={styles.sdgBadgeText}>M-2 SECURE</Text>
              </View>
            </View>
            <Text style={styles.brandSubtitle}>
              Offline-First & Secure Storage Architecture
            </Text>
          </View>
        </View>

        <View style={styles.rightActions}>
          {/* Button 1: Scoped Storage Document Vault */}
          <TouchableOpacity style={styles.vaultChip} onPress={onOpenVault} activeOpacity={0.8}>
            <Text style={styles.vaultIcon}>🗄️</Text>
            <View style={styles.vaultTextContainer}>
              <Text style={styles.vaultTitle}>Vault</Text>
              <Text style={styles.vaultBadge}>{vaultCount} Dokumen</Text>
            </View>
          </TouchableOpacity>

          {/* Button 2: Encrypted Medical ID */}
          <TouchableOpacity style={styles.profileChip} onPress={onOpenProfile} activeOpacity={0.8}>
            <View style={styles.profileAvatar}>
              <Text style={styles.profileAvatarText}>NA</Text>
            </View>
            <View style={styles.profileTextContainer}>
              <Text style={styles.profileName} numberOfLines={1}>
                {userProfile.fullName.split(' ')[0]}
              </Text>
              <Text style={styles.profileMeta}>🔐 SecureStore</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#7F1D1D', // UMM Crimson Maroon
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#991B1B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  logoIcon: {
    fontSize: 22,
  },
  titleWithTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  sdgTag: {
    backgroundColor: '#991B1B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F87171',
  },
  sdgTagText: {
    color: '#FEF2F2',
    fontSize: 8,
    fontWeight: '800',
  },
  sdgBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  sdgBadgeText: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '800',
  },
  brandSubtitle: {
    color: '#FEE2E2',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  vaultChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 6,
  },
  vaultIcon: {
    fontSize: 14,
  },
  vaultTextContainer: {
    justifyContent: 'center',
  },
  vaultTitle: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  vaultBadge: {
    color: '#FDE047',
    fontSize: 8,
    fontWeight: '700',
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 6,
  },
  profileAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: '#7F1D1D',
    fontWeight: '900',
    fontSize: 10,
  },
  profileTextContainer: {
    justifyContent: 'center',
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  profileMeta: {
    color: '#4ADE80',
    fontSize: 8,
    fontWeight: '700',
  },
});
