# Checklist Demo Modul 1–6 — ACare-Demo

Dokumen ini adalah daftar persiapan dan uji demo individu untuk aplikasi **ACare-Demo** (Expo SDK 58, React Native, TypeScript, Expo Router, Supabase). Isinya disusun mengikuti kriteria **Tugas Pekan Demo / Tugas Minggu Demo** pada Modul 1–6, fitur yang benar-benar ada di kode, dan batasan yang perlu disampaikan dengan jujur saat demo.

Dokumen terkait:

- [`README.md`](../README.md) — cara menjalankan proyek, pemetaan konsep, dan konfigurasi.
- [`docs/PDF-MODUL5-ALUR-LOGIKA.pdf`](PDF-MODUL5-ALUR-LOGIKA.pdf) — dokumen 8 halaman alur logika akses perangkat Modul 5.
- [`docs/VIBE-CODING-REFLECTION-MODUL6.md`](VIBE-CODING-REFLECTION-MODUL6.md) — refleksi Modul 6.
- [`supabase/service_bookings.sql`](../supabase/service_bookings.sql) dan [`supabase/service_orders.sql`](../supabase/service_orders.sql) — skema + RLS.

---

## 0. Persiapan sebelum demo

### Akun & database

- [ ] `.env` sudah berisi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` (gunakan anon key, bukan `service_role`).
- [ ] Provider **Email** aktif di Supabase Dashboard → Authentication → Providers.
- [ ] `supabase/service_orders.sql` sudah dijalankan di SQL Editor.
- [ ] `supabase/service_bookings.sql` sudah dijalankan; **jika sebelumnya sudah pernah dijalankan, jalankan ulang** agar constraint status menerima `Dibatalkan`.
- [ ] Siapkan minimal tiga akun uji:
  - Pelanggan: akun hasil daftar biasa (`user_metadata.role = "customer"`).
  - Admin: Supabase Dashboard → Authentication → Users → edit user → User Metadata `{"name": "Nama Admin", "role": "admin"}`.
  - Teknisi: User Metadata `{"name": "Nama Teknisi", "role": "teknisi"}`.
- [ ] Setelah mengubah metadata, **keluar lalu masuk lagi** di aplikasi agar sesi membaca metadata terbaru.

### Perangkat & pengecekan teknis

- [ ] `npm install` selesai tanpa error.
- [ ] HP fisik terpasang **Expo Go** yang mendukung SDK 58 dan login dengan akun Expo yang sama seperti CLI (`npx expo login`).
- [ ] Jalankan `npx expo start --clear --go`; jika jaringan lokal bermasalah gunakan `npx expo start --tunnel`.
- [ ] Untuk uji web (terutama konfirmasi hapus Modul 4): `npm run web`.
- [ ] Cek tipe: `node node_modules/typescript/bin/tsc --noEmit` → harus lolos tanpa error.
- [ ] Cek bundel web: `npx expo export --platform web --output-dir <folder-temp-di-luar-proyek>` → harus selesai tanpa error.
- [ ] Buka [`docs/PDF-MODUL5-ALUR-LOGIKA.pdf`](PDF-MODUL5-ALUR-LOGIKA.pdf) di viewer agar siap ditunjukkan.
- [ ] Siapkan koneksi internet stabil (data teknisi dari `dummyjson.com`, auth & pesanan dari Supabase).

### Ringkasan peran (berlaku di seluruh modul)

| Peran | Cara ditentukan | Yang terlihat di beranda |
| --- | --- | --- |
| **Tamu** | Tidak ada session/user | Hero, tombol **Masuk / Daftar**, menu **Teknisi ACare**, daftar layanan + harga. Form pesanan, "Pesanan saya", dan 4 kartu menu lain disembunyikan. |
| **Pelanggan** | Login, `user_metadata.role` bukan `admin`/`teknisi` | Form pemesanan, "Pesanan saya", **Teknisi ACare**, dan 4 kartu menu: Akun & Pesanan Cloud, Pengingat Servis, Notifikasi Push, State & Navigasi. |
| **Admin** | Login dengan `user_metadata.role = "admin"` | Panel **Pesanan pelanggan** (4 kartu ringkasan), tanpa form pemesanan. |
| **Teknisi** | Login dengan `user_metadata.role = "teknisi"` | Panel **Pesanan untuk teknisi** berisi pesanan siap diambil dan tugas saya. |

> Peran hanya dibaca dari `user_metadata.role`. Logout dikonfirmasi secara inline di bottom sheet akun (`Batal` / `Ya, Keluar`) dan mengembalikan pengguna ke beranda sebagai Tamu dengan form/pesanan dibersihkan.

### Urutan demo yang disarankan (10–15 menit)

1. **Tamu** — tunjukkan beranda dan menu Teknisi ACare (Modul 3 singkat).
2. **Daftar / masuk pelanggan** dari tombol beranda → kembali ke beranda (`?next=/`) → buat pesanan servis dengan lokasi, dokumen, dan foto (Modul 5 + Modul 4 auth).
3. **Admin** → konfirmasi satu pesanan, batalkan satu pesanan lain (uji kartu ringkasan & filter).
4. **Teknisi** → ambil, mulai, dan selesaikan pesanan.
5. **Teknisi ACare** — detail, pencarian, favorit, dan "Simpan ke kontak" (Modul 3 + 5).
6. **State & Navigasi** — counter dan push/back/replace (Modul 2).
7. **Akun & Pesanan Cloud** — CRUD `service_orders` + hapus dengan konfirmasi (Modul 4).
8. **Pengingat Servis / Notifikasi Push** — notifikasi lokal, token, dan push jarak jauh (Modul 6).
9. Jelaskan Modul 1 lewat peta kode (tipe, array of objects, custom function, loop, style).

---

## Modul 1 — Dasar React Native, TypeScript & Styling

### Kriteria dan implementasi

| Kriteria Tugas Pekan Demo | Bobot | Implementasi di ACare-Demo |
| --- | --- | --- |
| Menerapkan custom function & loop | 10% | `formatRupiah`, `formatFileSize`, `formatScheduleDate`, `buildScheduleDates`, `getErrorMessage` di `app/index.tsx`; `createBooking`, `fetchBookings`, `claimBooking` di `src/services/bookingService.ts`; loop `for` untuk retry di `getTechnicians`; `.map()` untuk render layanan/teknisi/pesanan; `.filter()` di `getTechnicianStats`. |
| Menerapkan Type & Array of Objects | 10% | `src/types/index.ts` (`ACService`, `BookingStatus`, `OrderLocation`, `DeviceAttachment`, `ServiceBooking`), `src/types/technician.ts` (`Technician`, `DummyUser`), array layanan `services` di `src/data/services.ts`. |
| Menerapkan Inline & External Styles | 10% | External: `StyleSheet.create` di `src/styles/acareStyles.ts`, `modul4Styles.ts`, `deviceStyles.ts`, `notificationStyles.ts`, `technicianStyles.ts`. Inline: gaya teks counter di `app/modul2.tsx` dan style kondisional badge ketersediaan di `app/technicians/[id].tsx`. |
| Menjawab pertanyaan | 15% | Lihat bagian tanya-jawab di bawah. |
| Menyelesaikan modifikasi kode | 15% | Lihat ide modifikasi langsung di bawah. |

*(Codelab 1–5 memiliki bobot terpisah 40%.)*

### Checklist demo

- [ ] Buka beranda sebagai Tamu: tunjukkan 4 layanan dari array `services` dirender dengan `.map()` dan harga diformat `formatRupiah` (`Rp75.000`, dst.).
- [ ] Tunjukkan `src/data/services.ts` dan `src/types/index.ts`: satu objek layanan mengikuti `interface ACService`; array bertipe `ACService[]`.
- [ ] Tunjukkan custom function `formatRupiah` (memakai `toLocaleString("id-ID")`) dan `formatFileSize` (percabangan B/KB/MB) di `app/index.tsx`.
- [ ] Tunjukkan loop: `.map()` pada daftar layanan, dan loop `for` pada `getTechnicians` untuk percobaan ulang (retry) di `src/services/technicianService.ts`.
- [ ] Tunjukkan external style `src/styles/acareStyles.ts` (`StyleSheet.create`) dan inline style pada counter di `app/modul2.tsx` (`style={{ color: colors.blue, fontSize: 42, ... }}`) serta badge kondisional di `app/technicians/[id].tsx`.
- [ ] Sebutkan bahwa TypeScript membantu menangkap kesalahan tipe saat `tsc --noEmit`.

### Kemungkinan pertanyaan & jawaban singkat

- **Apa beda custom function dan fungsi bawaan?** Custom function kita definisikan sendiri untuk kebutuhan aplikasi (mis. `formatRupiah`, `createBooking`); fungsi bawaan sudah tersedia dari bahasa/framework (mis. `.map()`, `toLocaleString()`).
- **Kenapa memakai `interface` dan array of objects?** Supaya bentuk data konsisten dan mudah divalidasi TypeScript; daftar layanan/teknisi/pesanan adalah kumpulan objek yang dirender berulang dengan `.map()`.
- **Kapan memakai inline style vs external style?** External `StyleSheet.create` untuk gaya yang dipakai berulang dan menjaga file rapi; inline untuk penyesuaian kecil/kondisional (mis. warna badge sesuai status ketersediaan).
- **Bagaimana `formatFileSize` bekerja?** Jika ukuran kosong → "Ukuran tidak diketahui"; di bawah 1.024 B tampil dalam B; di bawah 1 MB tampil KB dengan 1 desimal; selebihnya MB.
- **Di mana contoh loop `for`?** Di `getTechnicians`: mencoba `fetchTechnicians` hingga `retries + 1` kali, memberi jeda `600 * (attempt + 1)` ms, lalu melempar error terakhir jika semua gagal.
- **Apa fungsi `getErrorMessage`?** Menyeragamkan pesan error dari `Error`, objek Supabase `{ message }`, atau teks fallback.

### Ide modifikasi kode langsung (Modul 1)

- **Menambah layanan baru:** tambahkan objek ke array `services` di `src/data/services.ts` dengan field `id`, `name`, `description`, `price`, `duration`, `category` (salah satu dari `Pembersihan`, `Perawatan`, `Perbaikan`, `Instalasi`), dan `icon` (nama ikon Feather, mis. `"wind"` atau `"thermometer"`). Layanan otomatis muncul di beranda, pilihan form, dan chip di Modul 4.
- **Mengubah format harga:** ubah `formatRupiah` di `app/index.tsx`, misalnya menambah spasi setelah `Rp` (`Rp ${amount.toLocaleString("id-ID")}`) — ingat juga memperbarui ekspektasi tampilan di semua tempat.
- **Menambah fungsi hitung:** buat `const countServices = (items: ACService[]) => items.length;` atau `items.filter((item) => item.category === "Perbaikan").length` lalu tampilkan di beranda.
- **Mengubah inline style:** ubah `fontSize`/`color` counter di `app/modul2.tsx` atau warna badge ketersediaan di `app/technicians/[id].tsx`.

---

## Modul 2 — State, Hooks & Navigasi

### Kriteria dan implementasi

| Kriteria Tugas Pekan Demo | Bobot | Implementasi di ACare-Demo |
| --- | --- | --- |
| Menerapkan hook `useState` dan `useEffect` | 10% | `app/modul2.tsx`: `count` dan `activityMessage`; `useEffect` dengan dependensi `[count]` memperbarui pesan setiap nilai berubah. State lain di seluruh aplikasi memakai `useState` (form, lokasi, lampiran, kamera, loading, error, dll.). |
| Menerapkan `push()`, `back()`, dan minimal satu fungsi expo-router lain | 10% | `router.push()` dari `/modul2` ke `/detail` sambil mengirim parameter `count`; `router.back()` di halaman detail; `router.replace("/")` di modul2 dan detail; `useLocalSearchParams()` di `app/detail.tsx`; `useFocusEffect()` di beberapa layar. |
| Menerapkan `_layout.tsx` dan `<Stack.Screen>` | 10% | `app/_layout.tsx`: `AuthProvider`, `Stack` dengan `screenOptions={{ headerShown: false }}`, dan deklarasi `<Stack.Screen>` untuk `index`, `local`, `push`, `modul2`, `detail`, rute `technicians/*`, serta `modul4`. Layout bersarang `app/modul4/_layout.tsx` memiliki `Stack` + route guard sendiri. |
| Menjawab pertanyaan | 15% | Lihat bagian tanya-jawab. |
| Menyelesaikan modifikasi kode | 15% | Lihat ide modifikasi langsung. |

*(Codelab 1–2 berbobot 40%.)*

### Checklist demo

- [ ] Login terlebih dahulu (kartu **State & Navigasi** hanya tampil setelah login), lalu buka kartu **State & Navigasi** dari beranda.
- [ ] Tekan **Tambah Counter** beberapa kali → angka naik dan teks `activityMessage` ikut berubah ("Nilai counter terakhir diperbarui menjadi N.").
- [ ] Tekan **Reset Counter** → kembali ke `0`.
- [ ] Atur counter ke nilai tertentu (mis. 3), tekan **router.push() · Buka Detail** → halaman detail membuka `/detail` dan menampilkan angka `3` dari parameter `count`.
- [ ] Tekan **router.back() · Kembali** di halaman detail → kembali ke `/modul2` dengan state counter masih utuh.
- [ ] Dari halaman detail, uji **router.replace() · Ke Beranda** → langsung ke `/` (halaman detail diganti, bukan ditumpuk). Uji juga tombol replace di modul2.
- [ ] Buka `app/_layout.tsx` dan tunjukkan deklarasi `<Stack.Screen name="modul2" ... />` / `<Stack.Screen name="detail" ... />`; tunjukkan juga `app/modul4/_layout.tsx` sebagai contoh nested layout.

### Kemungkinan pertanyaan & jawaban singkat

- **Apa fungsi `useState`?** Menyimpan data yang bisa berubah di komponen; perubahan state memicu render ulang. Contoh: `const [count, setCount] = useState(0)`.
- **Apa fungsi `useEffect` dan kenapa ada `[count]`?** Menjalankan efek samping setelah render. Array dependensi `[count]` membuat efek hanya berjalan saat `count` berubah (dan saat mount pertama), bukan setiap render.
- **Kenapa tombol berubah menjadi angka terbaru?** Karena `setCount((current) => current + 1)` memakai nilai state sebelumnya, lalu React merender ulang teks `{count}`.
- **Beda `router.push()`, `router.back()`, dan `router.replace()`?** `push` menambah halaman baru ke stack; `back` kembali ke halaman sebelumnya; `replace` mengganti halaman saat ini sehingga tidak bisa kembali ke halaman yang diganti lewat stack.
- **Apa fungsi `useLocalSearchParams()`?** Membaca parameter dinamis dari URL, mis. `{ count: "3" }` di `/detail?count=3`; nilainya string, sehingga perlu konversi bila ingin dihitung.
- **Kenapa memakai `<Stack.Screen>`?** Mendaftarkan konfigurasi layar pada Stack navigator, mis. judul (`title`) atau menyembunyikan header; tanpa deklarasi pun rute tetap ada, tetapi pengaturan per layar ini yang didemonstrasikan.
- **Catatan `router.back()`:** jika `/modul2` dibuka langsung tanpa riwayat navigasi, `back()` bisa tidak berpindah layar. Saat demo, buka lewat beranda.

### Ide modifikasi kode langsung (Modul 2)

- **Tombol kurang counter:** tambahkan `Pressable` di `app/modul2.tsx` dengan `onPress={() => setCount((current) => Math.max(0, current - 1))}`.
- **Kirim parameter tambahan ke detail:** ubah `router.push` menjadi `params: { count: String(count), note: "demo" }`, lalu baca `note` dengan `useLocalSearchParams<{ count?: string; note?: string }>()` di `app/detail.tsx`.
- **Ubah judul layar:** ubah `options={{ title: "Demo Modul 2" }}` pada `<Stack.Screen name="modul2" ... />` di `app/_layout.tsx` (karena `headerShown: false`, judul ini baru terlihat jika `headerShown` diaktifkan untuk layar tersebut; alternatif lain: ubah teks `heroTitle` di `app/modul2.tsx`).
- **Reset otomatis:** tambahkan `useEffect` yang mengubah pesan ketika `count` mencapai kelipatan 5, atau tombol baru yang mengubah state lain.

---

## Modul 3 — Async, External API & Penyimpanan Lokal

### Kriteria dan implementasi

| Kriteria Tugas Pekan Demo | Bobot | Implementasi di ACare-Demo |
| --- | --- | --- |
| Mengambil data dari External API dan memasukkannya ke Object dengan Interface | 10% | Base URL `https://dummyjson.com` di `src/services/api.ts`; `requestJson<T>()` memanggil `/users?limit=...` dan `/users/search?q=...`; respons `DummyUser` dipetakan oleh `toTechnician()` ke `Technician` (interface di `src/types/technician.ts`). |
| Menggunakan Custom & Pre-built Async Function | 10% | Custom async: `getTechnicians(limit, retries)` (retry + delay), `searchTechnicians`, `getTechnicianById`, `getTechnicianStats`. Pre-built: `fetch()` di dalam `requestJson` dan `.then()` di `fetchTechnicians`. |
| Menggunakan `.then()`, `.resolve()`, dan `.reject()` | 10% | `requestJson` adalah `new Promise<T>((resolve, reject) => ...)` yang memanggil `fetch(...).then(...)`, lalu `resolve(data)` / `reject(new ApiError(...))`; `getTechnicianById` memakai `new Promise` + `resolve(toTechnician(user))` + `reject(...)` untuk ID tidak valid/error. |
| Menjawab pertanyaan | 15% | Lihat bagian tanya-jawab. |
| Menyelesaikan modifikasi kode | 15% | Lihat ide modifikasi langsung. |

*(Codelab 1 berbobot 40%.)*

Fitur pendukung di UI:

- Daftar teknisi `app/technicians/index.tsx`: memuat data, pull-to-refresh, state loading/error/retry/empty, kartu statistik (`getTechnicianStats`).
- Pencarian `app/technicians/search.tsx`: memanggil `/users/search?q=...&limit=20`, debounce 450 ms, menampilkan hasil/error/loading.
- Detail dinamis `app/technicians/[id].tsx`: rute `/technicians/[id]`, memanggil `getTechnicianById(id)`.
- Favorit `app/technicians/favorite.tsx` + `src/services/favoriteService.ts`: disimpan di AsyncStorage (`@acare:favorite-technicians`).

### Checklist demo

- [ ] Dari beranda (boleh sebagai Tamu), tekan **Teknisi ACare** → daftar teknisi tampil dari `dummyjson.com/users`; tunjukkan kartu ringkasan total/tersedia/favorit.
- [ ] Tarik ke bawah untuk refresh.
- [ ] Buka salah satu kartu → masuk ke detail `/technicians/[id]`; tunjukkan data yang dipetakan dari API (nama, email, telepon, perusahaan, kota/negara, rating, pekerjaan, pengalaman, ketersediaan).
- [ ] Tekan ikon/tombol favorit di kartu atau tombol **Simpan ke favorit** di detail → buka **Teknisi Favorit**; keluar dan buka lagi aplikasi untuk menunjukkan favorit tetap tersimpan (AsyncStorage).
- [ ] Buka ikon pencarian → ketik nama (mis. `emily`), tunggu ±0,5 detik → hasil dari endpoint `/users/search` tampil; kosongkan pencarian untuk melihat state awal.
- [ ] Opsional uji error: aktifkan mode pesawat, tarik refresh atau buka detail → pesan error dan tombol **Coba lagi** tampil; matikan mode pesawat lalu retry.
- [ ] Tunjukkan kode `src/services/technicianService.ts`: `toTechnician` (mapping objek), `getTechnicians` (custom async + loop retry), `getTechnicianById` (`resolve`/`reject`), dan `src/services/api.ts` (`fetch` pre-built + `.then` + `AbortController` timeout 10 detik).

### Kemungkinan pertanyaan & jawaban singkat

- **Apa beda custom async function vs pre-built async function?** Custom async function adalah fungsi `async` buatan sendiri yang menyusun alur (mis. `getTechnicians` dengan retry); pre-built async function adalah API bawaan yang sudah mengembalikan Promise (mis. `fetch()`).
- **Di mana `.then()` digunakan?** Di `requestJson` (`fetch(...).then(response => ...).then(data => resolve(data))`) dan `fetchTechnicians` (`requestJson(...).then(response => response.users.map(toTechnician))`).
- **Kenapa `requestJson` dan `getTechnicianById` membungkus dengan `new Promise`?** Untuk menunjukkan konstruksi Promise eksplisit dengan `resolve` saat sukses dan `reject` saat gagal; `getTechnicianById` juga langsung `reject` jika ID bukan bilangan positif.
- **Kenapa perlu interface `DummyUser` dan `Technician`?** `DummyUser` memodelkan bentuk respons API; `Technician` adalah model aplikasi yang lebih rapi. `toTechnician` menjembatani keduanya, termasuk nilai turunan (rating, jumlah pekerjaan, spesialisasi) untuk kebutuhan demo.
- **Apa itu `ApiError` dan bagaimana timeout ditangani?** `ApiError` membawa pesan + status HTTP; `AbortController` membatalkan `fetch` setelah 10 detik dan `reject` dengan pesan timeout. HTTP non-OK (mis. 404) juga di-reject.
- **Bagaimana retry bekerja?** `getTechnicians` melakukan `for` hingga `retries + 1` percobaan; antar percobaan menunggu `delay(600 * (attempt + 1))`; jika semua gagal, melempar error terakhir agar UI menampilkan tombol coba lagi.
- **Di mana `useMemo`/`Set` dipakai?** Di layar teknisi, `favoriteIds` dihitung dari daftar favorit untuk mengecek status favorit tiap kartu dengan cepat.

### Ide modifikasi kode langsung (Modul 3)

- **Ubah jumlah data:** ubah default `limit = 12` pada `getTechnicians` (atau ubah pemanggilan `getTechnicians()` di `app/technicians/index.tsx`) menjadi angka lain, mis. `6`.
- **Ubah aturan ketersediaan:** di `toTechnician`, ubah `available: user.id % 4 !== 0` menjadi aturan lain (mis. `user.id % 3 !== 0`) lalu tunjukkan badge "Tersedia"/"Sedang bertugas" dan statistik berubah.
- **Ubah batas pencarian:** ubah `limit=20` pada `searchTechnicians` menjadi `limit=10` atau tambahkan field yang ditampilkan di kartu.
- **Tambah field turunan:** tambahkan properti baru di interface `Technician` + hasil mapping `toTechnician` (mis. inisial nama), lalu tampilkan di `app/technicians/[id].tsx`; pastikan semua tempat yang membutuhkan field tersebut diperbarui.
- **Uji reject:** di `app/technicians/[id].tsx`, sementara ubah `technicianId` menjadi `-1` atau `0` untuk melihat pesan "ID teknisi tidak valid." dari `reject` (kembalikan lagi setelah demo).

---

## Modul 4 — Autentikasi, Secure Storage & Cloud Database

### Kriteria dan implementasi

| Kriteria Tugas Pekan Demo | Bobot | Implementasi di ACare-Demo |
| --- | --- | --- |
| Secure Token Storage | 5% | `lib/supabase.ts`: `ExpoSecureStoreAdapter` memakai `expo-secure-store` (`getItemAsync`, `setItemAsync`, `deleteItemAsync`) di native; di web memakai `localStorage` dengan fallback memori. Opsi `persistSession`, `autoRefreshToken`, `detectSessionInUrl: false`. |
| Supabase Auth Flow (Sign Up, Sign In, Sign Out, Loading States) | 10% | `app/modul4/login.tsx`: mode masuk/daftar, input nama saat daftar, validasi field kosong, `signUp` dengan metadata `{ name, role: "customer" }`, `signInWithPassword`, loading spinner, pesan error; daftar berhasil tanpa session meminta pengguna masuk. `app/modul4/index.tsx`: tombol **Keluar** dengan loading. Bottom sheet akun di beranda juga memakai `signOut()` dari `AuthContext`. |
| Global AuthContext & Real-time Session Subscription | 5% | `src/context/AuthContext.tsx`: `AuthProvider` membaca `getSession()` saat mount (dengan fallback loading 4 detik), berlangganan `onAuthStateChange()` untuk sinkronisasi `user`/`session`, menyediakan `signOut()` (scope lokal) dan hook `useAuth()`. |
| Route Protection Guards | 5% | `app/modul4/_layout.tsx` + `app/_layout.tsx`: pengguna tanpa session yang membuka `/modul4` diarahkan ke `/modul4/login`; pengguna login yang membuka `/modul4/login` tanpa parameter `next` diarahkan ke `/modul4`. Parameter `next` divalidasi hanya path internal yang diawali `/` dan bukan `//`. |
| Menjawab pertanyaan | 15% | Lihat bagian tanya-jawab. |
| Tantangan kode langsung (5 menit) | 20% | Lihat ide modifikasi langsung. |

*(Codelab 1–5 berbobot 40%.)*

Fitur pendukung:

- Tabel `service_orders` (terpisah dari `service_bookings`) dengan RLS per pengguna di `supabase/service_orders.sql`; operasi CRUD di `src/services/orderService.ts`.
- Dashboard `app/modul4/index.tsx`: form buat pesanan (judul, layanan, nama pelanggan, jadwal opsional, alamat opsional), daftar pesanan, pull-to-refresh, toggle status `Menunggu` ↔ `Selesai`, dan hapus dengan konfirmasi.
- Konfirmasi hapus: native memakai `Alert.alert`; web memakai `globalThis.confirm` karena `Alert.alert` di `react-native-web` tidak menampilkan dialog.
- Tombol **Masuk / Daftar** di beranda mengarah ke `/modul4/login?next=/`; setelah login/daftar dengan session, pengguna kembali ke beranda.

### Checklist demo

- [ ] Pastikan sedang keluar (Tamu). Di beranda, tekan **Masuk / Daftar** → layar login dengan keterangan "Masuk untuk melanjutkan pemesanan servis AC." (karena ada `?next=/`).
- [ ] Uji daftar: pindah ke mode daftar, isi nama, email, kata sandi → jika konfirmasi email Supabase nonaktif, akun langsung masuk dan diarahkan ke beranda; jika aktif, muncul pesan untuk masuk setelah verifikasi email.
- [ ] Login sebagai pelanggan → kembali ke beranda, badge peran **Pelanggan**, form pemesanan dan 4 kartu menu muncul.
- [ ] Uji route guard: keluar, lalu buka `/modul4` langsung (mis. lewat URL web atau deep link) → diarahkan ke `/modul4/login`. Saat sudah login, buka `/modul4/login` tanpa `next` → diarahkan ke `/modul4`.
- [ ] Dari beranda, buka kartu **Akun & Pesanan Cloud** → dashboard "Pesanan Servis Cloud" menampilkan nama user.
- [ ] Buat pesanan cloud: isi judul, pilih layanan, isi nama pelanggan, opsional jadwal/alamat, tekan **Simpan ke Cloud** → muncul di daftar dengan status **Menunggu**, form dikosongkan, data tersimpan di `service_orders`.
- [ ] Tarik ke bawah untuk refresh data dari Supabase.
- [ ] Tekan **Tandai selesai** → status berubah menjadi **Selesai**; tekan **Tandai menunggu** → kembali **Menunggu** (pembaruan optimistis, rollback + reload jika gagal).
- [ ] Tekan **Hapus**:
  - Di HP: muncul `Alert.alert` "Hapus pesanan?" dengan pilihan **Batal** / **Hapus**.
  - Di web: muncul dialog konfirmasi browser (`confirm`); pilih OK untuk menghapus.
  - Setelah dikonfirmasi, kartu hilang dari daftar.
- [ ] Uji RLS: login akun pelanggan lain → pesanan milik akun pertama tidak terlihat karena policy `auth.uid() = user_id`.
- [ ] Tunjukkan `lib/supabase.ts` (adapter SecureStore/localStorage), `src/context/AuthContext.tsx` (`onAuthStateChange`), `app/modul4/login.tsx` (sign up/in, `next`), `app/modul4/_layout.tsx` (guard), dan `supabase/service_orders.sql` (tabel + RLS).
- [ ] Jelaskan singkat logika peran di beranda: `user_metadata.role` → `admin` / `teknisi` / pelanggan; Tamu jika `user` null.

### Kemungkinan pertanyaan & jawaban singkat

- **Bagaimana token sesi disimpan aman?** Di native, adapter Supabase memakai `expo-secure-store` (Keychain iOS / Keystore Android). Di web memakai `localStorage` (fallback memori bila tidak tersedia) karena SecureStore tidak tersedia di web; ini demo, bukan jaminan keamanan produksi web.
- **Apa fungsi `AuthProvider` dan `onAuthStateChange`?** `AuthProvider` menyediakan `user`, `session`, `isLoading`, `signOut` ke seluruh pohon komponen. `onAuthStateChange` mendengarkan event login/logout/refresh token agar state global langsung sinkron; subscription di-unsubscribe saat unmount.
- **Kenapa ada fallback loading 4 detik?** Agar UI tidak macet di layar loading bila pembacaan sesi menggantung; setelah 4 detik `isLoading` dipaksa selesai.
- **Bagaimana route protection bekerja?** Dua lapis: guard di `app/modul4/_layout.tsx` dan di `app/_layout.tsx`. Keduanya memeriksa `session`/`user` dan segmen rute, lalu `router.replace`.
- **Kenapa `next` divalidasi?** Untuk mencegah open redirect: hanya menerima string yang diawali `/` dan tidak diawali `//`; `getSafeNextRoute` mengembalikan `null` jika tidak aman, lalu tujuan default `/modul4` dipakai.
- **Apa itu RLS?** Row Level Security: aturan di database yang membatasi baris mana yang boleh dibaca/diubah pengguna. `service_orders.sql` mengaktifkan RLS dan membuat policy select/insert/update/delete berdasarkan `auth.uid() = user_id`.
- **Apa beda `service_orders` dan `service_bookings`?** `service_orders` adalah tabel latihan Modul 4 untuk CRUD cloud pribadi (status hanya `pending`/`completed`). `service_bookings` adalah alur inti pesanan servis ACare dengan peran tamu/pelanggan/admin/teknisi, status `Menunggu Konfirmasi` sampai `Dibatalkan`, dan RLS multi-peran. Keduanya sama-sama memakai sesi Supabase yang sama.
- **Apa yang terjadi saat logout?** `signOut({ scope: "local" })` menghapus sesi perangkat lalu mengecek `getSession()`; jika sesi masih ada, error dilempar dan ditampilkan di UI. Dashboard Modul 4 punya tombol **Keluar** sendiri; bottom sheet di beranda memakai konfirmasi inline sebelum memanggil `signOut()`.

### Ide modifikasi kode langsung (Modul 4)

- **Validasi panjang kata sandi:** di `handleAuth` (`app/modul4/login.tsx`), sebelum memanggil Supabase tambahkan `if (password.length < 6) { Alert.alert("Kata sandi terlalu pendek", "Minimal 6 karakter."); return; }` (di web, tampilkan lewat state `message` bila ingin terlihat).
- **Tampilkan ringkasan jumlah pesanan:** di dashboard, hitung `const pendingCount = orders.filter((order) => order.status === "pending").length;` dan tampilkan di dekat judul daftar. Ini melatih array + state tanpa mengubah database.
- **Wajibkan jadwal atau alamat:** ubah validasi `handleCreate` agar `schedule` wajib diisi (tampilkan pesan error), atau tambahkan field form baru yang tersimpan di state dan dikirim ke `createOrder`.
- **Ubah tampilan status:** ganti label "Menunggu"/"Selesai" atau warna pill di `renderOrder` tanpa mengubah nilai status database.
- **Jika asisten meminta field baru di database:** ingat perubahan harus mencakup `supabase/service_orders.sql` (kolom + migrasi `alter table`) dan `src/types/index.ts` (`ServiceOrder`, `NewServiceOrder`), bukan hanya form. Ini lebih berisiko saat live coding; komunikasikan langkahnya.

---

## Modul 5 — Akses Perangkat (Device Access)

### Kriteria dan implementasi

| Kriteria Tugas Pekan Demo | Bobot | Implementasi di ACare-Demo |
| --- | --- | --- |
| Minimal satu library Expo Device Access yang dibahas di modul | 10% | Tiga library dipakai: `expo-location`, `expo-document-picker`, `expo-camera`. |
| Minimal satu library Expo Device Access lain (selain location, camera, document-picker) | 10% | `expo-contacts` — tombol **Simpan ke kontak** di detail teknisi (`app/technicians/[id].tsx`). |
| Membuat PDF 5–10 halaman berisi alur logika kode | 10% | [`docs/PDF-MODUL5-ALUR-LOGIKA.pdf`](PDF-MODUL5-ALUR-LOGIKA.pdf) — 8 halaman A4: arsitektur & pola izin, Location, Document Picker, Camera, Contacts, integrasi & matriks error, pengujian & kunci jawaban, peta file. |
| Menjawab pertanyaan | 15% | Lihat bagian tanya-jawab. |
| Menyelesaikan modifikasi kode | 15% | Lihat ide modifikasi langsung. |

*(Codelab 1–3 berbobot 40%.)*

Pemetaan kode:

| Fitur | File utama | API kunci |
| --- | --- | --- |
| Lokasi & alamat otomatis | `app/index.tsx` (`handleUseLocation`) | `requestForegroundPermissionsAsync`, `getCurrentPositionAsync` (`Accuracy.Balanced`), `reverseGeocodeAsync` |
| Pilih dokumen | `app/index.tsx` (`pickDocument`) | `DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true })`, `result.canceled`, `result.assets[0]` |
| Kamera | `src/components/CameraCaptureModal.tsx` | `useCameraPermissions`, `CameraView`, `takePictureAsync({ quality: 0.7 })`, state `facing` dan `capturing` |
| Simpan kontak | `app/technicians/[id].tsx` (`handleSaveContact`) | `Contacts.requestPermissionsAsync`, `Contacts.Contact.create` |
| Tipe data | `src/types/index.ts` | `OrderLocation`, `DeviceAttachment` |
| Styling | `src/styles/deviceStyles.ts` | `StyleSheet.create` |

### Checklist demo (wajib di HP fisik)

- [ ] Login sebagai Pelanggan. Isi form pemesanan: pilih layanan, tanggal, jam, dan nama pelanggan.
- [ ] **Lokasi:** tekan **Gunakan lokasi saya** → izinkan akses lokasi → alamat terisi otomatis, koordinat 5 desimal dan akurasi (mis. `±12 m`) muncul di bawah kolom alamat; tombol menampilkan loading "Mencari lokasi..." lalu kembali normal.
- [ ] **Lokasi ditolak (opsional):** tolak izin lokasi (atau cabut izin di pengaturan) → muncul Alert "Izin lokasi ditolak"; aplikasi tidak crash; alamat/koordinat lama tidak berubah. Jelaskan bahwa reverse geocode berada di `try/catch` terpisah sehingga koordinat tetap tersimpan walau alamat otomatis gagal.
- [ ] **Dokumen:** buka bagian **Lampiran (opsional)** → tekan **Pilih file** → pilih file → kartu lampiran menampilkan ikon dokumen, nama file, ukuran (`formatFileSize`), dan tombol `×` untuk menghapus.
- [ ] **Picker dibatalkan:** tekan **Pilih file** lalu Cancel → tidak ada Alert error dan lampiran sebelumnya (jika ada) tetap.
- [ ] **Kamera:** tekan **Foto kondisi AC** → modal kamera muncul.
  - Jika izin belum ada: tunjukkan layar izin dengan tombol **Izinkan Kamera** dan **Batal**.
  - Setelah diizinkan: preview tampil penuh (`flex: 1`), tekan tombol ganti kamera untuk mengubah depan/belakang, lalu ambil foto.
  - Foto kembali ke form sebagai lampiran "Foto kondisi AC" dengan pratinjau gambar 44×44; form lain tidak hilang.
- [ ] Tekan **Buat Pesanan Servis** → pesanan tersimpan ke `service_bookings` dan muncul di **"Pesanan saya"** lengkap dengan baris **Lokasi** dan **Lampiran**.
- [ ] **Kontak:** buka **Teknisi ACare** → pilih teknisi → tekan **Simpan ke kontak** → izinkan kontak.
  - iOS 18: pilih **Allow Full Access** (bukan Limited) agar penulisan kontak berhasil.
  - Muncul Alert "Kontak tersimpan"; periksa aplikasi Kontak perangkat memuat nama, perusahaan, telepon, dan email teknisi.
- [ ] Tunjukkan file PDF Modul 5 (8 halaman) dan jelaskan struktur halaman 1–8 sekilas.
- [ ] Sampaikan batasan: file fisik dokumen/foto belum diunggah ke Supabase Storage; database hanya menyimpan `attachment_name` dan objek `location`. URI lokal/pratinjau hanya bertahan selama sesi form.

### Kemungkinan pertanyaan & jawaban singkat

- **Mengapa reverse geocode dipisah `try/catch`?** Koordinat adalah data utama; alamat otomatis hanya pelengkap. Jika layanan geocode gagal, koordinat tetap tersimpan dan pengguna bisa mengetik alamat manual.
- **Apa beda Success Result dan Canceled Result pada Document Picker?** Success: `canceled: false` dan `assets` berisi minimal satu file (`uri`, `name`, `size`, `mimeType`). Canceled: `canceled: true`, `assets: null`; kode langsung `return` tanpa Alert dan tidak menghapus lampiran lama.
- **Mengapa kamera memakai conditional rendering tiga cabang?** `!permission` (masih memuat → spinner), `!permission.granted` (tampilkan penjelasan + tombol izin), dan izin diberikan (render `CameraView`).
- **Mengapa kamera dibungkus modal?** Form tetap berada di belakang modal sehingga isian lain tidak hilang; setelah foto diambil modal ditutup dan URI dikirim ke parent lewat `onCaptured`.
- **Kenapa kamera sempat blank dan bagaimana solusinya?** `CameraView` butuh ukuran layout; memberi `flex: 1` pada container dan kamera membuat preview mengisi ruang yang tersedia.
- **Mengapa Document Picker tidak meminta izin terpisah?** Sistem memakai mekanisme pemilih dokumen dengan akses terbatas hanya ke file yang dipilih pengguna; `copyToCacheDirectory: true` menyalin file ke cache aplikasi agar URI stabil selama sesi.
- **Kenapa `expo-contacts` dipilih sebagai library tambahan?** Paling relevan dengan tema layanan AC: pelanggan bisa menyimpan kontak teknisi yang akan datang ke rumah; kriterianya memang meminta library device access lain di luar location/camera/document-picker.
- **Apa isi `OrderLocation` dan `DeviceAttachment`?** `OrderLocation { latitude, longitude, accuracy }`; `DeviceAttachment { uri, name, kind: "document" | "photo", mimeType?, size? }`.
- **Mengapa izin kamera/lokasi/kontak sebaiknya diuji di perangkat fisik?** Simulator iOS tidak memiliki kamera; GPS dan buku kontak lebih realistis di HP; teks izin custom di `app.json` baru berlaku pada build standalone/dev build, sedangkan di Expo Go memakai teks bawaan Expo Go.

### Ide modifikasi kode langsung (Modul 5)

- **Ubah kualitas foto:** di `CameraCaptureModal.tsx` ubah `takePictureAsync({ quality: 0.7 })` menjadi `quality: 0.5`; jelaskan efek ukuran file vs kualitas.
- **Ubah akurasi lokasi:** di `app/index.tsx` ubah `Location.Accuracy.Balanced` menjadi `Location.Accuracy.High`; jelaskan trade-off akurasi vs konsumsi baterai/waktu.
- **Filter dokumen PDF saja:** ubah `DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true })` menjadi `{ copyToCacheDirectory: true, type: "application/pdf" }`; tunjukkan file non-PDF tidak bisa dipilih (perilaku bergantung platform).
- **Tambah label/field kontak:** di `handleSaveContact`, tambahkan `note: "Teknisi ACare"` pada `Contacts.Contact.create` atau ubah label telepon `"mobile"` menjadi `"work"`.
- **Ubah `formatFileSize` atau tampilan lampiran:** mis. tampilkan `mimeType` di kartu lampiran `app/index.tsx`.
- **Tips:** setelah perubahan pada API izin/kamera, uji ulang di HP fisik, bukan hanya di web.

---

## Modul 6 — Push Notification

### Kriteria dan implementasi

| Kriteria Tugas Minggu Demo | Bobot | Implementasi di ACare-Demo |
| --- | --- | --- |
| Pemberitahuan Lokal & Terjadwal | 5% | `app/local.tsx`: **Notifikasi Instan** (`trigger: null`), **Jadwalkan 5 Detik** (`TIME_INTERVAL`, `repeats: false`, `channelId`), **Alarm Harian 09.00** (`DAILY`, `hour: 9`, `minute: 0`, `channelId`), **Batalkan Pengingat Ini** (`cancelScheduledNotificationAsync`), **Batalkan Semua & Bersihkan Tray** (`cancelAllScheduledNotificationsAsync` + `dismissAllNotificationsAsync`). Channel Android dipastikan sebelum izin/penjadwalan; penjadwalan dibungkus `try/catch` dengan Alert; web tidak menjadwalkan apa pun. |
| Pendaftaran Token Push | 5% | `lib/notificationService.ts`: `registerForPushNotificationsAsync()` (cek web → `Device.isDevice` → `ensureAndroidNotificationChannel()` → izin notifikasi → ambil `projectId` EAS → `getExpoPushTokenAsync({ projectId })`), semua kegagalan dilempar sebagai `Error` berbahasa Indonesia. `app/push.tsx`: tampilkan status izin, tombol ambil token, banner error inline, tampilkan & salin token (`expo-clipboard`), pemberitahuan inline + tombol nonaktif di web. |
| Pengujian Pemberitahuan Push Jarak Jauh | 10% | Kirim dari `https://expo.dev/notifications` memakai token perangkat + payload `{"screen": "/technicians"}` (atau tujuan lain); proyek EAS tertaut di `app.json` (`extra.eas.projectId`, owner `nsrilh`, slug `acare-demo`). Butuh perangkat fisik; Android memerlukan kredensial FCM HTTP v1 + `google-services.json` untuk build. |
| Penerima Pemberitahuan & Perutean Dalam Aplikasi | 15% | `app/_layout.tsx`: `setNotificationHandler` top-level (native saja, `shouldShowBanner/List/PlaySound/SetBadge`), `routeToMissionScreen(data, router)` membaca `data.screen` dan fallback `/`, observer di dalam `RootNavigator` menunggu auth siap (`ready = !isLoading`), antrean respons, deduplikasi `${identifier}:${actionIdentifier}`, `clearLastNotificationResponseAsync()`, listener foreground (`addNotificationReceivedListener`), tap/background (`addNotificationResponseReceivedListener`), cold start (`getLastNotificationResponseAsync`), dan `.remove()` saat cleanup. |
| Menjawab pertanyaan | 15% | Lihat bagian tanya-jawab. |
| Menyelesaikan tantangan (kode langsung) | 20% | Lihat ide modifikasi langsung. |

*(Codelab 1–3 berbobot 30%.)*

Pemetaan konsep ringkas:

| Fitur | File | API / fungsi kunci |
| --- | --- | --- |
| Channel Android `default` | `lib/notificationService.ts` | `ANDROID_NOTIFICATION_CHANNEL_ID`, `ensureAndroidNotificationChannel()`, `setNotificationChannelAsync` |
| Handler foreground | `app/_layout.tsx` | `Notifications.setNotificationHandler` (top-level, hanya native) |
| Notifikasi instan | `app/local.tsx` | `scheduleNotificationAsync` dengan `trigger: null` |
| Notifikasi tertunda | `app/local.tsx` | `SchedulableTriggerInputTypes.TIME_INTERVAL` (5 detik) |
| Alarm harian | `app/local.tsx` | `SchedulableTriggerInputTypes.DAILY` (09.00) |
| Batalkan pengingat berdasarkan ID | `app/local.tsx` | `cancelScheduledNotificationAsync(scheduledId)` |
| Batalkan semua + bersihkan tray | `app/local.tsx` | `cancelAllScheduledNotificationsAsync`, `dismissAllNotificationsAsync` |
| Token push | `lib/notificationService.ts` | `Device.isDevice`, `getPermissionsAsync`, `requestPermissionsAsync`, `getExpoPushTokenAsync` |
| Salin token | `app/push.tsx` | `Clipboard.setStringAsync` |
| Perutean payload | `app/_layout.tsx` | `routeToMissionScreen(data, router)` |

### Checklist demo (perangkat fisik, native)

- [ ] Pastikan aplikasi dibuka di HP fisik (iOS/Android) melalui Expo Go / development build; layar notifikasi **tidak** berfungsi di web.
- [ ] Login terlebih dahulu (kartu **Pengingat Servis** dan **Notifikasi Push** hanya tampil di beranda setelah login), lalu buka **Pengingat Servis** (`/local`).
- [ ] Ijinkan notifikasi saat diminta.
- [ ] Tekan **Notifikasi Instan** → notifikasi "Teknisi ACare Menuju Lokasi" langsung muncul (juga sebagai banner saat aplikasi foreground karena `setNotificationHandler`).
- [ ] Tekan **Jadwalkan 5 Detik** → teks status menampilkan ID notifikasi yang dijadwalkan; notifikasi "Pengingat Servis AC" muncul setelah ±5 detik.
- [ ] Tekan **Alarm Harian 09.00** → ID dan status diperbarui; notifikasi "Waktunya Perawatan AC" dijadwalkan berulang setiap hari pukul 09.00 (tidak perlu menunggu jam 09.00 untuk demo; cukup tunjukkan ID/status).
- [ ] Tekan **Batalkan Pengingat Ini** → hanya ID terakhir yang dibatalkan, status berubah, lalu Alert "Dibatalkan".
- [ ] Jadwalkan lagi (5 detik atau harian), lalu tekan **Batalkan Semua & Bersihkan Tray** → semua jadwal dibatalkan dan tray notifikasi dibersihkan.
- [ ] Buka **Notifikasi Push** (`/push`):
  - Tunjukkan status izin notifikasi.
  - Tekan **Daftarkan Perangkat / Ambil Token** → izinkan bila diminta → `ExponentPushToken[...]` tampil; tekan **Salin Token**.
  - Jelaskan pesan error inline yang mungkin muncul: emulator/simulator (bukan perangkat fisik), izin ditolak, `projectId` EAS tidak ada, atau pengambilan token gagal karena kredensial push belum siap. Semua error ditampilkan di banner inline, bukan Alert ganda.
- [ ] **Push jarak jauh:** buka `https://expo.dev/notifications` di browser, tempel token, isi judul/isi, dan Data (JSON) `{"screen": "/technicians"}`. Kirim lalu ketuk notifikasi → aplikasi membuka `/technicians`.
  - Uji juga saat aplikasi **foreground** (banner tampil; tap tetap merutekan) dan **background** (tap dari tray).
  - Uji **cold start**: tutup total aplikasi, kirim notifikasi, ketuk notifikasi di tray → aplikasi terbuka dan diarahkan ke layar tujuan setelah auth siap.
  - Uji fallback: payload `{}` (tanpa `screen`) → aplikasi kembali ke beranda `/`.
  - Uji variasi tujuan: `/local`, `/push`, `/modul2`, `/detail`, `/modul4` (jika belum login, `/modul4` akan dialihkan guard ke login).
- [ ] **Di web:** buka `/push` → banner "Mode web" tampil, tombol berubah menjadi "Tidak tersedia di web" dan nonaktif. Di `/local`, tombol tidak menjadwalkan notifikasi apa pun (fitur native-only; jangan mengharapkan dialog muncul di web).
- [ ] Jelaskan batasan Android remote push: Expo Push Service untuk Android memerlukan kredensial **FCM HTTP v1** (unduh `google-services.json` → rujuk lewat `android.googleServicesFile` di `app.json`; unggah service account key ke EAS). Di Expo Go SDK 58, dukungan push jarak jauh mengikuti kebijakan Expo; bila tidak tersedia, gunakan development/preview build. **Belum diverifikasi di perangkat untuk push jarak jauh pada proyek ini** — sampaikan status ini dengan jujur jika FCM belum dipasang.

### Kemungkinan pertanyaan & jawaban singkat

- **Apa beda notifikasi lokal dan push jarak jauh?** Lokal dijadwalkan/dipicu oleh perangkat sendiri (`scheduleNotificationAsync`, trigger `null`/waktu) tanpa server. Push jarak jauh dikirim dari server (Expo Push Service) ke perangkat memakai `ExponentPushToken`.
- **Apa itu `ExponentPushToken`?** Alamat unik perangkat/aplikasi untuk layanan push Expo; diambil via `getExpoPushTokenAsync({ projectId })` setelah izin diberikan. Token bisa berbeda per instalasi.
- **Mengapa perlu `Device.isDevice`?** Emulator/simulator tidak dapat menerima token push jarak jauh; fungsi melempar error yang jelas agar pengguna tahu harus memakai perangkat fisik.
- **Mengapa channel Android dibuat sebelum izin/penjadwalan?** Sejak Android 8.0, notifikasi harus terhubung ke notification channel agar prioritas, suara, dan tampilan sesuai. Channel `default` dengan `AndroidImportance.MAX` disiapkan oleh `ensureAndroidNotificationChannel()`, lalu dipakai sebagai `channelId` pada trigger terjadwal.
- **Apa fungsi `setNotificationHandler`?** Menentukan bagaimana notifikasi ditampilkan saat aplikasi di foreground. Di proyek ini banner & list ditampilkan (`shouldShowBanner`, `shouldShowList`), suara diputar, badge tidak diubah. Dipanggil di top-level dan hanya di native.
- **Bagaimana notifikasi dirutekan saat diketuk?** `routeToMissionScreen` mengambil `response.notification.request.content.data.screen`; jika berupa string, `router.push(screen)`; jika tidak ada, `router.push("/")`. Fungsi ini dipanggil untuk cold start (`getLastNotificationResponseAsync`), tap dari background (`addNotificationResponseReceivedListener`), sedangkan foreground juga mencatat notifikasi masuk lewat `addNotificationReceivedListener`.
- **Mengapa observer notifikasi dipindah ke dalam `RootNavigator` dan menunggu `ready = !isLoading`?** Router/auth harus siap sebelum navigasi dilakukan; respons yang masuk saat `isLoading` diantrekan dulu, lalu diproses setelah siap. Ini mencegah navigasi gagal/terlalu dini.
- **Mengapa ada dedupe key dan `clearLastNotificationResponseAsync()`?** Satu respons notifikasi bisa terbaca dari cold start dan listener tap; key `${request.identifier}:${actionIdentifier}` mencegah rute ganda. `clearLastNotificationResponseAsync()` membersihkan respons terakhir agar tidak diproses ulang saat aplikasi dibuka kembali.
- **Mengapa listener harus di-remove?** Mencegah kebocoran memori dan duplikasi handler saat komponen unmount/remount; cleanup mengembalikan `active = false` dan memanggil `.remove()` pada kedua listener.
- **Kenapa fitur notifikasi tidak jalan di web?** `expo-notifications` tidak mendukung notifikasi native di web; semua pemicu diberi penjagaan `Platform.OS === "web"`. Karena `Alert.alert` di `react-native-web` tidak menampilkan dialog, layar Push memakai banner inline, sedangkan pemicu lokal tidak melakukan apa pun di web.

### Ide modifikasi kode langsung (Modul 6)

- **Ubah waktu alarm harian:** di `app/local.tsx` (`scheduleDailyReminder`) ubah `hour: 9, minute: 0` menjadi mis. `hour: 8, minute: 30`; perbarui juga label tombol "Alarm Harian 09.00" dan teks status agar konsisten.
- **Ubah jeda notifikasi tertunda:** ubah `seconds: 5` menjadi `seconds: 10` di `scheduleDelayedNotification`, lalu perbarui label **Jadwalkan 5 Detik** dan pesan status.
- **Ubah payload perutean lokal:** di `triggerInstantNotification`, ubah `data: { screen: "/technicians" }` menjadi `{ screen: "/local" }` atau `{ screen: "/detail" }`; lalu ketuk notifikasi untuk menguji rute. Jelaskan fallback bila `screen` dihapus.
- **Ubah channel Android:** di `lib/notificationService.ts`, ubah `name: "Notifikasi ACare"` atau `AndroidImportance.MAX` menjadi `AndroidImportance.HIGH`; jika mengganti ID channel, pastikan `ANDROID_NOTIFICATION_CHANNEL_ID` dan trigger `channelId` tetap konsisten.
- **Ubah perilaku foreground:** di `app/_layout.tsx`, ubah `shouldPlaySound` menjadi `false` atau `shouldShowBanner` menjadi `false`; jelaskan efeknya saat notifikasi tiba di foreground.
- **Ubah fallback rute:** di `routeToMissionScreen`, ganti `router.push("/")` menjadi `router.push("/local")` untuk melihat fallback saat payload tidak punya `screen`.

---

## Checklist regresi lintas modul (wajib sebelum demo)

- [ ] **Tamu:** beranda hanya menampilkan hero, tombol **Masuk / Daftar**, menu **Teknisi ACare**, dan daftar layanan + harga. Form pemesanan, "Pesanan saya", dan 4 kartu menu lain tidak tampil. Menu Teknisi ACare tetap bisa dipakai.
- [ ] **Login pelanggan dari beranda:** tombol **Masuk / Daftar** → login → kembali ke beranda (`?next=/`); badge **Pelanggan**; form, "Pesanan saya", dan 4 kartu menu tampil.
- [ ] **Pelanggan buat pesanan:** pesanan tersimpan dengan status **Menunggu Konfirmasi**, muncul di "Pesanan saya" lengkap dengan layanan, jadwal, alamat, lokasi (jika diisi), dan nama lampiran (jika diisi).
- [ ] **Admin:** setelah keluar dan login dengan metadata `role: "admin"`, beranda menampilkan panel **Pesanan pelanggan** dengan 4 kartu ringkasan:
  - **Pesanan masuk** = `Menunggu Konfirmasi`
  - **Diproses** = `Dikonfirmasi` + `Teknisi Menuju Lokasi` + `Sedang Dikerjakan`
  - **Selesai** = `Selesai`
  - **Dibatalkan** = `Dibatalkan`
- [ ] **Filter admin:** menekan kartu memfilter daftar sesuai kelompok status; menekan kartu yang sama lagi atau **Tampilkan semua** mereset filter.
- [ ] **Konfirmasi & batal admin:** **Konfirmasi Pesanan** mengubah status menjadi **Dikonfirmasi**. **Batalkan Pesanan** menampilkan konfirmasi inline **Tidak** / **Ya, Batalkan** di dalam kartu (bukan `Alert.alert`), lalu status menjadi **Dibatalkan**. Tombol batal hanya ada saat status belum `Selesai`/`Dibatalkan`. Jika database belum dijalankan ulang dengan SQL terbaru, tampil pesan error yang mengarahkan untuk menjalankan ulang `service_bookings.sql`.
- [ ] **Teknisi:** setelah login dengan metadata `role: "teknisi"`, pesanan terkonfirmasi tampil di **Pesanan siap diambil** → **Ambil Pesanan** (status `Teknisi Menuju Lokasi`, pindah ke **Tugas saya**) → **Mulai Pengerjaan** (`Sedang Dikerjakan`) → **Selesaikan** (`Selesai`). Pesanan berstatus `Dibatalkan` tampil dengan badge merah tanpa tombol aksi.
- [ ] **Sinkronisasi:** pull-to-refresh bekerja di beranda untuk semua peran; status tersegarkan otomatis tiap ±10 detik selama beranda aktif (polling dibersihkan saat berpindah layar/tidak fokus).
- [ ] **Logout:** badge akun di kanan atas → bottom sheet akun → **Keluar dari Akun** → konfirmasi inline **Batal** / **Ya, Keluar** → kembali ke beranda sebagai Tamu; form dan state pesanan dibersihkan; tidak ada dialog `Alert` yang gagal tampil di web.
- [ ] **Modul 2:** kartu **State & Navigasi** hanya tampil setelah login; counter, reset, push ke detail dengan parameter, back, replace berjalan.
- [ ] **Modul 3:** menu **Teknisi ACare** dapat diakses Tamu maupun setelah login; daftar, pencarian, detail, favorit, retry, dan pull-to-refresh berjalan.
- [ ] **Modul 4:** `/modul4` terlindungi saat belum login; login/daftar/keluar dan CRUD `service_orders` berjalan; hapus memakai `Alert` di native dan `confirm` di web; alur `service_bookings` tidak terpengaruh oleh perubahan `service_orders`.
- [ ] **Modul 5:** semua izin perangkat diuji di HP fisik; pesan error izin tampil; pembatalan picker bukan error; pesanan dengan lokasi/lampiran tersimpan ke `service_bookings`.
- [ ] **Modul 6:** notifikasi lokal (instan/5 detik/harian/batal) berjalan di native; token dan salin token berjalan; push jarak jauh diuji jika kredensial memungkinkan; perutean `screen` dan fallback `/` benar; web menampilkan notice inline di layar Push tanpa crash.

---

## Catatan batasan & hal yang perlu disampaikan jujur

- **SQL `service_bookings.sql` wajib dijalankan ulang** jika sebelumnya sudah pernah dijalankan, agar nilai status `Dibatalkan` diterima constraint database. Menjalankan ulang file aman (sudah disiapkan migrasi).
- **Peran disimpan di `user_metadata`** untuk kebutuhan demo; untuk produksi sebaiknya gunakan `app_metadata` atau tabel peran terpisah.
- **Lampiran Modul 5 tidak diunggah ke storage:** database hanya menyimpan `attachment_name` dan `location`; pratinjau/URI file hanya hidup selama sesi form.
- **Web ≠ native:** `Alert.alert` dari `react-native-web` tidak menampilkan dialog (karena itu konfirmasi logout dan pembatalan admin dibuat inline, dan hapus di Modul 4 memakai `confirm`). Notifikasi hanya didukung di iOS/Android; di web, layar Push menampilkan banner inline dan tombol nonaktif, sedangkan tombol di layar notifikasi lokal tidak menjadwalkan apa pun.
- **Push jarak jauh:** perlu perangkat fisik dan `projectId` EAS (sudah ada di `app.json`). Untuk Android, push jarak jauh via Expo Push Service memerlukan kredensial FCM HTTP v1 dan `google-services.json` untuk development/preview build; di Expo Go SDK 58 dukungannya mengikuti kebijakan Expo. Pengujian push jarak jauh belum dapat diverifikasi tanpa perangkat + kredensial tersebut.
- **Data teknisi dari API publik** `dummyjson.com`; rating, jumlah pekerjaan, dan pengalaman dihitung lokal untuk demo. Perlu internet.
- **Modul 4 dan `service_bookings` adalah dua tabel berbeda:** `service_orders` untuk latihan CRUD cloud pribadi; `service_bookings` untuk alur inti peran tamu/pelanggan/admin/teknisi.
- **Pengujian perangkat:** kamera, lokasi, kontak, dan notifikasi sebaiknya diuji di HP fisik (simulator iOS tidak punya kamera). Untuk kontak di iOS 18 pilih **Allow Full Access**.
