import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Alert } from 'react-native';
import { EmergencyAlert } from '../types/emergency';

interface PanicButtonModalProps {
  visible: boolean;
  activeAlert: EmergencyAlert | null;
  onTrigger: () => void;
  onCancel: () => void;
}

export const PanicButtonModal: React.FC<PanicButtonModalProps> = React.memo(
  ({ visible, activeAlert, onTrigger, onCancel }) => {
    return (
      <>
        {/* Floating Panic Button on Main Screen */}
        <View style={styles.floatingButtonContainer}>
          <TouchableOpacity
            style={styles.panicButton}
            onPress={onTrigger}
            activeOpacity={0.85}
          >
            <Text style={styles.panicIcon}>🚨</Text>
            <Text style={styles.panicText}>PANIC BUTTON</Text>
            <Text style={styles.panicSubtext}>Kirim Sinyal Darurat</Text>
          </TouchableOpacity>
        </View>

        {/* Modal when Emergency is Triggered */}
        <Modal
          visible={visible && !!activeAlert}
          transparent={true}
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.alertPulse}>
                <Text style={styles.alertPulseIcon}>🚨</Text>
              </View>

              <Text style={styles.modalTitle}>SINYAL GAWAT DARURAT DIAKTIFKAN</Text>
              <Text style={styles.modalSubtitle}>
                Lokasi GPS Anda berhasil disiarkan ke unit ambulans dan fasilitas medis terdekat.
              </Text>

              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Pengirim: <Text style={styles.infoValue}>Nadila Aliza (NIM: 202410370110111)</Text></Text>
                <Text style={styles.infoLabel}>Prioritas: <Text style={styles.infoValueCritical}>P1 (Kritis / Triage Merah)</Text></Text>
                <Text style={styles.infoLabel}>Unit Ditugaskan: <Text style={styles.infoValue}>Ambulans Siaga UMM (118)</Text></Text>
                <Text style={styles.infoLabel}>Estimasi Tiba: <Text style={styles.infoValue}>~4 Menit (Sesuai Kalkulasi Haversine)</Text></Text>
              </View>

              <TouchableOpacity
                style={styles.cancelAlertButton}
                onPress={() => {
                  Alert.alert(
                    'Batalkan Sinyal Darurat',
                    'Apakah Anda yakin ingin membatalkan sinyal darurat ini?',
                    [
                      { text: 'Tidak', style: 'cancel' },
                      { text: 'Ya, Batalkan', style: 'destructive', onPress: onCancel },
                    ]
                  );
                }}
              >
                <Text style={styles.cancelAlertText}>Batalkan Sinyal (False Alarm)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </>
    );
  }
);

const styles = StyleSheet.create({
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    zIndex: 99,
  },
  panicButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  panicIcon: {
    fontSize: 24,
  },
  panicText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  panicSubtext: {
    color: '#FEE2E2',
    fontSize: 10,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    alignItems: 'center',
  },
  alertPulse: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  alertPulseIcon: {
    fontSize: 36,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#991B1B',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 16,
  },
  infoBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    width: '100%',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  infoLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  infoValue: {
    fontWeight: '700',
    color: '#1E293B',
  },
  infoValueCritical: {
    fontWeight: '800',
    color: '#DC2626',
  },
  cancelAlertButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  cancelAlertText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
});
