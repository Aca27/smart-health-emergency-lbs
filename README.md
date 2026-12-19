# 🚑 MEDRESCUE LBS — Smart Health & Emergency Response System (SDG 3)
### Proyek Besar Mata Kuliah Pemrograman Mobile (Kelas D) — UMM Red Edition
**Dosen Pengampu:** Hariyady, S.Kom, MT.  
**Program Studi:** Informatika, Fakultas Teknik  

---

## 👥 Profil Kelompok
* **Aca (Nadila Aliza - NIM: `202410370110111`):** *Lead System Architect & Spatial/Reactive Engineer*
* **Dila (Baiq Rasty Fitrahul P. - NIM: `202410370110201`):** *Lead Frontend, Offline Fallback & Background Task Specialist*

---

## 🎯 Capaian Pengembangan Sistem (Milestones)

### ✅ Milestone 1 (Pertemuan 9) — Inisialisasi Modul LBS & Interactive Mapping Engine
* **Sub-CPMK 7:** Integrasi LBS, pemetaan interaktif, dan komputasi spasial.
* Custom Hook `useLocationTracking` adaptif (20m saat standby, 5m saat darurat) dengan zero memory leak.
* Komputasi spasial matematis **Formulasi Haversine ($R = 6371\text{ km}$)** & estimasi waktu respon ambulans (ETA $40\text{ km/jam}$).
* Tactical Cockpit Radar HUD UMM Red & switcher ke peta fisik jalanan **OpenStreetMap**.
* Tombol panik darurat berjenjang (*Triage P1 Kritis, P2 Mendesak, P3 Non-Darurat*).

### ✅ Milestone 2 (Pertemuan 10) — Offline-First Architecture & Secure Storage Integration
* **Sub-CPMK 8:** Penyimpanan terenkripsi hardware-backed dan pengelolaan berkas lokal Scoped Storage.
* **Deliverable 1 (`expo-secure-store`):**
  - Enkripsi hardware-backed (AES-256 via Android Keystore / iOS Keychain) untuk data profil medis sensitif (NIK, Golongan Darah, Alergi, Riwayat Asma, Kontak Darurat, dan BPJS) serta token sesi darurat.
  - Arsitektur *Offline-First*: Data otomatis terhidrasi saat aplikasi dibuka tanpa koneksi internet.
* **Deliverable 2 (`expo-file-system` - `documentDirectory`):**
  - Pengelolaan berkas lokal terisolasi (*Scoped Storage Sandbox*) pada direktori `FileSystem.documentDirectory + 'medical_vault/'`.
  - Penyimpanan foto dokumentasi kondisi korban darurat dan berkas rujukan medis lengkap dengan metadata ukuran file serta watermark koordinat GPS LBS.
* **Deliverable 3 (Just-In-Time Runtime Permissions):**
  - Izin kamera (`CAMERA`) dan galeri (`READ_MEDIA_IMAGES`) hanya diminta saat pengguna memicu aksi pengambilan foto atau unggah berkas (alur *Just-In-Time*).
  - Dilengkapi dialog penjelasan ramah (*Rationale UX*) sebelum sistem menampilkan izin OS.

### ✅ Milestone 3 (Pertemuan 11 — Branch `milestone-3`) — Real-Time Data Pipeline & Background Task Processing
* **Sub-CPMK 9:** Pengelolaan alur data reaktif tingkat lanjut menggunakan RxJS dan penanganan event background.
* **Pembagian Tugas Rata (50% Aca — 50% Dila):**
  * **Bagian Aca (50% — Selesai):**
    1. **RxJS Search & Filter Pipeline (`src/services/rxjsSearchPipeline.ts`):** Implementasi `debounceTime(300)`, `distinctUntilChanged()`, dan `switchMap()` dengan `combineLatest` pada fitur pencarian dan filter kategori fasilitas medis (*Zero Race Condition*).
    2. **Real-Time Telemetry Stream (`src/services/realtimeStreamService.ts`):** Simulasi event channel WebSocket/Realtime (`BehaviorSubject`, `interval`) untuk pergerakan posisi ambulans live dan kapasitas bed IGD RS UMM melalui Zustand Store (`updatePOIRealtime`).
  * **Bagian Dila (50% — Selesai):**
    1. **Graceful Offline Fallbacks (`src/services/offlineFallbackService.ts`):** Cache snapshot POI lokal & antrean darurat (*offline queue*) otomatis saat koneksi terputus.
    2. **Background Task / AppState Sync (`src/hooks/useBackgroundTaskSync.ts`):** Penanganan transisi `AppState` background/foreground untuk efisiensi baterai & sinkronisasi antrean otomatis saat kembali aktif.
    3. **UI Indikator Jaringan (`src/components/NetworkStatusBar.tsx`):** Banner status Online/Reconnecting/Offline beserta indikator antrean, tombol *Simulasi Offline*, & *Hubungkan*.

### ✅ Milestone 4 (Pertemuan 12 — Branch `milestone-4`) — Advanced UI Polish, Animations & Responsiveness
* **Sub-CPMK 10:** Perancangan antarmuka mobile yang responsif, inklusif, dan berkinerja tinggi (60 FPS).
* **Deliverable 1 (Flexbox Responsif & Rotasi Layar via `useWindowDimensions`):**
  - Mendukung rotasi layar *Portrait ↔ Landscape* di HP & tablet/laptop (`isSplitLayout` 2-kolom Command Center pada landscape/desktop vs vertical scroll pada portrait).
* **Deliverable 2 (Mikro-interaksi & Animasi UI-Thread via `react-native-reanimated`):**
  - Animasi *pulse* & *spring press* pada `PanicButtonModal.tsx`, serta transisi `FadeInDown` bertahap pada daftar fasilitas `HospitalListCard.tsx`.
* **Deliverable 3 (`SafeAreaProvider`, `KeyboardAvoidingView`, & `SkeletonLoader`):**
  - `SafeAreaProvider` (`App.tsx`) + `SafeAreaView` (`EmergencyHomeScreen.tsx`) agar aman dari notch/Dynamic Island & navigation bar.
  - `KeyboardAvoidingView` pada halaman utama serta modal input (`MedicalProfileModal`, `PanicButtonModal`, `IncidentVaultModal`).
  - `SkeletonLoader.tsx` dengan efek shimmer `react-native-reanimated` saat aplikasi melakukan hidrasi awal.

### ✅ Milestone 5 (Pertemuan 13 — Branch `milestone-5`) — AI Vibe Coding Refactoring, 16ms Profiling & Memory Leak Audit
* **Sub-CPMK 11:** Audit arsitektural, optimasi performa 60 FPS, dan evaluasi etika engineering (AIK).
* **Refaktorisasi Kode (Antigravity IDE):**
  - Resolusi penuh seluruh error TypeScript (`npx tsc --noEmit` **0 errors**), ekstraksi helper `getWebLocalStorage()`, dan penghitungan inisial profil dinamis di `HeaderBar.tsx`.
* **Architect’s Audit Protocol:**
  - **Check 1 (Explicit Error Handling & Permissions):** Seluruh operasi GPS, SecureStore, dan Camera/Gallery JIT dibungkus `try/catch` & dialog ramah.
  - **Check 2 (Graceful Fallbacks & Skeleton UI):** `SkeletonLoader` aktif saat hidrasi awal, `offlineFallbackService` menjaga snapshot & antrean offline, serta fallback koordinat Kampus III UMM.
  - **Check 3 (Unsubscribe & Zero Memory Leak):** `subscription.remove()` pada GPS & `AppState`, guard `isMounted` setelah async `watchPositionAsync`, `pipeline.destroy()` pada RxJS, `stopRealtimeStream()`, dan `cancelAnimation()` pada seluruh shared value `react-native-reanimated`.
* **16-Millisecond Mandate (60 FPS Profiling):**
  - Seluruh komponen dibungkus `React.memo`, kalkulasi berat & filter kategori di-cache dengan `useMemo`, callback distabilkan dengan `useCallback`, plus modul `src/utils/profilerAudit.ts`.

### ✅ Milestone 6 (Pertemuan 14 — Branch `milestone-6`) — Automated Testing & Standalone EAS Build Generation
* **Sub-CPMK 12:** Pengujian perangkat lunak terautomasi & generasi paket instalasi aplikasi seluler (APK / Expo EAS Build).
* **Deliverable 1 (Unit Testing Utilitas Spasial & Store Zustand — `src/__tests__/storeAndHaversine.test.ts`):**
  - Pengujian langsung fungsi TypeScript `calculateHaversineDistance`, `estimateETA`, `sortPOIsByDistance`, dan `isWithinGeofence`.
  - Pengujian state & action Zustand `useEmergencyStore` (`triggerPanicButton`, `cancelEmergencyAlert`, `updatePOIRealtime`, `setFilterCategory`, `setConnectionStatus`, `addVaultDocument`).
* **Deliverable 2 (Integration Testing Komponen Antarmuka — `src/__tests__/componentsIntegration.test.tsx`):**
  - Pengujian alur interaksi `@testing-library/react-native` pada `HeaderBar`, `TopSearchBar`, `NetworkStatusBar`, `HospitalListCard` (skeleton & ready state), dan `PanicButtonModal` (pemilihan Triage P2 & siaran sinyal darurat).
* **Deliverable 3 (Konfigurasi Standalone Android APK / Expo EAS Build):**
  - Penambahan `eas.json` (profile `development`, `preview` APK internal, dan `production` APK).
  - Penetapan package identifier resmi di `app.json` (`com.umm.medrescuelbs`) dan script `npm run build:preview`.
  - Langkah build `.apk`: jalankan `npx eas-cli login` lalu `npm run build:preview` (atau `npx eas-cli build --platform android --profile preview`).

---

## 🧪 Hasil Pengujian Terautomasi (Unit Testing)
Dijalankan menggunakan Node.js Test Runner:

```bash
npm test
npm run test:jest
```

Hasil:
* `✔ Milestone 6 Jest Unit & UI Integration Tests (src/__tests__): 15/15 PASSED`
* `✔ Milestone 5 Architect Audit Check 1-3 & 16ms Profiling Benchmark (4 tests)`
* `✔ Milestone 4 UI Polish, Rotation & Reanimated/SafeArea Verification (4 tests)`
* `✔ Milestone 3 Offline Fallbacks & Background Sync: enqueue/dedup, POI snapshot, AppState sync (3 tests)`
* `✔ Milestone 3 RxJS Pipeline & Realtime Telemetry: real RxJS operators & ambulance telemetry (3 tests)`
* `✔ Milestone 2 SecureStore, Scoped Storage & JIT Permissions (4 tests)`
* `✔ Milestone 1 Haversine, ETA & Geofence (4 tests)`
* **Total: 37/37 Tests PASSED (22 Node Tests + 15 Jest Unit/Integration Tests — 100% Success)**

---

## 📋 Teks Laporan Google Sheet (Kolom "Minggu 10")

```text
[Topik A: Smart Health & Emergency Response System - SDG 3]
Progres Minggu 10 (Milestone 2 - Offline-First & Secure Storage):
1. Integrasi expo-secure-store untuk enkripsi hardware-backed (Android Keystore / iOS Keychain) data medis sensitif (NIK, Golongan Darah, Alergi, BPJS, Kontak Darurat).
2. Implementasi arsitektur Offline-First (otomatis me-load profil medis terenkripsi tanpa butuh internet).
3. Integrasi expo-file-system (documentDirectory) untuk Scoped Storage Sandbox pada modal 'Vault Dokumen Medis' lengkap dengan watermark koordinat GPS & ukuran berkas.
4. Penanganan Runtime Permissions (Kamera, Galeri, Lokasi) berbasis alur Just-In-Time (JIT) dan UX dialog edukatif.
5. Automated testing: 8/8 unit test lolos (Haversine spasial + SecureStore + Scoped Storage).
Repo: https://github.com/Aca27/smart-health-emergency-lbs
```
