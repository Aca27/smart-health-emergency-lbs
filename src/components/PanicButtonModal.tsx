import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { EmergencyAlert, TriageLevel } from '../types/emergency';

interface PanicButtonModalProps {
  visible: boolean;
  activeAlert: EmergencyAlert | null;
  onTrigger: (triage: TriageLevel, notes: string) => void;
  onCancel: () => void;
}

export const PanicButtonModal: React.FC<PanicButtonModalProps> = React.memo(
  ({ visible, activeAlert, onTrigger, onCancel }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 600;
    const [isTriggerModalOpen, setIsTriggerModalOpen] = useState(false);
    const [selectedTriage, setSelectedTriage] = useState<TriageLevel>('P1_CRITICAL');
    const [emergencyNotes, setEmergencyNotes] = useState('Dibutuhkan ambulans segera!');

    // Reanimated 60 FPS micro-interactions (pulse & spring press)
    const pulseScale = useSharedValue(1);
    const pressScale = useSharedValue(1);

    useEffect(() => {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.04, { duration: 750, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.0, { duration: 750, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      // Architect's Audit Check 3: Cancel Reanimated animations on unmount
      return () => {
        cancelAnimation(pulseScale);
        cancelAnimation(pressScale);
      };
    }, [pulseScale, pressScale]);

    const animatedBtnStyle = useAnimatedStyle(() => ({
      transform: [{ scale: pulseScale.value * pressScale.value }],
    }));

    const handleConfirmTrigger = () => {
      setIsTriggerModalOpen(false);
      onTrigger(selectedTriage, emergencyNotes);
    };

    return (
      <>
        {/* Floating Glowing Panic Button with Reanimated Pulse & Spring */}
        <Animated.View
          style={[
            styles.floatingButtonContainer,
            isPhone && styles.floatingButtonContainerPhone,
            animatedBtnStyle,
          ]}
        >
          <TouchableOpacity
            style={[styles.panicButton, isPhone && styles.panicButtonPhone]}
            onPressIn={() => {
              pressScale.value = withSpring(0.94, { damping: 12, stiffness: 220 });
            }}
            onPressOut={() => {
              pressScale.value = withSpring(1.0, { damping: 12, stiffness: 220 });
            }}
            onPress={() => setIsTriggerModalOpen(true)}
            activeOpacity={0.9}
          >
            <View style={[styles.panicIconContainer, isPhone && styles.panicIconContainerPhone]}>
              <Text style={[styles.panicIcon, isPhone && { fontSize: 17 }]}>🚨</Text>
            </View>
            <View style={styles.panicTextColumn}>
              <Text style={[styles.panicText, isPhone && styles.panicTextPhone]}>PANIC BUTTON</Text>
              <Text style={[styles.panicSubtext, isPhone && { fontSize: 9 }]}>
                {isPhone ? 'Darurat Medis' : 'Kirim Sinyal Medis Darurat'}
              </Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Modal 1: Select Triage & Confirm Dispatch (Wrapped in KeyboardAvoidingView) */}
        <Modal
          visible={isTriggerModalOpen}
          transparent={true}
          animationType="fade"
        >
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={[styles.modalCard, isPhone && styles.modalCardPhone]}>
              <ScrollView
                style={{ width: '100%' }}
                contentContainerStyle={{ alignItems: 'center' }}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.warningIconBadge}>
                  <Text style={{ fontSize: 32 }}>⚠️</Text>
                </View>
              <Text style={styles.modalTitle}>Aktivasi Sinyal Darurat Medis</Text>
              <Text style={styles.modalSubtitle}>
                Pilih tingkat kedaruratan (*Triage Level*) agar unit medis terdekat dapat menyiapkan perlengkapan yang sesuai.
              </Text>

              {/* Triage Level Selector */}
              <View style={styles.triageContainer}>
                <TouchableOpacity
                  style={[
                    styles.triageOption,
                    selectedTriage === 'P1_CRITICAL' && styles.triageP1Active,
                  ]}
                  onPress={() => setSelectedTriage('P1_CRITICAL')}
                >
                  <Text style={styles.triageOptionTitle}>🔴 P1: KRITIS (Trauma / Jantung / Cedera Parah)</Text>
                  <Text style={styles.triageOptionSub}>Mendapat prioritas ambulans sirine gawat darurat tercepat.</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.triageOption,
                    selectedTriage === 'P2_URGENT' && styles.triageP2Active,
                  ]}
                  onPress={() => setSelectedTriage('P2_URGENT')}
                >
                  <Text style={styles.triageOptionTitle}>🟡 P2: MENDESAK (Patah Tulang / Perdarahan)</Text>
                  <Text style={styles.triageOptionSub}>Unit responder pertolongan pertama disiagakan.</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.triageOption,
                    selectedTriage === 'P3_NON_URGENT' && styles.triageP3Active,
                  ]}
                  onPress={() => setSelectedTriage('P3_NON_URGENT')}
                >
                  <Text style={styles.triageOptionTitle}>🟢 P3: NON-KRITIS (Pertolongan Umum / P3K)</Text>
                  <Text style={styles.triageOptionSub}>Penanganan rawat jalan / evakuasi standar.</Text>
                </TouchableOpacity>
              </View>

              {/* Emergency Notes Input */}
              <View style={styles.notesContainer}>
                <Text style={styles.notesLabel}>Catatan Lokasi / Kondisi Singkat:</Text>
                <TextInput
                  style={styles.notesInput}
                  value={emergencyNotes}
                  onChangeText={setEmergencyNotes}
                  placeholder="Misal: Korban berada di dekat gerbang 3 UMM..."
                  placeholderTextColor="#94A3B8"
                />
              </View>

              {/* Buttons */}
              <View style={styles.modalActionRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setIsTriggerModalOpen(false)}
                >
                  <Text style={styles.cancelBtnText}>Batal</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.sendEmergencyBtn}
                  onPress={handleConfirmTrigger}
                >
                  <Text style={styles.sendEmergencyBtnText}>🚨 SIARKAN SINYAL</Text>
                </TouchableOpacity>
              </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Modal 2: Active Dispatch Tracker (Shown when alert is triggered) */}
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

              <Text style={styles.modalTitle}>SINYAL GAWAT DARURAT AKTIF</Text>
              <Text style={styles.modalSubtitle}>
                GPS real-time Anda telah disiarkan ke jaringan RS & armada ambulans Malang.
              </Text>

              <View style={styles.infoBox}>
                <Text style={styles.infoLabel}>Pengirim: <Text style={styles.infoValue}>Nadila Aliza (202410370110111)</Text></Text>
                <Text style={styles.infoLabel}>Tingkat Kedaruratan: <Text style={styles.infoValueCritical}>{activeAlert?.triage}</Text></Text>
                <Text style={styles.infoLabel}>Unit Ditugaskan: <Text style={styles.infoValue}>{activeAlert?.assignedAmbulanceName || 'Ambulans Siaga UMM'}</Text></Text>
                <Text style={styles.infoLabel}>Catatan: <Text style={styles.infoValue}>{activeAlert?.notes}</Text></Text>
                <Text style={styles.infoLabel}>Estimasi Tiba: <Text style={[styles.infoValue, { color: '#059669' }]}>~3 - 5 Menit (Haversine)</Text></Text>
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
    bottom: 22,
    right: 20,
    zIndex: 99,
  },
  floatingButtonContainerPhone: {
    bottom: 16,
    right: 14,
  },
  panicButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 30,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 2,
    borderColor: '#FCA5A5',
    gap: 10,
    cursor: 'pointer' as any,
  },
  panicButtonPhone: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 26,
    gap: 8,
  },
  panicIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#B91C1C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panicIconContainerPhone: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  panicIcon: {
    fontSize: 20,
  },
  panicTextColumn: {
    flexDirection: 'column',
  },
  panicText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 0.8,
  },
  panicTextPhone: {
    fontSize: 12.5,
  },
  panicSubtext: {
    color: '#FEE2E2',
    fontSize: 10,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 500,
    maxHeight: '88%',
    alignItems: 'center',
  },
  modalCardPhone: {
    padding: 18,
    borderRadius: 20,
  },
  warningIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  triageContainer: {
    width: '100%',
    gap: 8,
    marginBottom: 14,
  },
  triageOption: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    cursor: 'pointer' as any,
  },
  triageP1Active: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  triageP2Active: {
    borderColor: '#D97706',
    backgroundColor: '#FFFBEB',
  },
  triageP3Active: {
    borderColor: '#059669',
    backgroundColor: '#F0FDF4',
  },
  triageOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  triageOptionSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  notesContainer: {
    width: '100%',
    marginBottom: 16,
  },
  notesLabel: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '700',
    marginBottom: 6,
  },
  notesInput: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    outlineStyle: 'none' as any,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#64748B',
    fontWeight: '700',
    fontSize: 13,
  },
  sendEmergencyBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendEmergencyBtnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 0.5,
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
