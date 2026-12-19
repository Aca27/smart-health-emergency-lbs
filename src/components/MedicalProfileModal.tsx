import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { UserMedicalProfile } from '../types/location';

interface MedicalProfileModalProps {
  visible: boolean;
  profile: UserMedicalProfile;
  onClose: () => void;
  onSaveProfile: (updated: UserMedicalProfile) => Promise<void>;
}

export const MedicalProfileModal: React.FC<MedicalProfileModalProps> = React.memo(
  ({ visible, profile, onClose, onSaveProfile }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<UserMedicalProfile>(profile);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
      setFormData(profile);
    }, [profile]);

    const handleSave = async () => {
      setIsSaving(true);
      try {
        await onSaveProfile(formData);
        setIsEditing(false);
        Alert.alert(
          'Tersimpan Aman (SecureStore)',
          'Data rekam medis Anda berhasil dienkripsi dengan hardware-backed Keystore/Keychain.'
        );
      } catch {
        Alert.alert('Gagal', 'Terjadi kesalahan saat menyimpan ke SecureStore.');
      } finally {
        setIsSaving(false);
      }
    };

    return (
      <Modal visible={visible} transparent={true} animationType="slide">
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Text style={styles.headerIcon}>🔐</Text>
                <View>
                  <Text style={styles.title}>Rekam Medis Darurat (Medical ID)</Text>
                  <Text style={styles.subtitle}>Enkripsi Hardware-Backed (expo-secure-store)</Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
              {/* Security Shield Banner */}
              <View style={styles.securityBanner}>
                <Text style={styles.securityShieldIcon}>🛡️</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.securityBannerTitle}>Offline-First & Hardware Encrypted</Text>
                  <Text style={styles.securityBannerSub}>
                    Disimpan terisolasi di perangkat menggunakan AES-256 (Android Keystore / iOS Keychain). Siaga diakses tanpa koneksi internet.
                  </Text>
                </View>
              </View>

              {/* Form / Badge Card */}
              <View style={styles.badgeCard}>
                <View style={styles.badgeTop}>
                  <View style={styles.avatarLarge}>
                    <Text style={styles.avatarText}>NA</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{profile.fullName}</Text>
                    <Text style={styles.nim}>NIM: {profile.nim} • Lead Architect</Text>
                    <View style={styles.bloodTypePill}>
                      <Text style={styles.bloodTypeText}>🩸 Golongan: {formData.bloodType}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.divider} />

                {isEditing ? (
                  /* Edit Mode Inputs */
                  <View style={styles.formContainer}>
                    <Text style={styles.inputLabel}>Golongan Darah:</Text>
                    <TextInput
                      style={styles.textInput}
                      value={formData.bloodType}
                      onChangeText={(t) => setFormData({ ...formData, bloodType: t })}
                      placeholder="Contoh: O (Rhesus +)"
                    />

                    <Text style={styles.inputLabel}>Alergi Obat / Makanan:</Text>
                    <TextInput
                      style={styles.textInput}
                      value={formData.allergies}
                      onChangeText={(t) => setFormData({ ...formData, allergies: t })}
                      placeholder="Contoh: Alergi Penisilin, Paracetamol"
                    />

                    <Text style={styles.inputLabel}>Riwayat Penyakit Kronis:</Text>
                    <TextInput
                      style={styles.textInput}
                      value={formData.chronicConditions}
                      onChangeText={(t) => setFormData({ ...formData, chronicConditions: t })}
                      placeholder="Contoh: Asma Ringan, Riwayat Jantung"
                    />

                    <Text style={styles.inputLabel}>Nama Kontak Darurat:</Text>
                    <TextInput
                      style={styles.textInput}
                      value={formData.emergencyContactName}
                      onChangeText={(t) => setFormData({ ...formData, emergencyContactName: t })}
                      placeholder="Contoh: Ibu Kandung / Ayah"
                    />

                    <Text style={styles.inputLabel}>No. HP Kontak Darurat:</Text>
                    <TextInput
                      style={styles.textInput}
                      value={formData.emergencyContactPhone}
                      onChangeText={(t) => setFormData({ ...formData, emergencyContactPhone: t })}
                      placeholder="Contoh: 0812-3456-7890"
                      keyboardType="phone-pad"
                    />

                    <Text style={styles.inputLabel}>Nomor BPJS / Asuransi:</Text>
                    <TextInput
                      style={styles.textInput}
                      value={formData.insuranceNumber}
                      onChangeText={(t) => setFormData({ ...formData, insuranceNumber: t })}
                      placeholder="Contoh: BPJS Kes: 0001892837482"
                    />
                  </View>
                ) : (
                  /* Display Mode Grid */
                  <View style={styles.infoGrid}>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>⚠️ Alergi Obat:</Text>
                      <Text style={styles.infoVal}>{formData.allergies}</Text>
                    </View>

                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>🩺 Riwayat Kondisi:</Text>
                      <Text style={styles.infoVal}>{formData.chronicConditions}</Text>
                    </View>

                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>📞 Kontak Darurat:</Text>
                      <Text style={[styles.infoVal, { color: '#0284C7', fontWeight: '800' }]}>
                        {formData.emergencyContactName} ({formData.emergencyContactPhone})
                      </Text>
                    </View>

                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>🛡️ Asuransi:</Text>
                      <Text style={styles.infoVal}>{formData.insuranceNumber}</Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Action Buttons */}
              <View style={styles.actionRow}>
                {isEditing ? (
                  <>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => {
                        setFormData(profile);
                        setIsEditing(false);
                      }}
                    >
                      <Text style={styles.secondaryBtnText}>Batal</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={handleSave}
                      disabled={isSaving}
                    >
                      <Text style={styles.primaryBtnText}>
                        {isSaving ? 'Menyimpan...' : '💾 Simpan ke SecureStore'}
                      </Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => setIsEditing(true)}
                    >
                      <Text style={styles.secondaryBtnText}>✏️ Ubah Data Medis</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
                      <Text style={styles.primaryBtnText}>Tutup Profil</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIcon: {
    fontSize: 24,
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
  },
  scrollBody: {
    paddingBottom: 10,
  },
  securityBanner: {
    flexDirection: 'row',
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    gap: 10,
    marginBottom: 14,
    alignItems: 'center',
  },
  securityShieldIcon: {
    fontSize: 24,
  },
  securityBannerTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#166534',
  },
  securityBannerSub: {
    fontSize: 10,
    color: '#15803D',
    marginTop: 2,
    lineHeight: 14,
  },
  badgeCard: {
    backgroundColor: '#FFF5F5',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#FECACA',
  },
  badgeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarLarge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#7F1D1D',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  name: {
    fontSize: 16,
    fontWeight: '900',
    color: '#7F1D1D',
  },
  nim: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  bloodTypePill: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  bloodTypeText: {
    color: '#991B1B',
    fontSize: 11,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#FED7D7',
    marginVertical: 12,
  },
  infoGrid: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#7F1D1D',
    fontWeight: '700',
  },
  infoVal: {
    fontSize: 12,
    color: '#1E293B',
    fontWeight: '600',
    textAlign: 'right',
    maxWidth: '60%',
  },
  formContainer: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7F1D1D',
    marginTop: 4,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12,
    color: '#0F172A',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: '#475569',
    fontWeight: '700',
    fontSize: 12,
  },
  primaryBtn: {
    flex: 1.5,
    backgroundColor: '#7F1D1D',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
});
