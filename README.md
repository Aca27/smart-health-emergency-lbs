# 🚑 Smart Health & Emergency Response System (SDG 3)
### Proyek Besar Mata Kuliah Pemrograman Mobile (Kelas D)
**Dosen Pengampu:** Hariyady, S.Kom, MT.  
**Program Studi:** Informatika, Fakultas Teknik  

---

## 👥 Profil Pengembang (Kelompok)
* **Anggota 1 (Lead System Architect & Security Engineer):** Nadila Aliza (NIM: `202410370110111`)
* **Anggota 2 (Lead Frontend & Performance Specialist):** [Nama Anggota 2] (NIM: `[NIM 2]`)
* **Anggota 3 (Lead Hardware & Spatial/Network Engineer):** [Nama Anggota 3] (NIM: `[NIM 3]`)

---

## 🎯 Fokus Milestone 1 (Pertemuan 9) — Inisialisasi Modul LBS & Interactive Mapping Engine
Memenuhi capaian **Sub-CPMK 7**: Mahasiswa mampu mengintegrasikan layanan berbasis lokasi (LBS), pemetaan interaktif, dan komputasi spasial pada aplikasi mobile.

### ✅ Deliverables yang Telah Diimplementasikan:
1. **Konfigurasi `react-native-maps` & `expo-location`**:
   - Runtime permissions dialog dengan fallback informatif saat izin ditolak.
   - Graceful fallback radar view saat dijalankan di simulator web/tanpa Google Play Services.
2. **Implementasi Custom Hook `useLocationTracking`**:
   - Menggunakan interval jarak adaptif (`distanceInterval` & `timeInterval` otomatis beralih saat diam vs darurat) guna menghemat daya baterai.
   - Kepatuhan **Architect's Audit Check 3**: Pembersihan listener `watchPositionAsync` melalui fungsi unsubscribe pada *unmount* (Zero Memory Leak).
3. **Komputasi Spasial Formulasi Haversine**:
   - Implementasi matematis murni jari-jari bumi $R = 6371\text{ km}$ pada `src/utils/haversine.ts`.
   - Estimasi Response Time / ETA (kecepatan rata-rata ambulans 40 km/jam).
   - Pengurutan dinamis fasilitas medis (RS UMM, RSSA, Hermina, Lavalette, Posko Ambulans) berdasarkan jarak terdekat dari pengguna.
   - Unit testing terautomasi via Node Test Runner (`npm test`).
4. **Arsitektur State Unidirectional Data Flow (Zustand UDF)**:
   - Terisolasi pada `src/store/useEmergencyStore.ts`.
   - Precision selectors untuk mencegah *unnecessary re-renders* dan memenuhi target **16-Millisecond Mandate (60 FPS)**.
5. **One-Tap Panic Button (SDG 3)**:
   - Tombol cepat meluncurkan sinyal darurat dan menampilkan unit ambulans siaga terdekat.

---

## 🏗️ Struktur Direktori Proyek

```
smart-health-emergency-lbs/
├── src/
│   ├── components/
│   │   ├── EmergencyMap.tsx          # Peta interaktif & radar fallback LBS
│   │   ├── HospitalListCard.tsx      # Daftar fasilitas terurut jarak Haversine
│   │   ├── PanicButtonModal.tsx      # Tombol panik darurat & modal konfirmasi
│   │   └── StatusBanner.tsx          # Indikator status sensor GPS & profiling 16ms
│   ├── constants/
│   │   └── mockData.ts               # Dataset koordinat RS & armada ambulans Malang
│   ├── hooks/
│   │   └── useLocationTracking.ts    # Custom hook adaptive distance interval LBS
│   ├── screens/
│   │   └── EmergencyHomeScreen.tsx   # Layar utama terintegrasi
│   ├── store/
│   │   └── useEmergencyStore.ts      # Zustand Store UDF & Precision Selectors
│   ├── types/
│   │   ├── emergency.ts              # Interface alert, triage P1/P2/P3, & store
│   │   └── location.ts               # Interface koordinat, POI, & LBS state
│   └── utils/
│       ├── haversine.ts              # Formulasi matematika Haversine & ETA
│       └── haversine.test.js         # Automated Unit Tests
├── app.json                          # Konfigurasi perizinan Android/iOS
├── App.tsx                           # Root Entry Point
├── package.json                      # Konfigurasi dependensi
└── tsconfig.json                     # Konfigurasi TypeScript
```

---

## 🧪 Menjalankan Pengujian Terautomasi (Unit Testing)
Untuk memastikan akurasi formulasi spasial Haversine dan pendeteksian geofence:

```bash
npm test
```

Hasil uji:
* `Haversine: distance between identical coordinates should be 0` ✔
* `Haversine: distance between Malang and Surabaya should be approx 70-85 km` ✔
* `ETA estimation calculates realistic response time` ✔
* `Geofence detection within 500 meters` ✔

---

## 🚀 Panduan Menjalankan Aplikasi
1. Buka terminal di folder proyek:
   ```bash
   cd smart-health-emergency-lbs
   ```
2. Jalankan Expo Development Server:
   ```bash
   npx expo start
   ```
3. Scan QR code dengan aplikasi **Expo Go** pada smartphone Android fisik, atau tekan `a` untuk emulator Android, atau tekan `w` untuk mode web.

---

## 📋 Architect's Audit Checklist & Integrasi AIK
* **Check 1: Explicit Error Handling & Permissions**  
  Penanganan status izin lokasi diperiksa sebelum memulai pelacakan. Jika ditolak, sistem memberikan fallback lokasi default Kampus III UMM tanpa menyebabkan crash aplikasi.
* **Check 2: Graceful Fallbacks & Skeleton UI**  
  Komponen peta memiliki fallback Radar Visual interaktif ketika library native belum terinisialisasi.
* **Check 3: Unsubscribe & Cleanup (Zero Memory Leak)**  
  Langganan pelacak GPS dibersihkan seketika komponen di-*unmount* melalui ref tracking.
* **Nilai AIK (Ikhlas, Itqan, Amanah)**  
  - *Itqan (Ketelitian/Profesionalisme):* Kode terstruktur rapi, tervalidasi dengan unit test, dan mematuhi 16ms mandate.  
  - *Amanah (Dapat Dipercaya):* Data koordinat pasien dijaga keakuratannya dan disiapkan untuk enkripsi data sensitif (expo-secure-store).  
  - *Ikhlas:* Berorientasi pada kemaslahatan masyarakat melalui penanganan darurat medis (SDG 3).
