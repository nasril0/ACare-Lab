# ACare — Aplikasi Layanan Servis AC

Aplikasi pemesanan servis AC berbasis React Native, TypeScript, dan Expo Router.

**Expo SDK: 58** (`expo ~58.1.0`, React Native 0.88.1, React 19.3.0, Expo Router ~58.0.33).

## Dokumentasi

- [Checklist Demo Modul 1–6](docs/CHECKLIST-DEMO-MODUL1-6.md) — langkah demo, kemungkinan pertanyaan, dan ide modifikasi kode langsung.
- [PDF Alur Logika Modul 5](docs/PDF-MODUL5-ALUR-LOGIKA.pdf) — dokumen 8 halaman alur logika Location, Document Picker, Camera, dan Contacts.
- [Vibe Coding Reflection Modul 6](docs/VIBE-CODING-REFLECTION-MODUL6.md) — refleksi pengerjaan fitur notifikasi.

## Fitur

### Pemesanan servis
- Tamu (belum login) hanya melihat daftar layanan dan estimasi harga di beranda.
- Pelanggan yang sudah login dapat memilih layanan, tanggal, jam, mengisi data, lokasi, dan lampiran.
- Pesanan disimpan di Supabase (`service_bookings`) dan statusnya dipantau di bagian "Pesanan saya".
- Admin melihat panel ringkasan **Pesanan masuk**, **Diproses**, **Selesai**, dan **Dibatalkan** (kartu bisa ditekan untuk memfilter), mengonfirmasi pesanan baru, serta membatalkan pesanan yang belum final.
- Teknisi mengambil pesanan terkonfirmasi lalu memperbarui progres hingga selesai; pesanan yang dibatalkan admin tampil tanpa tombol aksi.
- Status pesanan disegarkan otomatis setiap 10 detik selama beranda aktif, ditambah pull-to-refresh.

### Peran pengguna
- Peran mengikuti akun yang sedang login melalui `user_metadata.role`: `admin`, `teknisi`, atau pelanggan (default).
- Akun baru dari halaman daftar otomatis menjadi pelanggan (`role: "customer"`).
- Untuk menjadikan sebuah akun admin atau teknisi, buka **Supabase Dashboard → Authentication → Users**, edit user tersebut, lalu isi **User Metadata**, misalnya `{"name": "Nama Teknisi", "role": "teknisi"}` atau `{"name": "Nama Admin", "role": "admin"}`. Setelah itu keluar dan masuk lagi di aplikasi.
- Badge peran di pojok kanan atas beranda dapat ditekan oleh pelanggan, admin, dan teknisi untuk membuka rincian akun (nama, email, peran) beserta tombol **Keluar dari Akun**. Badge **Tamu** tetap statis. Setelah keluar, pengguna tetap di beranda sebagai Tamu.

### Akses perangkat
- **Location (`expo-location`)** — tombol **"Gunakan lokasi saya"** di form pesanan meminta izin, mengambil `latitude`, `longitude`, dan `accuracy`, lalu mengisi alamat secara otomatis lewat reverse geocode.
- **Document Picker (`expo-document-picker`)** — tombol **"Pilih file"** mengambil dokumen dari perangkat beserta `name`, `size`, `mimeType`, dan `uri`. Kasus user membatalkan (`result.canceled`) ditangani agar aplikasi tidak crash.
- **Camera (`expo-camera`)** — tombol **"Foto kondisi AC"** membuka modal kamera dengan izin (`useCameraPermissions`), `CameraView`, pengambilan gambar (`takePictureAsync`), dan tombol ganti kamera depan/belakang.
- **Contacts (`expo-contacts`)** — tombol **"Simpan ke kontak"** di detail teknisi menyimpan nama, perusahaan, telepon, dan email teknisi ke kontak perangkat.

> Koordinat lokasi dan nama lampiran ikut tersimpan pada pesanan di `service_bookings`. File dokumen/foto belum diunggah ke storage; pratinjau foto/file hanya tersedia di form sebelum pesanan dibuat.

### Daftar teknisi
- Data teknisi diambil dari API eksternal `https://dummyjson.com/users`.
- Data API dipetakan ke object dengan interface TypeScript (`Technician`).
- Async function custom (`getTechnicians` dengan retry) dan pre-built (`fetch`).
- Demonstrasi `.then()`, `resolve()`, dan `reject()` pada service API.
- Pencarian teknisi berdasarkan nama melalui endpoint `/users/search`.
- Halaman detail dengan dynamic routing `/technicians/[id]`.
- Favorit teknisi disimpan lokal dengan AsyncStorage.
- State loading, error, retry, empty state, dan pull-to-refresh.

### Akun & pesanan cloud
- Sign Up dan Sign In Supabase dengan email serta kata sandi.
- Token sesi disimpan aman memakai `expo-secure-store` di native dan `localStorage` di web.
- `AuthContext` global dengan `onAuthStateChange()` sehingga sesi langsung sinkron.
- Dashboard akun hanya bisa dibuka setelah login; halaman lain tetap publik.
- Pesanan cloud `service_orders` bisa dibuat, dilihat, diubah statusnya, dan dihapus.
- RLS Supabase membatasi setiap akun hanya pada pesanannya sendiri.

### State, hooks & navigasi
- Halaman contoh mendemonstrasikan `useState` dan `useEffect` melalui counter.
- Halaman detail menerima parameter `count` melalui `useLocalSearchParams()`.
- Navigasi `router.push()`, `router.back()`, dan `router.replace()`.

### Notifikasi (Modul 6 — Push Notification)
- **Notifikasi lokal & terjadwal** (`app/local.tsx`): notifikasi instan, tertunda 5 detik, alarm harian berulang pukul 09.00, batalkan pengingat berdasarkan notification ID, serta batalkan semua jadwal dan bersihkan tray.
- **Pendaftaran token push** (`app/push.tsx`, `lib/notificationService.ts`): validasi perangkat fisik, channel Android, izin notifikasi, `ExponentPushToken`, dan tombol salin token.
- **Pengujian push jarak jauh**: kirim notifikasi dari `https://expo.dev/notifications` memakai token perangkat dengan payload `{"screen": "/technicians"}`.
- **Penerima & perutean dalam aplikasi** (`app/_layout.tsx`): `setNotificationHandler` untuk foreground, `routeToMissionScreen` membaca payload `screen`, fallback ke beranda, serta listener untuk foreground, background/tap, dan cold start.

## Library akses perangkat

| Library | Versi | Kegunaan |
| --- | --- | --- |
| `expo-location` | ~58.0.24 | Ambil koordinat & reverse geocode alamat |
| `expo-document-picker` | ~58.0.5 | Pilih file dari penyimpanan perangkat |
| `expo-camera` | ~58.0.14 | Tampilkan kamera & ambil foto |
| `expo-contacts` | ~58.0.12 | Simpan teknisi ke kontak perangkat |
| `expo-notifications` | ~58.1.12 | Notifikasi lokal, jadwal, izin, dan push token |
| `expo-device` | ~58.0.5 | Cek perangkat fisik untuk push jarak jauh |
| `expo-clipboard` | ~58.0.4 | Salin `ExponentPushToken` ke clipboard |

## Konfigurasi izin (app.json)

Plugin berikut sudah terdaftar beserta teks izinnya:

```json
[
  "expo-router",
  "expo-font",
  "expo-secure-store",
  ["expo-location", { "locationWhenInUsePermission": "ACare menggunakan lokasi untuk mengisi alamat servis." }],
  ["expo-camera", { "cameraPermission": "ACare menggunakan kamera untuk memfoto kondisi AC." }],
  ["expo-contacts", { "contactsPermission": "ACare menggunakan kontak untuk menyimpan data teknisi." }],
  "expo-notifications"
]
```

- **iOS 18:** saat meminta akses kontak, pilih **Allow Full Access** (bukan "Limited"), jika tidak penyimpanan kontak gagal.
- **Kamera & lokasi** sebaiknya diuji di **HP fisik** melalui Expo Go, bukan simulator (simulator iOS tidak punya kamera).
- Di Expo Go, teks izin yang tampil adalah teks bawaan Expo Go; teks custom di atas berlaku saat build standalone/dev build.

## Konfigurasi Supabase

1. Buat project di Supabase dan aktifkan provider **Email** di Authentication → Providers.
2. Salin `.env.example` menjadi `.env`, lalu isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
3. Jalankan `supabase/service_orders.sql` dan `supabase/service_bookings.sql` melalui Supabase SQL Editor. Jika `service_bookings.sql` sudah pernah dijalankan sebelumnya, jalankan ulang file tersebut agar constraint status menerima **Dibatalkan**.
4. Restart Expo dengan `npx expo start --clear` setelah mengubah `.env`.
5. Gunakan **anon key**; jangan pernah memakai `service_role` key.

Tanpa kredensial Supabase, tampilan tamu, daftar teknisi, dan akses perangkat tetap tampil; login, pendaftaran, serta pemesanan servis memerlukan Supabase aktif dan tabel `service_bookings`.

## Menjalankan project

1. Pastikan Node.js **22.13 atau lebih baru** dan npm terpasang.
2. Buka folder `ACare-Demo` di VS Code.
3. Jalankan `npm install`.
4. Isi `.env` dan jalankan `supabase/service_orders.sql` serta `supabase/service_bookings.sql` seperti bagian sebelumnya.
5. Pastikan dependency akses perangkat dan notifikasi terpasang:
   ```bash
   npx expo install expo-location expo-document-picker expo-camera expo-contacts
   npx expo install expo-notifications expo-device expo-clipboard
   ```
6. Jalankan `npx expo install --fix` lalu `npx expo-doctor`.
7. Login agar akun Expo Go dan Expo CLI sama:
   ```bash
   npx expo login
   ```
8. Jalankan `npx expo start --clear --go`, lalu scan QR melalui **Expo Go**.
9. Jika jaringan lokal bermasalah, gunakan `npx expo start --tunnel`.
10. Untuk browser: `npm run web`.

**Catatan Expo Go:** gunakan versi terbaru yang mendukung SDK 58.

## Struktur file

```text
ACare-Demo/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── local.tsx                   # notifikasi lokal & terjadwal (Modul 6)
│   ├── push.tsx                    # token push & uji push jarak jauh (Modul 6)
│   ├── detail.tsx
│   └── technicians/
│       ├── index.tsx
│       ├── search.tsx
│       ├── favorite.tsx
│       └── [id].tsx
├── lib/
│   ├── notificationService.ts      # registrasi perangkat -> ExponentPushToken
│   └── supabase.ts
├── src/
│   ├── components/
│   │   ├── AccountSheet.tsx         # bottom sheet rincian akun & logout
│   │   ├── AdminOrders.tsx          # panel ringkasan, filter, konfirmasi & batal pesanan admin
│   │   ├── CameraCaptureModal.tsx   # modal kamera
│   │   ├── ErrorMessage.tsx
│   │   ├── Loading.tsx
│   │   ├── ScreenHeader.tsx
│   │   ├── StatCard.tsx
│   │   ├── TechnicianCard.tsx
│   │   └── TechnicianOrders.tsx     # panel pesanan untuk role teknisi
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── data/
│   │   └── services.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── bookingService.ts        # CRUD pesanan servis (service_bookings)
│   │   ├── favoriteService.ts
│   │   ├── orderService.ts
│   │   └── technicianService.ts
│   ├── styles/
│   │   ├── acareStyles.ts
│   │   ├── deviceStyles.ts          # style lokasi/lampiran/kamera
│   │   ├── notificationStyles.ts    # style layar notifikasi Modul 6
│   │   └── technicianStyles.ts
│   ├── types/
│   │   ├── index.ts
│   │   └── technician.ts
│   └── utils/
│       ├── booking.ts               # helper status & progres pesanan
│       └── delay.ts
├── supabase/
│   ├── service_bookings.sql         # tabel + RLS pesanan tamu/pelanggan/admin/teknisi
│   └── service_orders.sql
├── .env.example
├── app.json
├── package.json
├── tsconfig.json
└── README.md
```

## Alur akses perangkat

1. Masuk terlebih dahulu sebagai pelanggan (akun baru otomatis berperan pelanggan). Setelah login kamu diarahkan kembali ke beranda.
2. Pilih layanan, tanggal, dan jam servis, lalu isi nama pelanggan.
3. Pada kolom **Alamat lengkap**, tekan **"Gunakan lokasi saya"** → izinkan akses lokasi → alamat terisi otomatis dan koordinat + akurasi muncul di bawah kolom.
4. Buka section **"Lampiran (opsional)"**:
   - Tekan **"Pilih file"** untuk melampirkan dokumen (nama file dan ukuran tampil, bisa dihapus).
   - Tekan **"Foto kondisi AC"** untuk membuka kamera, coba **ganti kamera depan/belakang**, lalu ambil foto.
5. Tekan **"Buat Pesanan Servis"**. Pesanan tersimpan ke Supabase dan muncul di **"Pesanan saya"** lengkap dengan baris **Lokasi** dan **Lampiran**.
6. Dari menu **"Teknisi ACare"** → pilih salah satu teknisi.
7. Di **Detail Teknisi**, tekan **"Simpan ke kontak"** → izinkan akses kontak → data teknisi tersimpan di kontak perangkat.

## Pemetaan konsep akses perangkat

| Fitur | File | API / fungsi |
| --- | --- | --- |
| Izin & data lokasi | `app/index.tsx` | `requestForegroundPermissionsAsync`, `getCurrentPositionAsync` |
| Alamat otomatis | `app/index.tsx` | `reverseGeocodeAsync` |
| Pilih dokumen | `app/index.tsx` | `getDocumentAsync`, `result.canceled`, `assets[0]` |
| Izin & tampilan kamera | `src/components/CameraCaptureModal.tsx` | `useCameraPermissions`, `CameraView` |
| Ambil foto & ganti kamera | `src/components/CameraCaptureModal.tsx` | `takePictureAsync`, state `facing` |
| Simpan kontak | `app/technicians/[id].tsx` | `Contacts.requestPermissionsAsync`, `Contacts.Contact.create` |
| Tipe data | `src/types/index.ts` | `OrderLocation`, `DeviceAttachment`, `ServiceBooking`, `BookingStatus` |
| Styling | `src/styles/deviceStyles.ts` | `StyleSheet` |

## Alur teknisi ACare

1. Dari halaman utama ACare, tekan **Teknisi ACare**.
2. Tunggu daftar teknisi dimuat dari API. Tarik ke bawah untuk refresh.
3. Tekan kartu teknisi untuk membuka detail `/technicians/[id]`.
4. Tekan ikon hati untuk menyimpan teknisi ke favorit.
5. Buka ikon hati di header atau tombol **Lihat teknisi favorit**.
6. Tutup dan buka kembali aplikasi — favorit tetap tersimpan.
7. Gunakan fitur pencarian untuk memanggil endpoint `/users/search`.

## Alur akun & pesanan cloud

1. Dari halaman utama ACare, tekan **Akun & Pesanan Cloud**.
2. Daftar dengan email dan kata sandi, lalu masuk.
3. Buat pesanan cloud pada dashboard akun.
4. Tarik ke bawah untuk menyegarkan data dari Supabase.
5. Ubah status pesanan, hapus pesanan, atau keluar dari akun.

## Alur peran & pesanan servis (service_bookings)

1. **Tamu** membuka beranda: hanya hero, menu **Teknisi ACare**, daftar layanan + harga, dan tombol **Masuk / Daftar**. Form pesanan, "Pesanan saya", serta menu **Akun & Pesanan Cloud**, **Pengingat Servis**, **Notifikasi Push**, dan **State & Navigasi** disembunyikan sampai pengguna login.
2. Setelah login/daftar dari tombol tersebut, pengguna diarahkan kembali ke beranda (`?next=/`) dan tampilan menyesuaikan peran akun.
3. Tekan badge peran di pojok kanan atas untuk melihat rincian akun. Tekan **Keluar dari Akun** → konfirmasi **Ya, Keluar** di dalam bottom sheet → pengguna tetap di beranda sebagai Tamu dan isian form/pesanan dibersihkan.
4. **Pelanggan** membuat pesanan → tersimpan dengan status **Menunggu Konfirmasi** dan tampil di **Pesanan saya**.
5. **Admin** melihat panel **Pesanan pelanggan** berisi empat kartu ringkasan:
   - **Pesanan masuk** → status `Menunggu Konfirmasi`.
   - **Diproses** → status `Dikonfirmasi`, `Teknisi Menuju Lokasi`, `Sedang Dikerjakan`.
   - **Selesai** → status `Selesai`.
   - **Dibatalkan** → status `Dibatalkan`.

   Tekan salah satu kartu untuk memfilter daftar; tekan lagi atau tekan **Tampilkan semua** untuk mereset filter.
6. **Admin** menekan **Konfirmasi Pesanan** → status menjadi **Dikonfirmasi**. Admin juga dapat menekan **Batalkan Pesanan** → konfirmasi **Ya, Batalkan** di dalam kartu pesanan → status menjadi **Dibatalkan**. Tombol batal hanya tersedia selama status belum `Selesai` atau `Dibatalkan`.
7. **Teknisi** melihat pesanan terkonfirmasi yang belum diambil di **Pesanan siap diambil**, lalu menekan:
   - **Ambil Pesanan** → status **Teknisi Menuju Lokasi**, pesanan pindah ke **Tugas saya**.
   - **Mulai Pengerjaan** → status **Sedang Dikerjakan**.
   - **Selesaikan** → status **Selesai**.
8. Pesanan yang sudah diambil teknisi lain otomatis tidak terlihat oleh teknisi lain (diatur RLS). Pesanan yang dibatalkan admin tetap terlihat oleh pelanggan dan teknisi yang ditugaskan, dengan badge merah **Dibatalkan** tanpa tombol aksi.
9. Status pesanan disegarkan otomatis setiap 10 detik selama beranda terbuka dan pengguna login, ditambah pull-to-refresh di semua peran. Respons polling lama diabaikan bila sudah ada aksi lokal yang lebih baru.
10. Pastikan `supabase/service_bookings.sql` sudah dijalankan (atau dijalankan ulang) di SQL Editor Supabase sebelum menguji alur ini. Menjalankan ulang file tersebut aman dan memperbarui constraint status agar menerima **Dibatalkan**.

## Modul 6 — Notifikasi (Push Notification)

### Pemetaan konsep

| Fitur | File | API / fungsi |
| --- | --- | --- |
| Handler foreground | `app/_layout.tsx` | `Notifications.setNotificationHandler` (top-level, native saja) |
| Notifikasi instan | `app/local.tsx` | `scheduleNotificationAsync` dengan `trigger: null` |
| Notifikasi tertunda 5 detik | `app/local.tsx` | `SchedulableTriggerInputTypes.TIME_INTERVAL` |
| Alarm harian berulang (Codelab 1) | `app/local.tsx` | `SchedulableTriggerInputTypes.DAILY` (09.00) |
| Batalkan pengingat tertentu (Codelab 2) | `app/local.tsx` | `cancelScheduledNotificationAsync(id)` |
| Batalkan semua + bersihkan tray | `app/local.tsx` | `cancelAllScheduledNotificationsAsync`, `dismissAllNotificationsAsync` |
| Cek perangkat fisik | `lib/notificationService.ts` | `Device.isDevice` |
| Channel Android | `lib/notificationService.ts` | `setNotificationChannelAsync("default", ...)` |
| Izin notifikasi | `lib/notificationService.ts` | `getPermissionsAsync`, `requestPermissionsAsync` |
| ExponentPushToken | `lib/notificationService.ts` | `getExpoPushTokenAsync({ projectId })` |
| Salin token | `app/push.tsx` | `Clipboard.setStringAsync` |
| Perutean payload (Codelab 3) | `app/_layout.tsx` | `routeToMissionScreen(data, router)` |
| Cold start | `app/_layout.tsx` | `getLastNotificationResponseAsync` |
| Foreground | `app/_layout.tsx` | `addNotificationReceivedListener` |
| Background / tap | `app/_layout.tsx` | `addNotificationResponseReceivedListener` |

### Cara menguji

1. Jalankan `npx expo start --clear --go`, buka aplikasi di **perangkat fisik**.
2. **Notifikasi Lokal**:
   - Tekan **Notifikasi Instan** → notifikasi langsung muncul.
   - Tekan **Jadwalkan 5 Detik** → notifikasi muncul 5 detik kemudian; notification ID tampil.
   - Tekan **Alarm Harian 09.00** → notifikasi berulang setiap hari pukul 09.00.
   - Tekan **Batalkan Pengingat Ini** → hanya ID terakhir yang dibatalkan.
   - Tekan **Batalkan Semua & Bersihkan Tray** → semua jadwal dibatalkan dan tray dibersihkan.
3. **Push Token**:
   - Tekan **Daftarkan Perangkat / Ambil Token** → izinkan notifikasi → `ExponentPushToken[...]` tampil.
   - Tekan **Salin Token**.
4. **Push jarak jauh**:
   - Buka `https://expo.dev/notifications` di browser.
   - Tempel token, isi judul dan isi, lalu isi **Data (JSON)** dengan payload, misalnya `{"screen": "/technicians"}`.
   - Kirim, lalu ketuk notifikasi: aplikasi membuka halaman Teknisi ACare.
   - Payload tanpa `screen` (mis. `{}`) akan mengarahkan kembali ke beranda `/`.
   - Uji juga saat aplikasi foreground, background, dan ditutup total (cold start).
5. **Perutean** dibaca dari `response.notification.request.content.data.screen`:
   - Contoh tujuan: `/technicians`, `/modul2`, `/modul4`, `/detail`, `/local`, `/push`, `/`.
6. Di **web**, notifikasi hanya tersedia di iOS/Android: layar **Push Token** menampilkan pemberitahuan inline dengan tombol nonaktif, sedangkan tombol di layar **Notifikasi Lokal** tidak menjadwalkan notifikasi.

### Catatan FCM (Android) & push jarak jauh

- Pengiriman push Android melalui Expo Push Service memerlukan kredensial **FCM HTTP v1**: unduh `google-services.json` dari Firebase lalu rujuk lewat `android.googleServicesFile` di `app.json`, dan unggah service account key ke kredensial EAS (sekali per proyek).
- `projectId` diambil dari `Constants.expoConfig.extra.eas.projectId` (atau `Constants.easConfig.projectId`). `app.json` sudah tertaut ke proyek EAS `@nsrilh/acare-demo` (`extra.eas.projectId`). Jika `app.json` diubah, jalankan ulang `npx expo start --clear`.
- Uji push jarak jauh memerlukan perangkat fisik. Di Expo Go, dukungan push remote mengikuti kebijakan Expo; bila tidak tersedia, gunakan development/preview build.
- Contoh permintaan dari backend (bagian 3.5 modul):
  ```http
  POST https://exp.host/--/api/v2/push/send
  Content-Type: application/json

  {
    "to": "ExponentPushToken[xxxxxxxxxxxxxx]",
    "title": "ACare",
    "body": "Teknisi ACare menuju lokasi Anda.",
    "data": { "screen": "/technicians" }
  }
  ```

## Pemetaan konsep async & API

| Konsep | Implementasi |
| --- | --- |
| External API + Interface | `src/services/technicianService.ts`, `src/types/technician.ts` |
| Custom async function | `getTechnicians()` dengan retry dan `delay()` |
| Pre-built async function | `fetch()` di dalam `requestJson()` |
| `.then()` | `fetchTechnicians()` dan `getTechnicianById()` |
| `resolve()` / `reject()` | `requestJson()` dan `getTechnicianById()` |
| Handling error | `ApiError`, state error, tombol retry |
| Async storage | `src/services/favoriteService.ts` |
| Dynamic route | `app/technicians/[id].tsx` |

## Konsep dasar yang diterapkan
- **Import & export:** data layanan, tipe, dan StyleSheet dipisah per file.
- **Komponen React Native:** `View`, `Text`, `TextInput`, `Pressable`, `ScrollView`, `Image`.
- **External styling:** `acareStyles.ts`, `technicianStyles.ts`, `deviceStyles.ts`.
- **Custom function:** `createBooking`, `claimBooking`, `updateBookingStatus`, `fetchBookings`, `formatRupiah`, `formatFileSize`, `toTechnician`.
- **Condition & looping:** peran tamu/pelanggan/admin/teknisi, status pesanan, `.map()` untuk daftar.
- **Type & array of objects:** `ACService`, `ServiceBooking`, `BookingStatus`, `Technician`, `OrderLocation`, `DeviceAttachment`.
- **State:** `useState` untuk form, pesanan, lokasi, lampiran, kamera, teknisi, favorit; peran dibaca dari akun yang login.
- **Effect:** `useEffect` dan `useFocusEffect` untuk fetching, sinkronisasi favorit, memuat ulang pesanan saat beranda aktif, serta polling status pesanan tiap 10 detik (dibersihkan saat beranda tidak aktif).

## Batasan
- Peran disimpan di `user_metadata` untuk kebutuhan demo; untuk produksi sebaiknya gunakan `app_metadata` atau tabel peran dengan kebijakan yang lebih ketat.
- Pesanan servis tersimpan di Supabase (`service_bookings`); layar **Akun & Pesanan Cloud** tetap memakai tabel terpisah `service_orders`.
- Pembatalan pesanan hanya dapat dilakukan admin untuk status selain `Selesai` dan `Dibatalkan`; constraint status di database harus sudah memakai versi terbaru `supabase/service_bookings.sql`.
- File lampiran dokumen/foto belum diunggah ke storage; yang tersimpan di pesanan hanya nama lampiran (dan koordinat lokasi).
- Alamat otomatis memakai reverse geocode.
- Favorit teknisi hanya tersimpan lokal di perangkat.
- Data teknisi berasal dari API publik; rating, jumlah pekerjaan, dan pengalaman dihitung lokal untuk demo.
- Diperlukan koneksi internet untuk memuat data teknisi dan pesanan cloud.
- Fitur akun cloud memerlukan project Supabase yang aktif dan terkonfigurasi.
- Kamera dan lokasi sebaiknya diuji di HP fisik; kontak iOS 18 butuh izin penuh.
- Notifikasi lokal dan push hanya tersedia di iOS/Android (tidak di web).
- Push jarak jauh memerlukan perangkat fisik, `projectId` EAS, dan kredensial FCM untuk Android.
