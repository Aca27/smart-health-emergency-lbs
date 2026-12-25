# 🚑 MEDRESCUE LBS — Smart Health & Emergency Response System (SDG 3)

**Proyek Besar Mata Kuliah Pemrograman Mobile (Kelas D)** — *UMM Red Edition*  
**Dosen Pengampu:** Hariyady, S.Kom, MT.  
**Program Studi:** Informatika, Fakultas Teknik — Universitas Muhammadiyah Malang  
**Tema SDGs:** SDG 3 — *Good Health & Well-Being* (Target 3.6 & 3.8)  

---

## 👥 Tim Pengembang (Tim MedRescue UMM)

| No | Nama Lengkap | NIM | Peran Utama |
|---|---|---|---|
| 1 | **Nadila Aliza (Aca)** | `202410370110111` | Lead System Architect, Spatial LBS, RxJS Pipeline & 16ms Audit |
| 2 | **Baiq Rasty Fitrahul P. (Dila)** | `202410370110201` | Lead Frontend, Scoped Storage, Offline Fallbacks & AIK Specialist |

---

## 🏗️ Arsitektur Sistem (Unidirectional Data Flow + Reactive RxJS)

```text
[ GPS Hardware (expo-location) ]      [ RxJS Search Pipeline ]
               │                       (debounceTime 300ms + switchMap)
               ▼                                   │
[ useLocationTracking (5m/20m) ]                   ▼
               └──────────────► [ Zustand UDF Store ] ◄──── [ RealtimeStreamService ]
                                 (Single Source of Truth)     (Live Ambulans & Bed IGD)
                                           │
           ┌───────────────────────────────┼───────────────────────────────┐
           ▼                               ▼                               ▼
[ SecureStore & Scoped Vault ]   [ Dual-Mode Map Engine ]       [ Responsive UI + Reanimated ]
  (AES-256 + documentDirectory)   (Radar HUD & OpenStreetMap)    (Skeleton, SafeArea, AvoidView)
```

### Teknologi Utama
* **Framework & Bahasa:** Expo SDK 58 (`~58.0.23`), React Native `0.88.1`, React `19.3.0`, TypeScript `~5.3.3`
* **State & Reaktivitas:** Zustand `^4.5.2` (UDF + Precision Selectors), RxJS `^7.8.2`
* **Keamanan & Penyimpanan:** `expo-secure-store` (Android Keystore / iOS Keychain), `expo-file-system` (Scoped Storage Sandbox)
* **Pemetaan & Animasi:** `expo-location`, `react-native-maps`, `react-native-reanimated` (`4.7.1`), `react-native-safe-area-context`
* **Pengujian & Build:** Node.js Test Runner, Jest + `@testing-library/react-native`, Expo EAS Build (`eas.json`)

---

## 🌿 Peta Milestone & Branch GitHub (Pertemuan 9 – 15)

Setiap milestone dikembangkan di branch terpisah dan terintegrasi penuh pada branch `main` untuk rilis final:

| Pertemuan | Milestone & Sub-CPMK | Branch GitHub | Ringkasan Deliverable |
|---|---|---|---|
| **P9** | Milestone 1 (Sub-CPMK 7) | [`milestone-1`](../../tree/milestone-1) | LBS `useLocationTracking` adaptif, rumus Haversine ($R = 6371\text{ km}$), ETA & Geofence, Peta & Panic Triage |
| **P10** | Milestone 2 (Sub-CPMK 8) | [`milestone-2`](../../tree/milestone-2) | Enkripsi `expo-secure-store`, Scoped Storage `documentDirectory/medical_vault/`, & Izin Runtime *Just-In-Time* |
| **P11** | Milestone 3 (Sub-CPMK 9) | [`milestone-3`](../../tree/milestone-3) | RxJS Pipeline (`debounceTime`, `distinctUntilChanged`, `switchMap`), `RealtimeStreamService`, `OfflineFallbackService`, `AppState` Sync, & `NetworkStatusBar` |
| **P12** | Milestone 4 (Sub-CPMK 10) | [`milestone-4`](../../tree/milestone-4) | Layout adaptif rotasi layar (`useWindowDimensions`), animasi `react-native-reanimated`, `SafeAreaProvider`, `KeyboardAvoidingView`, & `SkeletonLoader` |
| **P13** | Milestone 5 (Sub-CPMK 11) | [`milestone-5`](../../tree/milestone-5) | Refaktorisasi kode (`0 TS errors`), Architect Audit Check 1–3, Zero Memory Leak (`cancelAnimation`, `isMounted`, `remove()`), & 16ms Profiling |
| **P14** | Milestone 6 (Sub-CPMK 12) | [`milestone-6`](../../tree/milestone-6) | Unit Test TypeScript (Haversine & Zustand), Integration Test RNTL UI, & Konfigurasi Standalone Android APK (`eas.json`) |
| **P15** | Milestone 7 (Sub-CPMK 13) | [`milestone-7`](../../tree/milestone-7) & [`main`](../../tree/main) | Integrasi Final, Verifikasi Kode Bersih (*Zero Hardcoded Credentials*), Audit Etika Rekayasa AIK, & Paket Demo Expo |

---

## 🚀 Panduan Instalasi & Menjalankan Proyek

### 1. Prasyarat
* **Node.js** v18+ (teruji pada Node.js v24.21.0)
* Aplikasi **Expo Go** (SDK 58) di smartphone Android atau iOS

### 2. Instalasi Dependensi
```bash
git clone https://github.com/Aca27/smart-health-emergency-lbs.git
cd smart-health-emergency-lbs
npm install --legacy-peer-deps
```

### 3. Menjalankan Aplikasi (Expo Go / Web)
```bash
# Mode LAN (HP & Laptop pada Wi-Fi yang sama)
npx expo start -c --lan

# Atau Mode Tunnel (jika beda jaringan / terblokir firewall kampus)
npx expo start -c --tunnel
```
* Scan QR Code yang tampil di terminal menggunakan **Kamera iPhone** (iOS) atau **Expo Go** (Android), atau tekan **`w`** untuk membuka versi web di browser.

### 4. Menjalankan Pengujian Otomatis & Type Check
```bash
# Cek TypeScript (harus 0 errors)
npx tsc --noEmit

# Jalankan seluruh test (23 Node tests + 15 Jest Unit/Integration tests = 38/38)
npm run test:all
```

### 5. Build & Download Paket Instalasi Android (.apk) via Expo EAS
* **Link Download Langsung `.apk` (EAS Build ID `f2674367-e22c-4565-8537-1ae8f1e7b172`):**  
  👉 https://expo.dev/artifacts/eas/EgxYcmw8q8HNk5uCx8W9imKMCmpQb8VHESPMSTtCG_g.apk
* Atau jalankan ulang build dari terminal:
```bash
npx eas-cli login
npm run build:preview
```

---

## 🔐 Ringkasan Keamanan & Audit Etika AIK

* **Bebas Hardcoded Credentials:** Tidak ada API key, password, token rahasia, atau berkas `.env.local` / `.jks` yang terekspos di repositori Git (terverifikasi oleh automated security hygiene test).
* **Ikhlas:** Aplikasi didesain *Offline-First* & responsif di semua ukuran perangkat agar tetap bermanfaat menyelamatkan nyawa tanpa diskriminasi jaringan maupun perangkat.
* **Itqan:** Kualitas kode divalidasi ketat dengan `0 TypeScript errors`, kepatuhan frame rate `16ms Mandate (60 FPS)`, zero memory leak, serta **38/38 automated tests PASSED**.
* **Amanah:** Data sensitif (NIK, golongan darah, alergi, kontak darurat) dienkripsi menggunakan hardware Keystore/Keychain (`expo-secure-store`) dan bukti trauma disimpan terisolasi di dalam Scoped Storage sandbox.
