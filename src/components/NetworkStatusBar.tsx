import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { ConnectionStatus } from '../services/realtimeStreamService';

interface NetworkStatusBarProps {
  connectionStatus: ConnectionStatus;
  pendingQueueCount?: number;
  appStateLabel?: string;
  liveEventNote?: string | null;
  onReconnect: () => void;
  onToggleSimulateOffline: () => void;
}

/**
 * Komponen: NetworkStatusBar (Graceful Offline Fallback & Connection Indicator)
 * Milestone 3 / Sub-CPMK 9
 */
export const NetworkStatusBar: React.FC<NetworkStatusBarProps> = React.memo(
  ({
    connectionStatus,
    pendingQueueCount = 0,
    appStateLabel = 'active',
    liveEventNote = null,
    onReconnect,
    onToggleSimulateOffline,
  }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 600;

    const isConnected = connectionStatus === 'connected';
    const isReconnecting = connectionStatus === 'reconnecting';
    const isDisconnected = connectionStatus === 'disconnected';

    return (
      <View
        style={[
          styles.container,
          isPhone && styles.containerPhone,
          isConnected
            ? styles.connectedBg
            : isReconnecting
            ? styles.reconnectingBg
            : styles.disconnectedBg,
        ]}
      >
        <View style={styles.leftInfoRow}>
          <View
            style={[
              styles.pulseDot,
              isConnected
                ? styles.pulseDotGreen
                : isReconnecting
                ? styles.pulseDotYellow
                : styles.pulseDotRed,
            ]}
          />
          <View style={{ flex: 1 }}>
            <Text style={[styles.statusTitle, isPhone && styles.statusTitlePhone]} numberOfLines={1}>
              {isConnected
                ? '🟢 REAL-TIME PIPELINE: TERHUBUNG'
                : isReconnecting
                ? '🟡 MEMULIHKAN KONEKSI...'
                : '🔴 OFFLINE — CACHE LOKAL AKTIF'}
            </Text>
            <Text style={styles.statusSubtitle} numberOfLines={1}>
              {isConnected
                ? liveEventNote
                  ? `${liveEventNote} (${appStateLabel.toUpperCase()})`
                  : `Telemetri Live (${appStateLabel.toUpperCase()}) • Cache lokal siap`
                : isReconnecting
                ? 'Menghubungkan ulang pipeline RxJS & antrean...'
                : pendingQueueCount > 0
                ? `${pendingQueueCount} sinyal antre untuk disinkronkan otomatis`
                : 'Menggunakan snapshot lokal (Graceful Offline Fallback)'}
            </Text>
          </View>
        </View>

        <View style={styles.rightActionsRow}>
          {isDisconnected && (
            <TouchableOpacity style={styles.reconnectBtn} onPress={onReconnect} activeOpacity={0.8}>
              <Text style={styles.reconnectBtnText}>🔄 Hubungkan</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.simulateToggleBtn}
            onPress={onToggleSimulateOffline}
            activeOpacity={0.8}
          >
            <Text style={styles.simulateToggleText}>
              {isConnected ? 'Simulasi Offline' : 'Kembali Online'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    flexWrap: 'wrap',
    gap: 8,
  },
  containerPhone: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  connectedBg: {
    backgroundColor: '#064E3B',
    borderBottomColor: '#059669',
  },
  reconnectingBg: {
    backgroundColor: '#78350F',
    borderBottomColor: '#D97706',
  },
  disconnectedBg: {
    backgroundColor: '#7F1D1D',
    borderBottomColor: '#DC2626',
  },
  leftInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 180,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  pulseDotGreen: {
    backgroundColor: '#34D399',
  },
  pulseDotYellow: {
    backgroundColor: '#FBBF24',
  },
  pulseDotRed: {
    backgroundColor: '#F87171',
  },
  statusTitle: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  statusTitlePhone: {
    fontSize: 9.5,
  },
  statusSubtitle: {
    color: '#E2E8F0',
    fontSize: 9,
    fontWeight: '500',
    marginTop: 1,
  },
  rightActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reconnectBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    minHeight: 28,
    justifyContent: 'center',
  },
  reconnectBtnText: {
    color: '#991B1B',
    fontSize: 9.5,
    fontWeight: '800',
  },
  simulateToggleBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    minHeight: 28,
    justifyContent: 'center',
  },
  simulateToggleText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '700',
  },
});
