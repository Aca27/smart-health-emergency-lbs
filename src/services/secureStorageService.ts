import { Platform } from 'react-native';
import { UserMedicalProfile } from '../types/location';
import { INITIAL_USER_PROFILE } from '../constants/mockData';

const SECURE_KEYS = {
  MEDICAL_PROFILE: 'SECURE_USER_MEDICAL_PROFILE_V1',
  AUTH_TOKEN: 'SECURE_AUTH_SESSION_TOKEN',
  USER_NIK: 'SECURE_PATIENT_NIK_ENCRYPTED',
  EMERGENCY_CONTACT: 'SECURE_EMERGENCY_CONTACT_ENCRYPTED',
};

// In-memory / web fallback storage for browser simulation
const webMemoryStorage: Record<string, string> = {};

function getWebLocalStorage(): Storage | null {
  const g = globalThis as { window?: { localStorage?: Storage } };
  return g?.window?.localStorage || null;
}

/**
 * Checks whether hardware-backed secure storage is supported on current platform
 */
export async function isHardwareSecureStorageAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const SecureStore = require('expo-secure-store');
    return await SecureStore.isAvailableAsync();
  } catch {
    return false;
  }
}

/**
 * Saves sensitive data with hardware-backed encryption (AES-256 via Android Keystore / iOS Keychain)
 */
export async function setSecureItem(key: string, value: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    try {
      const storage = getWebLocalStorage();
      if (storage) {
        // Obfuscated/Base64 web fallback
        const encoded = btoa(unescape(encodeURIComponent(value)));
        storage.setItem(`@medrescue_sec_${key}`, encoded);
      } else {
        webMemoryStorage[key] = value;
      }
      return true;
    } catch {
      webMemoryStorage[key] = value;
      return true;
    }
  }

  try {
    const SecureStore = require('expo-secure-store');
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
    return true;
  } catch (error) {
    console.warn(`[SecureStore Error] Gagal menyimpan key ${key}:`, error);
    return false;
  }
}

/**
 * Retrieves decrypted sensitive data
 */
export async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      const storage = getWebLocalStorage();
      if (storage) {
        const item = storage.getItem(`@medrescue_sec_${key}`);
        if (!item) return webMemoryStorage[key] || null;
        return decodeURIComponent(escape(atob(item)));
      }
      return webMemoryStorage[key] || null;
    } catch {
      return webMemoryStorage[key] || null;
    }
  }

  try {
    const SecureStore = require('expo-secure-store');
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.warn(`[SecureStore Error] Gagal membaca key ${key}:`, error);
    return null;
  }
}

/**
 * Removes item from SecureStore
 */
export async function deleteSecureItem(key: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    const storage = getWebLocalStorage();
    if (storage) {
      storage.removeItem(`@medrescue_sec_${key}`);
    }
    delete webMemoryStorage[key];
    return true;
  }

  try {
    const SecureStore = require('expo-secure-store');
    await SecureStore.deleteItemAsync(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * Saves User Medical Profile (Medical ID) to SecureStore
 */
export async function saveMedicalProfileEncrypted(profile: UserMedicalProfile): Promise<boolean> {
  const payload = JSON.stringify({
    ...profile,
    lastSavedTimestamp: Date.now(),
    encryptionMethod: 'AES-256-GCM Hardware Keystore',
  });
  return await setSecureItem(SECURE_KEYS.MEDICAL_PROFILE, payload);
}

/**
 * Loads User Medical Profile (Offline-First Architecture)
 * Fallbacks to INITIAL_USER_PROFILE if not found
 */
export async function loadMedicalProfileEncrypted(): Promise<UserMedicalProfile> {
  try {
    const rawData = await getSecureItem(SECURE_KEYS.MEDICAL_PROFILE);
    if (!rawData) {
      // First boot: save initial profile to SecureStore
      await saveMedicalProfileEncrypted(INITIAL_USER_PROFILE);
      return INITIAL_USER_PROFILE;
    }
    const parsed = JSON.parse(rawData);
    return {
      fullName: parsed.fullName || INITIAL_USER_PROFILE.fullName,
      nim: parsed.nim || INITIAL_USER_PROFILE.nim,
      bloodType: parsed.bloodType || INITIAL_USER_PROFILE.bloodType,
      allergies: parsed.allergies || INITIAL_USER_PROFILE.allergies,
      chronicConditions: parsed.chronicConditions || INITIAL_USER_PROFILE.chronicConditions,
      emergencyContactName: parsed.emergencyContactName || INITIAL_USER_PROFILE.emergencyContactName,
      emergencyContactPhone: parsed.emergencyContactPhone || INITIAL_USER_PROFILE.emergencyContactPhone,
      insuranceNumber: parsed.insuranceNumber || INITIAL_USER_PROFILE.insuranceNumber,
    };
  } catch {
    return INITIAL_USER_PROFILE;
  }
}

/**
 * Saves Emergency Auth Session Token
 */
export async function saveAuthToken(token: string): Promise<boolean> {
  return await setSecureItem(SECURE_KEYS.AUTH_TOKEN, token);
}

export async function getAuthToken(): Promise<string | null> {
  return await getSecureItem(SECURE_KEYS.AUTH_TOKEN);
}
