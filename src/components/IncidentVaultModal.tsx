import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import { VaultDocument, saveDocumentToVault, deleteVaultDocument } from '../services/scopedStorageService';
import { useJustInTimePermissions } from '../hooks/useJustInTimePermissions';
import { Coordinates } from '../types/location';

interface IncidentVaultModalProps {
  visible: boolean;
  onClose: () => void;
  vaultDocuments: VaultDocument[];
  currentLocation: Coordinates | null;
  onAddDocument: (doc: VaultDocument) => void;
  onRemoveDocument: (docId: string) => void;
}

export const IncidentVaultModal: React.FC<IncidentVaultModalProps> = React.memo(
  ({
    visible,
    onClose,
    vaultDocuments,
    currentLocation,
    onAddDocument,
    onRemoveDocument,
  }) => {
    const { width } = useWindowDimensions();
    const isPhone = width < 480;
    const [isProcessing, setIsProcessing] = useState(false);
    const { requestCameraJIT, requestMediaLibraryJIT } = useJustInTimePermissions();

    // Just-In-Time Camera Photo Capture
    const handleCapturePhoto = async () => {
      setIsProcessing(true);
      try {
        const isGranted = await requestCameraJIT();
        if (!isGranted) {
          setIsProcessing(false);
          return;
        }

        let resultUri = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600';

        if (Platform.OS !== 'web') {
          const ImagePicker = require('expo-image-picker');
          const pickerResult = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
          });

          if (pickerResult.canceled || !pickerResult.assets?.[0]?.uri) {
            setIsProcessing(false);
            return;
          }
          resultUri = pickerResult.assets[0].uri;
        }

        const newDoc = await saveDocumentToVault(
          resultUri,
          `insiden_darurat_${Date.now()}.jpg`,
          'incident_photo',
          currentLocation,
          'Dokumentasi TKP / kondisi darurat korban dengan watermark GPS LBS'
        );

        onAddDocument(newDoc);
        Alert.alert(
          'Foto Tersimpan di Scoped Storage',
          'Foto insiden berhasil disimpan ke sandbox documentDirectory dengan koordinat watermark.'
        );
      } catch (err: any) {
        Alert.alert('Gagal', err.message || 'Gagal mengambil foto.');
      } finally {
        setIsProcessing(false);
      }
    };

    // Just-In-Time Gallery Document Picker
    const handlePickDocument = async () => {
      setIsProcessing(true);
      try {
        const isGranted = await requestMediaLibraryJIT();
        if (!isGranted) {
          setIsProcessing(false);
          return;
        }

        let resultUri = 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600';

        if (Platform.OS !== 'web') {
          const ImagePicker = require('expo-image-picker');
          const pickerResult = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
          });

          if (pickerResult.canceled || !pickerResult.assets?.[0]?.uri) {
            setIsProcessing(false);
            return;
          }
          resultUri = pickerResult.assets[0].uri;
        }

        const newDoc = await saveDocumentToVault(
          resultUri,
          `rekam_medis_${Date.now()}.jpg`,
          'medical_record',
          currentLocation,
          'Unggahan berkas rekam medis / rujukan laboratorium'
        );

        onAddDocument(newDoc);
        Alert.alert(
          'Dokumen Tersimpan',
          'Dokumen medis berhasil dienkripsi dan dipindahkan ke Scoped Storage Sandbox.'
        );
      } catch (err: any) {
        Alert.alert('Gagal', err.message || 'Gagal memilih dokumen.');
      } finally {
        setIsProcessing(false);
      }
    };

    const handleDelete = (docId: string, name: string) => {
      Alert.alert(
        'Hapus Dokumen',
        `Apakah Anda yakin ingin menghapus "${name}" dari Scoped Storage?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Hapus',
            style: 'destructive',
            onPress: () => onRemoveDocument(docId),
          },
        ]
      );
    };

    const totalUsageKB = Math.round(
      vaultDocuments.reduce((acc, curr) => acc + curr.sizeBytes, 0) / 1024
    );

    const renderDocItem = ({ item }: { item: VaultDocument }) => {
      const isIncident = item.category === 'incident_photo';
      const sizeKB = Math.round(item.sizeBytes / 1024);

      return (
        <View style={styles.docCard}>
          <Image source={{ uri: item.uri }} style={styles.thumbnail} resizeMode="cover" />
          <View style={styles.docInfo}>
            <View style={styles.categoryRow}>
              <View
                style={[
                  styles.categoryPill,
                  isIncident ? styles.catIncident : styles.catRecord,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    isIncident ? styles.catIncidentText : styles.catRecordText,
                  ]}
                >
                  {isIncident ? '📷 FOTO INSIDEN' : '📑 DOKUMEN MEDIS'}
                </Text>
              </View>
              <Text style={styles.fileSizeText}>{sizeKB} KB</Text>
            </View>

            <Text style={styles.filenameText} numberOfLines={1}>
              {item.filename}
            </Text>

            {item.capturedCoords && (
              <Text style={styles.coordsWatermark}>
                📍 Watermark: {item.capturedCoords.latitude.toFixed(4)},{' '}
                {item.capturedCoords.longitude.toFixed(4)}
              </Text>
            )}

            {item.notes && (
              <Text style={styles.notesText} numberOfLines={2}>
                {item.notes}
              </Text>
            )}

            <View style={styles.docFooter}>
              <Text style={styles.timestampText}>
                {new Date(item.timestamp).toLocaleString('id-ID')}
              </Text>

              <TouchableOpacity
                onPress={() => handleDelete(item.id, item.filename)}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteBtnText}>🗑️ Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    };

    return (
      <Modal visible={visible} transparent={true} animationType="slide">
        <KeyboardAvoidingView
          style={styles.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={[styles.modalContent, isPhone && { padding: 14, borderRadius: 18 }]}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerTitleRow}>
                <Text style={styles.headerIcon}>🗄️</Text>
                <View>
                  <Text style={styles.title}>Scoped Storage Document Vault</Text>
                  <Text style={styles.subtitle}>
                    Sandboxed FileSystem (`documentDirectory`) • Sub-CPMK 8
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Storage Quota & JIT Info Banner */}
            <View style={styles.storageInfoBanner}>
              <View style={styles.quotaRow}>
                <Text style={styles.quotaTitle}>📦 Penggunaan Sandboxed Storage:</Text>
                <Text style={styles.quotaValue}>{totalUsageKB} KB / Scoped Directory</Text>
              </View>
              <Text style={styles.jitExplanation}>
                🔒 Berkas tersimpan terisolasi di direktori privat aplikasi. Izin kamera & galeri hanya diminta saat tombol aksi ditekan (Alur Just-In-Time).
              </Text>
            </View>

            {/* JIT Action Buttons */}
            <View style={styles.actionButtonGroup}>
              <TouchableOpacity
                style={[styles.jitButton, styles.cameraBtn]}
                onPress={handleCapturePhoto}
                disabled={isProcessing}
                activeOpacity={0.8}
              >
                <Text style={styles.jitBtnIcon}>📷</Text>
                <View>
                  <Text style={styles.jitBtnTitle}>Foto Kondisi Korban</Text>
                  <Text style={styles.jitBtnSub}>Kamera JIT + Watermark LBS</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.jitButton, styles.galleryBtn]}
                onPress={handlePickDocument}
                disabled={isProcessing}
                activeOpacity={0.8}
              >
                <Text style={styles.jitBtnIcon}>📑</Text>
                <View>
                  <Text style={styles.jitBtnTitle}>Unggah Rekam Medis</Text>
                  <Text style={styles.jitBtnSub}>Dari Galeri ke Scoped Storage</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Documents List */}
            <Text style={styles.listSectionTitle}>
              BERKAS TERSIMPAN DALAM VAULT ({vaultDocuments.length})
            </Text>

            <FlatList
              data={vaultDocuments}
              keyExtractor={(item) => item.id}
              renderItem={renderDocItem}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyIcon}>📂</Text>
                  <Text style={styles.emptyTitle}>Belum Ada Dokumen di Vault</Text>
                  <Text style={styles.emptySub}>
                    Ambil foto insiden atau unggah dokumen rujukan untuk mengamankan data medis ke Scoped Storage.
                  </Text>
                </View>
              }
            />

            <TouchableOpacity style={styles.closeModalBtn} onPress={onClose}>
              <Text style={styles.closeModalBtnText}>Tutup Vault Dokumen</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    width: '100%',
    maxWidth: 520,
    height: '88%',
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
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
    fontSize: 26,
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
  storageInfoBanner: {
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    marginBottom: 12,
  },
  quotaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  quotaTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#166534',
  },
  quotaValue: {
    fontSize: 12,
    fontWeight: '900',
    color: '#15803D',
    fontFamily: 'monospace',
  },
  jitExplanation: {
    fontSize: 10,
    color: '#15803D',
    lineHeight: 14,
  },
  actionButtonGroup: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  jitButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1.5,
  },
  cameraBtn: {
    backgroundColor: '#FEF2F2',
    borderColor: '#F87171',
  },
  galleryBtn: {
    backgroundColor: '#EFF6FF',
    borderColor: '#60A5FA',
  },
  jitBtnIcon: {
    fontSize: 22,
  },
  jitBtnTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
  },
  jitBtnSub: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
  },
  listSectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#7F1D1D',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  listContainer: {
    gap: 10,
    paddingBottom: 10,
  },
  docCard: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  thumbnail: {
    width: 68,
    height: 68,
    borderRadius: 8,
    backgroundColor: '#CBD5E1',
  },
  docInfo: {
    flex: 1,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  catIncident: {
    backgroundColor: '#FEE2E2',
  },
  catRecord: {
    backgroundColor: '#E0E7FF',
  },
  categoryPillText: {
    fontSize: 9,
    fontWeight: '800',
  },
  catIncidentText: {
    color: '#DC2626',
  },
  catRecordText: {
    color: '#4338CA',
  },
  fileSizeText: {
    fontSize: 10,
    color: '#64748B',
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  filenameText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  coordsWatermark: {
    fontSize: 10,
    color: '#0284C7',
    fontWeight: '700',
    marginBottom: 2,
  },
  notesText: {
    fontSize: 10,
    color: '#64748B',
    marginBottom: 6,
  },
  docFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 4,
  },
  timestampText: {
    fontSize: 9,
    color: '#94A3B8',
  },
  deleteBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#FEE2E2',
    borderRadius: 4,
  },
  deleteBtnText: {
    fontSize: 10,
    color: '#DC2626',
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#334155',
  },
  emptySub: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  closeModalBtn: {
    backgroundColor: '#7F1D1D',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  closeModalBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
});
