import { Platform } from 'react-native';
import { Coordinates } from '../types/location';

export interface VaultDocument {
  id: string;
  filename: string;
  uri: string;
  category: 'incident_photo' | 'medical_record' | 'lab_result';
  timestamp: number;
  sizeBytes: number;
  capturedCoords?: Coordinates | null;
  notes?: string;
}

const VAULT_SUBDIR = 'medical_vault/';
const VAULT_METADATA_FILE = 'vault_index.json';

// Web memory fallback
let webVaultDocuments: VaultDocument[] = [
  {
    id: 'DOC-INIT-01',
    filename: 'foto_insiden_gerbang_umm.jpg',
    uri: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=600',
    category: 'incident_photo',
    timestamp: Date.now() - 3600000,
    sizeBytes: 245000,
    capturedCoords: { latitude: -7.9208, longitude: 112.5982 },
    notes: 'Dokumentasi luka lecet korban kecelakaan di depan Kampus III UMM',
  },
  {
    id: 'DOC-INIT-02',
    filename: 'surat_rujukan_rsumm.pdf',
    uri: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=600',
    category: 'medical_record',
    timestamp: Date.now() - 86400000,
    sizeBytes: 512000,
    notes: 'Surat rujukan berkala dokter spesialis IGD RS UMM',
  },
];

/**
 * Returns Expo FileSystem legacy API compatible with SDK 58+ runtime
 */
function getLegacyFileSystem() {
  return require('expo-file-system/legacy');
}

/**
 * Gets path to the isolated Scoped Storage directory inside FileSystem.documentDirectory
 */
export async function getVaultDirectoryPath(): Promise<string> {
  if (Platform.OS === 'web') return 'web_sandbox/medical_vault/';
  const FileSystem = getLegacyFileSystem();
  return `${FileSystem.documentDirectory}${VAULT_SUBDIR}`;
}

/**
 * Ensures the scoped sandbox directory exists
 */
export async function ensureVaultDirectoryExists(): Promise<void> {
  if (Platform.OS === 'web') return;
  const FileSystem = getLegacyFileSystem();
  const dir = await getVaultDirectoryPath();
  const dirInfo = await FileSystem.getInfoAsync(dir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
}

/**
 * Saves a document or photo into the Scoped Storage Vault (documentDirectory)
 */
export async function saveDocumentToVault(
  sourceUri: string,
  filename: string,
  category: 'incident_photo' | 'medical_record' | 'lab_result',
  coords?: Coordinates | null,
  notes?: string
): Promise<VaultDocument> {
  const docId = `DOC-${Date.now()}`;
  const cleanFilename = `${docId}_${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

  if (Platform.OS === 'web') {
    const newDoc: VaultDocument = {
      id: docId,
      filename: cleanFilename,
      uri: sourceUri,
      category,
      timestamp: Date.now(),
      sizeBytes: Math.floor(Math.random() * 300000) + 150000,
      capturedCoords: coords,
      notes: notes || 'Disimpan di Scoped Storage Sandbox',
    };
    webVaultDocuments = [newDoc, ...webVaultDocuments];
    return newDoc;
  }

  try {
    const FileSystem = getLegacyFileSystem();
    await ensureVaultDirectoryExists();
    const targetDir = await getVaultDirectoryPath();
    const destinationUri = `${targetDir}${cleanFilename}`;

    // Copy file into app isolated sandbox
    await FileSystem.copyAsync({
      from: sourceUri,
      to: destinationUri,
    });

    const fileInfo = await FileSystem.getInfoAsync(destinationUri);
    const newDoc: VaultDocument = {
      id: docId,
      filename: cleanFilename,
      uri: destinationUri,
      category,
      timestamp: Date.now(),
      sizeBytes: fileInfo.size || 0,
      capturedCoords: coords,
      notes: notes || 'Disimpan di Scoped Storage Sandbox',
    };

    // Update index metadata
    const existing = await listVaultDocuments();
    const updated = [newDoc, ...existing];
    await FileSystem.writeAsStringAsync(
      `${targetDir}${VAULT_METADATA_FILE}`,
      JSON.stringify(updated)
    );

    return newDoc;
  } catch (error) {
    console.warn('[Scoped Storage Error] Gagal menyimpan dokumen:', error);
    throw error;
  }
}

/**
 * Lists all documents stored in the Scoped Storage Vault
 */
export async function listVaultDocuments(): Promise<VaultDocument[]> {
  if (Platform.OS === 'web') {
    return webVaultDocuments;
  }

  try {
    const FileSystem = getLegacyFileSystem();
    await ensureVaultDirectoryExists();
    const targetDir = await getVaultDirectoryPath();
    const indexUri = `${targetDir}${VAULT_METADATA_FILE}`;
    const indexInfo = await FileSystem.getInfoAsync(indexUri);

    if (!indexInfo.exists) {
      return [];
    }

    const raw = await FileSystem.readAsStringAsync(indexUri);
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Deletes a document from the Scoped Storage Vault
 */
export async function deleteVaultDocument(docId: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    webVaultDocuments = webVaultDocuments.filter((d) => d.id !== docId);
    return true;
  }

  try {
    const FileSystem = getLegacyFileSystem();
    const existing = await listVaultDocuments();
    const docToDelete = existing.find((d) => d.id === docId);

    if (docToDelete) {
      const fileInfo = await FileSystem.getInfoAsync(docToDelete.uri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(docToDelete.uri, { idempotent: true });
      }
    }

    const filtered = existing.filter((d) => d.id !== docId);
    const targetDir = await getVaultDirectoryPath();
    await FileSystem.writeAsStringAsync(
      `${targetDir}${VAULT_METADATA_FILE}`,
      JSON.stringify(filtered)
    );

    return true;
  } catch {
    return false;
  }
}

/**
 * Calculates total scoped storage vault usage in Kilobytes
 */
export async function getVaultStorageUsageKB(): Promise<number> {
  const docs = await listVaultDocuments();
  const totalBytes = docs.reduce((acc, curr) => acc + curr.sizeBytes, 0);
  return Math.round(totalBytes / 1024);
}
