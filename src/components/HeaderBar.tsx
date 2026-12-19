import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { UserMedicalProfile } from '../types/location';

interface HeaderBarProps {
  userProfile: UserMedicalProfile;
  onOpenProfile: () => void;
  onOpenVault: () => void;
  vaultCount: number;
}

export const HeaderBar: React.FC<HeaderBarProps> = React.memo(
  ({ userProfile, onOpenProfile, onOpenVault, vaultCount }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 600;
    const isTinyPhone = width < 390;
    const initials = React.useMemo(() => {
      const parts = userProfile.fullName.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) return 'MR';
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }, [userProfile.fullName]);

    return (
      <View style={[styles.header, isPhone && styles.headerPhone]}>
        <View style={styles.brandRow}>
          <View style={[styles.logoBadge, isPhone && styles.logoBadgePhone]}>
            <Text style={[styles.logoIcon, isPhone && styles.logoIconPhone]}>🚑</Text>
          </View>
          <View style={styles.brandTextWrap}>
            <View style={styles.titleWithTag}>
              <Text style={[styles.brandTitle, isPhone && styles.brandTitlePhone]} numberOfLines={1}>
                MEDRESCUE LBS
              </Text>
              {!isTinyPhone && (
                <View style={styles.sdgTag}>
                  <Text style={styles.sdgTagText}>UMM RED</Text>
                </View>
              )}
              {!isPhone && (
                <View style={styles.sdgBadge}>
                  <Text style={styles.sdgBadgeText}>M-3 REALTIME</Text>
                </View>
              )}
            </View>
            <Text style={[styles.brandSubtitle, isPhone && styles.brandSubtitlePhone]} numberOfLines={1}>
              {isPhone ? 'RxJS & Real-Time LBS UMM' : 'Real-Time RxJS Pipeline & Secure Storage'}
            </Text>
          </View>
        </View>

        <View style={styles.rightActions}>
          {/* Button 1: Scoped Storage Document Vault */}
          <TouchableOpacity
            style={[styles.vaultChip, isPhone && styles.chipCompact]}
            onPress={onOpenVault}
            activeOpacity={0.8}
          >
            <Text style={styles.vaultIcon}>🗄️</Text>
            <View style={styles.vaultTextContainer}>
              <Text style={[styles.vaultTitle, isPhone && styles.chipTitlePhone]}>Vault</Text>
              <Text style={styles.vaultBadge}>
                {isTinyPhone ? `${vaultCount}` : `${vaultCount} Dok`}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Button 2: Encrypted Medical ID */}
          <TouchableOpacity
            style={[styles.profileChip, isPhone && styles.chipCompact]}
            onPress={onOpenProfile}
            activeOpacity={0.8}
          >
            <View style={[styles.profileAvatar, isPhone && styles.profileAvatarPhone]}>
              <Text style={styles.profileAvatarText}>{initials}</Text>
            </View>
            {!isTinyPhone && (
              <View style={styles.profileTextContainer}>
                <Text style={[styles.profileName, isPhone && styles.chipTitlePhone]} numberOfLines={1}>
                  {userProfile.fullName.split(' ')[0]}
                </Text>
                <Text style={styles.profileMeta}>🔐 ID</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#7F1D1D',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#991B1B',
    gap: 8,
  },
  headerPhone: {
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    flexShrink: 1,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  logoBadgePhone: {
    width: 34,
    height: 34,
    borderRadius: 9,
  },
  logoIcon: {
    fontSize: 20,
  },
  logoIconPhone: {
    fontSize: 17,
  },
  brandTextWrap: {
    flex: 1,
    flexShrink: 1,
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
    letterSpacing: 0.6,
  },
  brandTitlePhone: {
    fontSize: 13.5,
  },
  sdgTag: {
    backgroundColor: '#991B1B',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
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
    borderRadius: 5,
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
  brandSubtitlePhone: {
    fontSize: 9.5,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  vaultChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 5,
    minHeight: 36,
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    gap: 5,
    minHeight: 36,
  },
  chipCompact: {
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  chipTitlePhone: {
    fontSize: 10,
  },
  vaultIcon: {
    fontSize: 13,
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
  profileAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarPhone: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  profileAvatarText: {
    color: '#7F1D1D',
    fontWeight: '900',
    fontSize: 9,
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
