# 🚑 MEDRESCUE LBS — Smart Health & Emergency Response System (SDG 3)
### Proyek Besar Mata Kuliah Pemrograman Mobile (Kelas D) — UMM Red Edition
**Dosen Pengampu:** Hariyady, S.Kom, MT.  
**Program Studi:** Informatika, Fakultas Teknik  

---

## 👥 Profil Kelompok
* **Aca (Nadila Aliza - NIM: `202410370110111`):** *Lead System Architect & Spatial/Security Engineer*
* **Dila ([Nama Lengkap Dila] - NIM: `[NIM Dila]`):** *Lead Frontend, Performance & AIK Documentation Specialist*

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

### 🚧 Milestone 3 (Pertemuan 11 — Branch `milestone-3`) — Real-Time Data Pipeline & Background Task Processing
* **Sub-CPMK 9:** Pengelolaan alur data reaktif tingkat lanjut menggunakan RxJS dan penanganan event background.
* **Pembagian Tugas Rata (50% Aca — 50% Dila):**
  * **Bagian Aca (50% — Selesai & Terintegrasi):**
    1. **RxJS Search & Filter Pipeline (`src/services/rxjsSearchPipeline.ts`):** Implementasi `debounceTime(300)`, `distinctUntilChanged()`, dan `switchMap()` dengan `combineLatest` pada fitur pencarian dan filter kategori fasilitas medis (*Zero Race Condition*).
    2. **Real-Time Telemetry Stream (`src/services/realtimeStreamService.ts`):** Simulasi event channel WebSocket/Realtime (`BehaviorSubject`, `interval`) untuk pembaruan posisi ambulans live dan kapasitas bed IGD RS UMM melalui Zustand Store (`updatePOIRealtime`).
  * **Bagian Dila (50% — Menunggu Pengerjaan & Push Lanjutan dari Dila):**
    1. **Graceful Offline Fallbacks (`src/services/offlineFallbackService.ts`):** Cache lokal otomatis & antrean darurat (*offline queue*) saat koneksi terputus.
    2. **Background Task / AppState Sync (`src/hooks/useBackgroundTaskSync.ts`):** Penanganan transisi `AppState` background/foreground untuk efisiensi baterai & re-sync otomatis.
    3. **UI Indikator Jaringan (`src/components/NetworkStatusBar.tsx`):** Banner status Online/Reconnecting/Offline beserta tombol *Simulasi Offline* & *Coba Hubungkan*.

---

## 🧪 Hasil Pengujian Terautomasi (Unit Testing)
Dijalankan menggunakan Node.js Test Runner:

```bash
npm test
```

Hasil:
* `✔ Milestone 3 RxJS Pipeline (Aca): real RxJS debounceTime, distinctUntilChanged & switchMap`
* `✔ Milestone 3 Realtime Telemetry (Aca): moving ambulance coordinates & bed calculation`
* `✔ Milestone 3 Realtime Channel (Aca): connection state machine transitions`
* `✔ Milestone 2 SecureStore: should securely encrypt and retrieve sensitive string`
* `✔ Milestone 2 SecureStore: should store and retrieve Medical Profile JSON payload`
* `✔ Milestone 2 Scoped Storage: document metadata structure and quota calculation`
* `✔ Milestone 2 Just-In-Time Permissions: state transition flow`
* `✔ Haversine: distance between identical coordinates should be 0`
* `✔ Haversine: distance between Malang and Surabaya should be approx 70-85 km`
* `✔ ETA estimation calculates realistic response time (10km at 40km/h = 15 mins)`
* `✔ Geofence detection within 500 meters`
* **Total: 11/11 Tests PASSED (100% Success)**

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
