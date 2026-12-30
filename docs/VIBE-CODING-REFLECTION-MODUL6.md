# Vibe Coding Reflection — Modul 6 (Push Notification)

## 1. Strategi

- Membaca Modul 6 dari awal sampai akhir, lalu menandai empat kriteria tugas yang
  paling penting: pemberitahuan lokal & terjadwal, pendaftaran token push,
  pengujian push jarak jauh, dan penerima pemberitahuan & perutean dalam aplikasi.
- Mengikuti struktur file yang dicontohkan modul: `lib/notificationService.ts`,
  `app/local.tsx`, `app/push.tsx`, dan pengaturan listener di `app/_layout.tsx`.
- Mengerjakan secara bertahap: pasang dependency → service token push → layar
  notifikasi lokal → layar token push → handler & listener di root layout → uji
  tipe dan build web.
- Meminta AI hanya melengkapi bagian yang belum ada dan menyesuaikan tema ACare,
  tanpa menambah fitur di luar modul.

## 2. Prompt

Prompt utama yang dipakai:

- "Baca dan pahami Modul 6 pemrograman mobile ini."
- "Kerjakan Tugas Minggu Demo Modul 6 di ACare-Demo, harus sesuai modul dan
  jangan berlebihan."
- "Ini empat kriteria yang paling penting: pemberitahuan lokal & terjadwal,
  pendaftaran token push, pengujian push jarak jauh, penerima pemberitahuan &
  perutean dalam aplikasi."
- "Cek apakah tipe trigger dan API sudah sesuai dengan expo-notifications versi
  yang terpasang."

## 3. Evaluasi

- Memeriksa `Notifications.SchedulableTriggerInputTypes.DAILY` dan
  `TIME_INTERVAL` terhadap tipe `expo-notifications` yang terpasang. Trigger
  `DAILY` sudah berulang dengan `hour` dan `minute`, sehingga tidak memerlukan
  properti `repeats`.
- Memakai `shouldShowBanner`, `shouldShowList`, `shouldPlaySound`, dan
  `shouldSetBadge` pada `setNotificationHandler` (menggantikan `shouldShowAlert`
  yang sudah deprecated).
- Menjalankan `tsc --noEmit` dan `npx expo export --platform web` untuk memastikan
  tidak ada error tipe dan web tetap berjalan.
- Mencocokkan perilaku setiap tombol dengan bagian modul: instan, 5 detik, harian,
  batalkan ID tertentu, batalkan semua, ambil token, salin token, dan routing
  payload `screen`.

## 4. Debugging

- Error tipe pada `router.push("/local")` dan `router.push("/push")` karena
  `.expo/types/router.d.ts` masih daftar rute lama. Solusinya menjalankan
  `npx expo start` sebentar agar Expo Router membuat ulang tipe rute, lalu
  `tsc --noEmit` kembali lolos.
- `expo-notifications` tidak berjalan di web, sehingga semua pemanggilan API
  notifikasi diberi penjagaan `Platform.OS !== "web"` dan tombol menampilkan
  pesan "hanya tersedia di iOS/Android".
- Di layar push, pembacaan status izin di dalam `finally` dibungkus `try/catch`
  agar `setLoading(false)` tetap dijalankan walaupun pembacaan izin gagal.

## 5. Pemahaman

`routeToMissionScreen(data, router)` menerima payload notifikasi (`data`) dan
objek router. Fungsi ini mengambil `data.screen`; jika berupa string, aplikasi
memanggil `router.push(screen)` untuk membuka layar tujuan (misalnya
`/technicians`). Jika `screen` tidak ada, fungsi mengarahkan pengguna kembali ke
beranda `/`.

Fungsi ini dipanggil dari tiga kondisi siklus hidup:

1. **Cold start** — `getLastNotificationResponseAsync()` membaca respons
   peluncuran saat aplikasi ditutup total lalu dibuka lewat notifikasi.
2. **Foreground** — `addNotificationReceivedListener` mencatat notifikasi yang
   tiba saat aplikasi sedang aktif; banner tetap tampil berkat
   `setNotificationHandler`.
3. **Background / tap** — `addNotificationResponseReceivedListener` menangkap
   ketukan notifikasi dari tray, membaca `response.notification.request.content.data`,
   lalu memanggil `routeToMissionScreen`.

Kedua langganan listener dibersihkan dengan `.remove()` di fungsi pembersihan
`useEffect` agar tidak terjadi kebocoran memori.
