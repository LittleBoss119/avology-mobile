# Avology Mobile — Low-Fidelity Wireframe Specification

Dokumen ini berisi spesifikasi low-fidelity wireframe untuk screen MVP Avology Mobile. Fokus dokumen ini adalah struktur konten, alur input, state layar, dan catatan implementasi React Native. Wireframe ini belum membahas visual final, warna, ilustrasi, atau detail UI polish.

## 1. Prinsip Wireframe MVP

1. **Tree-centered**  
   Screen utama harus kembali ke data pohon, kondisi pohon, jadwal perawatan, realisasi aktivitas, atau riwayat pohon.

2. **Field-friendly**  
   Screen untuk pekerja dibuat singkat, langsung, dan minim input panjang.

3. **Owner-controlled**  
   Pemilik mengontrol data kebun, akses pekerja, data pohon, jadwal, dan monitoring.

4. **Manual but structured**  
   Input tetap manual, tetapi struktur data harus jelas dan mudah ditelusuri.

5. **Monitoring-first**  
   Dashboard dan riwayat harus memakai data aktual, bukan angka dummy.

---

## 2. Konvensi Layout

```txt
┌──────────────────────────────┐
│ Header / Judul Screen        │
├──────────────────────────────┤
│ Konten utama                 │
│                              │
├──────────────────────────────┤
│ Bottom Tab / Tombol utama    │
└──────────────────────────────┘
```

### Komponen umum

- `Header`: judul screen, sapaan, atau tombol kembali.
- `Card`: blok informasi ringkas.
- `List Item`: item data dalam daftar.
- `Primary Button`: aksi utama.
- `Secondary Button`: aksi pendukung.
- `Bottom Tab`: navigasi utama berdasarkan role.
- `State View`: tampilan loading, empty, atau error.

### Bottom Tab Owner

```txt
Dashboard | Pohon | Jadwal | Laporan | Profil
```

### Bottom Tab Worker

```txt
Dashboard | Jadwal | Pohon | Profil
```

---

# 3. Wireframe Screen P0

---

## 3.1 Splash / Session Check Screen

### 1. Nama screen

Splash / Session Check Screen

### 2. Tujuan screen

Mengecek session pengguna, status relasi kebun, role, dan membership status sebelum mengarahkan user ke halaman yang sesuai.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│                              │
│            Avology           │
│     Manajemen Kebun Alpukat  │
│                              │
│        [Loading Spinner]     │
│                              │
│  Memeriksa sesi pengguna...  │
│                              │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Logo atau teks Avology.
- Loading indicator.
- Teks status pemeriksaan session.
- Optional: versi aplikasi kecil di bagian bawah.

### 5. Tombol/aksi

- Tidak ada tombol utama.
- Redirect otomatis berdasarkan status:
  - belum login → Login Screen,
  - belum punya relasi kebun → Choose Farm Action,
  - owner active → Owner Dashboard,
  - worker pending → Join Request Status,
  - worker active → Worker Dashboard,
  - worker rejected → Rejected Status.

### 6. State

- **Loading:** tampilkan spinner dan teks “Memeriksa sesi pengguna...”.
- **Empty:** tidak relevan.
- **Error:** tampilkan pesan “Gagal memeriksa sesi. Coba lagi.” dan tombol “Coba Lagi”.

### 7. Catatan implementasi React Native

- Implementasikan sebagai `app/index.tsx`.
- Gunakan `useEffect` untuk cek Supabase session.
- Setelah session ditemukan, query `farm_members`.
- Gunakan `router.replace()` agar user tidak bisa kembali ke splash dengan tombol back.
- Hindari menampilkan dashboard sebelum role dan membership selesai dicek.

---

## 3.2 Login Screen

### 1. Nama screen

Login Screen

### 2. Tujuan screen

Memungkinkan pengguna masuk ke aplikasi menggunakan email dan password.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Avology                      │
│ Masuk ke akun kamu           │
├──────────────────────────────┤
│ Email                        │
│ [__________________________] │
│                              │
│ Password                     │
│ [__________________________] │
│                              │
│ [ Masuk ]                    │
│                              │
│ Belum punya akun? Daftar     │
│                              │
│ [Error message area]         │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header aplikasi.
- Input email.
- Input password.
- Primary button login.
- Link ke register.
- Error message area.

### 5. Tombol/aksi

- **Masuk:** validasi input dan login.
- **Daftar:** navigasi ke Register Screen.

### 6. State

- **Loading:** tombol berubah menjadi “Memproses...” dan disabled.
- **Empty:** input kosong menampilkan validasi “Email dan password wajib diisi”.
- **Error:** kredensial salah, email tidak valid, atau koneksi gagal.

### 7. Catatan implementasi React Native

- Gunakan `KeyboardAvoidingView` agar form tidak tertutup keyboard.
- Input password memakai `secureTextEntry`.
- Setelah login sukses, arahkan ke session check atau fungsi redirect role.
- Gunakan `router.replace()` setelah login sukses.

---

## 3.3 Register Screen

### 1. Nama screen

Register Screen

### 2. Tujuan screen

Memungkinkan pengguna membuat akun baru tanpa memilih role secara manual.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Buat Akun Avology            │
│ Mulai kelola kebun digital   │
├──────────────────────────────┤
│ Nama                         │
│ [__________________________] │
│                              │
│ Email                        │
│ [__________________________] │
│                              │
│ Password                     │
│ [__________________________] │
│                              │
│ Konfirmasi Password          │
│ [__________________________] │
│                              │
│ [ Daftar ]                   │
│                              │
│ Sudah punya akun? Masuk      │
│                              │
│ [Error message area]         │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Input nama.
- Input email.
- Input password.
- Input konfirmasi password.
- Primary button register.
- Link login.
- Error message area.

### 5. Tombol/aksi

- **Daftar:** membuat akun dan profil.
- **Masuk:** kembali ke Login Screen.

### 6. State

- **Loading:** tombol disabled dan teks “Mendaftarkan...”.
- **Empty:** field wajib kosong.
- **Error:** email sudah digunakan, password tidak cocok, atau format email salah.

### 7. Catatan implementasi React Native

- Jangan tambahkan pilihan role di register.
- Role ditentukan dari relasi `farm_members`.
- Setelah register sukses, arahkan ke Choose Farm Action.
- Simpan data profil dasar di tabel `profiles`.

---

## 3.4 Choose Farm Action Screen

### 1. Nama screen

Choose Farm Action Screen

### 2. Tujuan screen

Memberi pilihan kepada user baru untuk membuat kebun sebagai pemilik atau bergabung ke kebun sebagai pekerja.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Selamat Datang               │
│ Kamu belum terhubung kebun   │
├──────────────────────────────┤
│ Apa yang ingin kamu lakukan? │
│                              │
│ ┌──────────────────────────┐ │
│ │ Buat Kebun Baru          │ │
│ │ Untuk pemilik kebun      │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ Gabung Kebun             │ │
│ │ Untuk pekerja lapangan   │ │
│ └──────────────────────────┘ │
│                              │
│ [Logout]                     │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header penjelasan status.
- Card “Buat Kebun Baru”.
- Card “Gabung Kebun”.
- Tombol logout kecil.

### 5. Tombol/aksi

- **Buat Kebun Baru:** ke Create Farm Screen.
- **Gabung Kebun:** ke Join Farm Screen.
- **Logout:** keluar dari akun.

### 6. State

- **Loading:** saat cek relasi user.
- **Empty:** default state karena memang belum ada relasi.
- **Error:** gagal memuat status relasi.

### 7. Catatan implementasi React Native

- Screen hanya boleh diakses user login yang belum memiliki relasi farm.
- Jika user sudah punya relasi, redirect otomatis.
- Card bisa dibuat sebagai komponen reusable `ActionCard`.

---

## 3.5 Create Farm Screen

### 1. Nama screen

Create Farm Screen

### 2. Tujuan screen

Membuat data kebun pertama dan menetapkan user sebagai owner active.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Buat Kebun                 │
│ Isi data dasar kebun         │
├──────────────────────────────┤
│ Nama Kebun                   │
│ [__________________________] │
│                              │
│ Lokasi                       │
│ [__________________________] │
│                              │
│ Luas Lahan                   │
│ [_________] m²               │
│                              │
│ Komoditas Utama              │
│ [ Alpukat                  ] │
│                              │
│ [ Simpan Kebun ]             │
│ [ Batal ]                    │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header dengan tombol kembali.
- Input nama kebun.
- Input lokasi.
- Input luas lahan.
- Input komoditas utama.
- Primary button simpan.
- Secondary button batal.

### 5. Tombol/aksi

- **Simpan Kebun:** membuat farm, generate join code, membuat FarmMember owner active.
- **Batal:** kembali ke Choose Farm Action.

### 6. State

- **Loading:** saat menyimpan data kebun.
- **Empty:** field wajib kosong.
- **Error:** gagal menyimpan kebun atau join code gagal dibuat.

### 7. Catatan implementasi React Native

- Gunakan `ScrollView` agar form aman di layar kecil.
- Luas lahan gunakan numeric keyboard.
- Setelah sukses, gunakan `router.replace('/(owner)/dashboard')` atau arahkan dulu ke Farm Join Code.
- Join code harus unik, misalnya format `AVOL-XXXX`.

---

## 3.6 Farm Join Code Screen

### 1. Nama screen

Farm Join Code Screen

### 2. Tujuan screen

Menampilkan join code kebun agar pemilik dapat membagikannya kepada pekerja.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Kode Kebun                   │
│ M.S Farm                     │
├──────────────────────────────┤
│ Bagikan kode ini ke pekerja  │
│ agar mereka bisa mengajukan  │
│ akses ke kebun.              │
│                              │
│ ┌──────────────────────────┐ │
│ │        AVOL-2026         │ │
│ └──────────────────────────┘ │
│                              │
│ [ Salin Kode ]               │
│ [ Bagikan ]                  │
│ [ Ke Dashboard ]             │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Nama kebun.
- Card join code.
- Instruksi penggunaan.
- Tombol salin.
- Tombol bagikan.
- Tombol ke dashboard.

### 5. Tombol/aksi

- **Salin Kode:** copy join code ke clipboard.
- **Bagikan:** buka native share sheet.
- **Ke Dashboard:** masuk Owner Dashboard.

### 6. State

- **Loading:** saat mengambil data farm.
- **Empty:** join code belum tersedia.
- **Error:** gagal memuat join code.

### 7. Catatan implementasi React Native

- Gunakan `expo-clipboard` untuk salin kode.
- Gunakan `Share` dari React Native untuk bagikan.
- Screen dapat berdiri sendiri atau menjadi section di Farm Profile.

---

## 3.7 Join Farm Screen

### 1. Nama screen

Join Farm Screen

### 2. Tujuan screen

Memungkinkan calon pekerja mengajukan akses ke kebun menggunakan join code.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Gabung Kebun               │
│ Masukkan kode dari pemilik   │
├──────────────────────────────┤
│ Kode Kebun                   │
│ [ AVOL-____ ]                │
│                              │
│ Contoh: AVOL-2026            │
│                              │
│ [ Ajukan Gabung ]            │
│ [ Batal ]                    │
│                              │
│ [Error message area]         │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Input join code.
- Teks contoh format kode.
- Primary button ajukan.
- Secondary button batal.
- Error message area.

### 5. Tombol/aksi

- **Ajukan Gabung:** validasi join code dan buat request pending.
- **Batal:** kembali ke Choose Farm Action.

### 6. State

- **Loading:** saat validasi kode.
- **Empty:** join code kosong.
- **Error:** kode tidak ditemukan, request duplikat, atau koneksi gagal.

### 7. Catatan implementasi React Native

- Normalisasi input ke uppercase.
- Cegah submit ganda dengan disabled button saat loading.
- Jika sukses, redirect ke Join Request Status.
- Jangan beri akses worker sebelum status berubah active.

---

## 3.8 Join Request Status Screen

### 1. Nama screen

Join Request Status Screen

### 2. Tujuan screen

Menampilkan status pengajuan pekerja yang masih menunggu approval pemilik.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Status Pengajuan             │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ Pengajuan Terkirim       │ │
│ │ Kebun: M.S Farm          │ │
│ │ Status: Menunggu         │ │
│ └──────────────────────────┘ │
│                              │
│ Pemilik kebun perlu          │
│ menyetujui permintaan kamu.  │
│                              │
│ [ Refresh Status ]           │
│ [ Logout ]                   │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Status card.
- Nama kebun.
- Status pending.
- Penjelasan singkat.
- Tombol refresh.
- Tombol logout.

### 5. Tombol/aksi

- **Refresh Status:** cek ulang status membership.
- **Logout:** keluar dari akun.

### 6. State

- **Loading:** saat refresh status.
- **Empty:** tidak ada request ditemukan.
- **Error:** gagal mengambil status.

### 7. Catatan implementasi React Native

- Screen khusus worker pending.
- Jika status berubah active, redirect ke Worker Dashboard.
- Jika status rejected, redirect ke Rejected Status.
- Bisa pakai polling manual via tombol refresh untuk MVP.

---

## 3.9 Rejected Status Screen

### 1. Nama screen

Rejected Status Screen

### 2. Tujuan screen

Menjelaskan bahwa permintaan gabung kebun ditolak dan user tidak dapat mengakses data kebun.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Status Pengajuan             │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ Pengajuan Ditolak        │ │
│ │ Kebun: M.S Farm          │ │
│ │ Status: Ditolak          │ │
│ └──────────────────────────┘ │
│                              │
│ Kamu belum memiliki akses    │
│ ke data kebun ini.           │
│                              │
│ [ Ajukan Kode Lain ]         │
│ [ Logout ]                   │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Status card rejected.
- Nama kebun jika tersedia.
- Pesan akses ditolak.
- Tombol ajukan kode lain.
- Tombol logout.

### 5. Tombol/aksi

- **Ajukan Kode Lain:** kembali ke Join Farm Screen jika diizinkan.
- **Logout:** keluar dari akun.

### 6. State

- **Loading:** saat mengambil status terakhir.
- **Empty:** data request tidak ditemukan.
- **Error:** gagal mengambil data status.

### 7. Catatan implementasi React Native

- Guard harus memastikan worker rejected tidak bisa masuk screen worker active.
- Jika mengizinkan ajukan kode lain, buat aturan apakah request lama diarsipkan atau user boleh membuat request baru.
- Tetap batasi query di backend/RLS.

---

## 3.10 Owner Dashboard Screen

### 1. Nama screen

Owner Dashboard Screen

### 2. Tujuan screen

Memberikan ringkasan kondisi kebun dan akses cepat ke fitur utama pemilik.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Halo, Pemilik                │
│ M.S Farm                     │
├──────────────────────────────┤
│ Stat Cards                   │
│ [Total Pohon] [Sehat]        │
│ [Bermasalah] [Jadwal Hari]   │
│                              │
│ Request Pekerja              │
│ [2 Pending] [Lihat]          │
│                              │
│ Pohon Butuh Perhatian        │
│ ┌──────────────────────────┐ │
│ │ P-001 | Hama | Blok A    │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
│                              │
│ Jadwal Hari Ini              │
│ ┌──────────────────────────┐ │
│ │ Pemupukan | Blok B       │ │
│ │ Status: Belum dikerjakan │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard|Pohon|Jadwal|Lap.|Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header sapaan dan nama kebun.
- Stat card total pohon.
- Stat card pohon sehat.
- Stat card pohon bermasalah.
- Stat card jadwal hari ini.
- Section request pekerja pending.
- Section pohon butuh perhatian.
- Section jadwal hari ini.
- Bottom tab owner.

### 5. Tombol/aksi

- **Lihat request:** ke Worker Approval List.
- **Detail pohon bermasalah:** ke Tree Detail.
- **Lihat jadwal:** ke Care Schedule List.
- **Tambah pohon:** shortcut opsional ke Add Tree.
- **Buat jadwal:** shortcut opsional ke Add Care Schedule.

### 6. State

- **Loading:** skeleton card dan list placeholder.
- **Empty:** belum ada pohon, belum ada jadwal, belum ada request.
- **Error:** gagal memuat dashboard, tampilkan retry.

### 7. Catatan implementasi React Native

- Gunakan `ScrollView`.
- Dashboard harus dihitung dari data aktual.
- Pecah menjadi komponen: `StatCard`, `AttentionTreeCard`, `TodayScheduleCard`.
- Jangan hardcode angka dashboard setelah integrasi data.

---

## 3.11 Worker Dashboard Screen

### 1. Nama screen

Worker Dashboard Screen

### 2. Tujuan screen

Menampilkan pekerjaan harian pekerja dan shortcut input lapangan.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Halo, Pekerja                │
│ M.S Farm                     │
├──────────────────────────────┤
│ Ringkasan Hari Ini           │
│ [Belum] [Selesai]            │
│                              │
│ Shortcut                     │
│ [ Catat Realisasi ]          │
│ [ Lapor Kondisi Pohon ]      │
│                              │
│ Jadwal Hari Ini              │
│ ┌──────────────────────────┐ │
│ │ Penyiraman | Blok A      │ │
│ │ 08:00 | Belum dikerjakan │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard | Jadwal | Pohon | Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header sapaan dan nama kebun.
- Ringkasan tugas belum dikerjakan.
- Ringkasan tugas selesai.
- Shortcut realisasi.
- Shortcut laporan kondisi.
- List jadwal hari ini.
- Bottom tab worker.

### 5. Tombol/aksi

- **Catat Realisasi:** pilih jadwal atau arahkan ke Today Schedule.
- **Lapor Kondisi Pohon:** ke Condition Report Form.
- **Detail jadwal:** ke Worker Schedule Detail.
- **Pohon:** ke Tree Limited List.

### 6. State

- **Loading:** skeleton ringkasan dan jadwal.
- **Empty:** tidak ada jadwal hari ini.
- **Error:** gagal memuat jadwal.

### 7. Catatan implementasi React Native

- Worker flow harus pendek.
- Gunakan list ringkas, jangan tampilkan terlalu banyak data administratif.
- Shortcut laporan kondisi boleh meminta pilih pohon di form.
- Data tugas dihitung dari jadwal relevan untuk farm worker active.

---

## 3.12 Farm Profile Screen

### 1. Nama screen

Farm Profile Screen

### 2. Tujuan screen

Menampilkan informasi dasar kebun dan akses ke join code serta daftar pekerja.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Data Kebun                   │
├──────────────────────────────┤
│ Nama Kebun                   │
│ M.S Farm                     │
│                              │
│ Lokasi                       │
│ Cangkring, Talang            │
│                              │
│ Luas Lahan                   │
│ 6500 m²                      │
│                              │
│ Komoditas Utama              │
│ Alpukat                      │
│                              │
│ Kode Kebun                   │
│ [ AVOL-2026 ] [Salin]        │
│                              │
│ Anggota                      │
│ Owner: 1 | Worker: 2         │
│                              │
│ [ Edit Data Kebun ]          │
│ [ Permintaan Pekerja ]       │
├──────────────────────────────┤
│ Dashboard|Pohon|Jadwal|Lap.|Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Detail data kebun.
- Join code.
- Ringkasan anggota.
- Tombol edit kebun.
- Tombol permintaan pekerja.
- Bottom tab owner.

### 5. Tombol/aksi

- **Salin:** copy join code.
- **Edit Data Kebun:** membuka form edit kebun jika tersedia.
- **Permintaan Pekerja:** ke Worker Approval List.

### 6. State

- **Loading:** memuat data farm.
- **Empty:** data farm tidak ditemukan.
- **Error:** gagal memuat data farm.

### 7. Catatan implementasi React Native

- Untuk MVP, edit farm bisa sederhana atau ditunda bila waktu sempit.
- Join code harus mudah ditemukan.
- Gunakan query berdasarkan `farm_id` dari membership owner.

---

## 3.13 Worker Approval List Screen

### 1. Nama screen

Worker Approval List Screen

### 2. Tujuan screen

Menampilkan daftar pekerja yang mengajukan akses ke kebun.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Permintaan Pekerja         │
├──────────────────────────────┤
│ Pending Request              │
│                              │
│ ┌──────────────────────────┐ │
│ │ Budi                     │ │
│ │ budi@email.com           │ │
│ │ Request: 18 Mei 2026     │ │
│ │ [Lihat Detail]           │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ Sari                     │ │
│ │ sari@email.com           │ │
│ │ [Lihat Detail]           │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- List request pending.
- Worker request card.
- Nama pekerja.
- Email pekerja.
- Tanggal request.
- Tombol detail.

### 5. Tombol/aksi

- **Lihat Detail:** ke Worker Approval Detail.
- **Kembali:** ke dashboard atau farm profile.

### 6. State

- **Loading:** skeleton list.
- **Empty:** tidak ada request pending.
- **Error:** gagal memuat request.

### 7. Catatan implementasi React Native

- Gunakan `FlatList`.
- Query hanya request `pending` pada farm milik owner.
- Setelah approve/reject, list harus refresh.
- Empty state penting agar owner tidak melihat layar kosong.

---

## 3.14 Worker Approval Detail Screen

### 1. Nama screen

Worker Approval Detail Screen

### 2. Tujuan screen

Memberi pemilik kebun pilihan untuk menyetujui atau menolak request pekerja.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Detail Request             │
├──────────────────────────────┤
│ Data Pekerja                 │
│ Nama: Budi                   │
│ Email: budi@email.com        │
│ Tanggal Request: 18 Mei 2026 │
│ Status: Pending              │
│                              │
│ Kebun Tujuan                 │
│ M.S Farm                     │
│                              │
│ [ Approve ]                  │
│ [ Reject ]                   │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Detail pekerja.
- Detail request.
- Status request.
- Tombol approve.
- Tombol reject.

### 5. Tombol/aksi

- **Approve:** ubah status membership menjadi active.
- **Reject:** ubah status membership menjadi rejected.
- **Kembali:** ke Worker Approval List.

### 6. State

- **Loading:** saat memuat detail atau menyimpan keputusan.
- **Empty:** request tidak ditemukan.
- **Error:** gagal update status.

### 7. Catatan implementasi React Native

- Tampilkan confirmation alert sebelum reject jika perlu.
- Setelah update sukses, gunakan `router.replace()` atau kembali ke list dan refresh.
- Pastikan hanya owner farm terkait yang bisa update request.

---

## 3.15 Tree List Screen

### 1. Nama screen

Tree List Screen

### 2. Tujuan screen

Menampilkan semua data pohon dalam kebun milik owner.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Data Pohon                   │
│ [ + Tambah Pohon ]           │
├──────────────────────────────┤
│ [Cari kode/varietas]         │
│ [Filter Status]              │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-001 | Miki             │ │
│ │ Blok A | 2 tahun         │ │
│ │ Status: Sehat            │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-002 | Aligator         │ │
│ │ Blok B | Perlu perhatian │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard|Pohon|Jadwal|Lap.|Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header data pohon.
- Tombol tambah pohon.
- Search input P1 jika tersedia.
- Filter status P1 jika tersedia.
- List tree card.
- Bottom tab owner.

### 5. Tombol/aksi

- **Tambah Pohon:** ke Add/Edit Tree Screen mode tambah.
- **Detail:** ke Tree Detail Screen.
- **Search/filter:** menyaring daftar pohon jika fitur aktif.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada pohon, tampilkan CTA “Tambah Pohon”.
- **Error:** gagal memuat data pohon.

### 7. Catatan implementasi React Native

- Gunakan `FlatList` untuk daftar pohon.
- Data wajib dibatasi berdasarkan `farm_id`.
- Search/filter bisa disiapkan sebagai komponen tetapi P1.
- Item list cukup ringkas agar nyaman di layar kecil.

---

## 3.16 Tree Limited List Screen

### 1. Nama screen

Tree Limited List Screen

### 2. Tujuan screen

Menampilkan data pohon yang boleh dilihat worker active secara terbatas.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Data Pohon                   │
│ Mode Pekerja                 │
├──────────────────────────────┤
│ [Cari kode pohon]            │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-001 | Miki             │ │
│ │ Blok A                   │ │
│ │ Status: Sehat            │ │
│ │ [Detail] [Lapor Kondisi] │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-002 | Aligator         │ │
│ │ Blok B | Hama            │ │
│ │ [Detail] [Lapor Kondisi] │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard | Jadwal | Pohon | Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header data pohon.
- Search sederhana jika tersedia.
- List tree card terbatas.
- Tombol detail.
- Tombol lapor kondisi.
- Bottom tab worker.

### 5. Tombol/aksi

- **Detail:** ke Tree Limited Detail.
- **Lapor Kondisi:** ke Condition Report Form dengan pohon terpilih.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada data pohon.
- **Error:** gagal memuat data pohon.

### 7. Catatan implementasi React Native

- Worker tidak boleh melihat tombol tambah/edit/hapus.
- Komponen card bisa reuse dari owner dengan prop `mode="worker"`.
- Backend/RLS tetap wajib membatasi akses.

---

## 3.17 Add/Edit Tree Screen

### 1. Nama screen

Add/Edit Tree Screen

### 2. Tujuan screen

Menambah atau mengubah data pohon alpukat.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Tambah Pohon               │
├──────────────────────────────┤
│ Kode Pohon                   │
│ [ P-001___________________ ] │
│                              │
│ Varietas                     │
│ [ Miki v ]                   │
│                              │
│ Tanggal Tanam                │
│ [ 2024-01-12 ]               │
│                              │
│ Blok/Lokasi                  │
│ [ Blok A__________________ ] │
│                              │
│ Fase Saat Ini                │
│ [ Vegetatif v ]              │
│                              │
│ Status Kondisi               │
│ [ Sehat v ]                  │
│                              │
│ Catatan                      │
│ [__________________________] │
│ [__________________________] │
│                              │
│ [ Simpan ]                   │
│ [ Batal ]                    │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header mode tambah/edit.
- Input kode pohon.
- Picker varietas.
- Date picker tanggal tanam.
- Input blok/lokasi.
- Picker fase.
- Picker status kondisi.
- Textarea catatan.
- Tombol simpan dan batal.

### 5. Tombol/aksi

- **Simpan:** validasi dan simpan data.
- **Batal:** kembali ke list atau detail.
- **Back:** kembali tanpa menyimpan.

### 6. State

- **Loading:** saat menyimpan.
- **Empty:** field wajib kosong.
- **Error:** kode pohon duplikat, tanggal tidak valid, atau gagal simpan.

### 7. Catatan implementasi React Native

- Gunakan `ScrollView` dan `KeyboardAvoidingView`.
- Kode pohon unik per `farm_id`.
- Hitung umur tanaman dari tanggal tanam, jangan input manual.
- Setelah tambah, buat catatan awal di riwayat jika struktur riwayat memakai event awal.

---

## 3.18 Tree Detail Screen

### 1. Nama screen

Tree Detail Screen

### 2. Tujuan screen

Menjadi pusat informasi satu pohon bagi owner, termasuk akses ke kondisi, riwayat, edit, dan hapus.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Detail Pohon               │
│ P-001                        │
├──────────────────────────────┤
│ Ringkasan                    │
│ Varietas: Miki               │
│ Blok: A                      │
│ Umur: 2 tahun                │
│ Fase: Vegetatif              │
│ Status: Sehat                │
│                              │
│ Catatan Terakhir             │
│ Tidak ada gejala khusus      │
│                              │
│ Aksi                         │
│ [ Laporkan Kondisi ]         │
│ [ Lihat Riwayat ]            │
│ [ Edit Pohon ]               │
│ [ Hapus Pohon ]              │
│                              │
│ Riwayat Terbaru              │
│ - Kondisi sehat, 18 Mei      │
│ - Pemupukan selesai, 17 Mei  │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header dan kode pohon.
- Card ringkasan pohon.
- Card status kondisi.
- Catatan terakhir.
- Aksi utama.
- Preview riwayat terbaru.

### 5. Tombol/aksi

- **Laporkan Kondisi:** ke Condition Report Form.
- **Lihat Riwayat:** ke Tree History.
- **Edit Pohon:** ke Add/Edit Tree mode edit.
- **Hapus Pohon:** tampilkan Delete Confirmation Modal.

### 6. State

- **Loading:** saat memuat detail.
- **Empty:** data pohon tidak ditemukan.
- **Error:** gagal memuat detail pohon.

### 7. Catatan implementasi React Native

- Gunakan route dinamis `trees/[treeId].tsx`.
- Jangan ambil data pohon dari state list saja; fetch detail berdasarkan ID.
- Hapus sebaiknya soft delete jika pohon sudah punya riwayat.
- Preview riwayat maksimal 3 item agar screen tidak terlalu panjang.

---

## 3.19 Tree Limited Detail Screen

### 1. Nama screen

Tree Limited Detail Screen

### 2. Tujuan screen

Menampilkan detail pohon terbatas untuk worker active dan menyediakan aksi lapor kondisi.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Detail Pohon               │
│ P-001                        │
├──────────────────────────────┤
│ Varietas: Miki               │
│ Blok: A                      │
│ Fase: Vegetatif              │
│ Status: Sehat                │
│ Catatan: Tidak ada gejala    │
│                              │
│ [ Laporkan Kondisi ]         │
│ [ Kembali ]                  │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header detail.
- Informasi dasar pohon.
- Status kondisi terbaru.
- Catatan ringkas.
- Tombol lapor kondisi.

### 5. Tombol/aksi

- **Laporkan Kondisi:** ke Condition Report Form.
- **Kembali:** kembali ke Tree Limited List.

### 6. State

- **Loading:** memuat detail pohon.
- **Empty:** pohon tidak ditemukan.
- **Error:** gagal memuat data pohon.

### 7. Catatan implementasi React Native

- Tidak ada tombol edit dan hapus.
- Gunakan komponen detail yang sama dengan owner, tetapi batasi action via props.
- Tetap validasi akses worker active pada data farm yang sama.

---

## 3.20 Delete Tree Confirmation Modal

### 1. Nama screen

Delete Tree Confirmation Modal

### 2. Tujuan screen

Mengonfirmasi penghapusan atau pengarsipan pohon agar owner tidak menghapus data secara tidak sengaja.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Hapus Pohon?                 │
├──────────────────────────────┤
│ Kamu akan menghapus:         │
│ P-001 | Miki | Blok A        │
│                              │
│ Riwayat pohon mungkin tetap  │
│ disimpan sebagai arsip.      │
│                              │
│ [ Batal ]   [ Hapus ]        │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Modal title.
- Ringkasan pohon.
- Peringatan dampak.
- Tombol batal.
- Tombol hapus.

### 5. Tombol/aksi

- **Batal:** tutup modal.
- **Hapus:** hapus atau arsipkan pohon.

### 6. State

- **Loading:** saat proses hapus.
- **Empty:** tidak relevan.
- **Error:** gagal menghapus pohon.

### 7. Catatan implementasi React Native

- Bisa memakai `Alert.alert()` untuk MVP tercepat.
- Lebih baik pakai soft delete field `deleted_at` atau `is_archived`.
- Setelah sukses, redirect ke Tree List.

---

## 3.21 Condition Report Form Screen

### 1. Nama screen

Condition Report Form Screen

### 2. Tujuan screen

Mencatat kondisi terbaru pohon sebagai riwayat dan memperbarui status kondisi pohon.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Laporan Kondisi            │
├──────────────────────────────┤
│ Pilih Pohon                  │
│ [ P-001 - Blok A v ]         │
│                              │
│ Status Kondisi               │
│ [ Sehat v ]                  │
│                              │
│ Gejala / Catatan             │
│ [__________________________] │
│ [__________________________] │
│                              │
│ Tanggal                      │
│ [Otomatis: hari ini]         │
│                              │
│ [ Simpan Laporan ]           │
│ [ Batal ]                    │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Picker pohon.
- Picker status kondisi.
- Textarea gejala/catatan.
- Tanggal otomatis.
- Primary button simpan.

### 5. Tombol/aksi

- **Simpan Laporan:** menyimpan record kondisi.
- **Batal:** kembali ke detail pohon/dashboard.
- **Pilih Pohon:** memilih pohon jika belum dikirim dari detail.

### 6. State

- **Loading:** saat memuat pilihan pohon atau menyimpan laporan.
- **Empty:** belum ada pohon yang bisa dipilih.
- **Error:** gagal simpan, status belum dipilih, catatan wajib untuk status bermasalah jika aturan diterapkan.

### 7. Catatan implementasi React Native

- Status MVP: sehat, perlu perhatian, terserang hama, terindikasi penyakit, rusak, mati.
- Jika status bukan sehat, pohon masuk daftar butuh perhatian.
- Setelah simpan, update status terbaru pohon atau hitung dari condition record terbaru.
- Worker dan owner bisa memakai screen yang sama.

---

## 3.22 Condition Report List Screen

### 1. Nama screen

Condition Report List Screen

### 2. Tujuan screen

Menampilkan daftar laporan kondisi dari semua pohon untuk kebutuhan monitoring owner.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Laporan Kondisi              │
├──────────────────────────────┤
│ [Filter Status] [Tanggal]    │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-002 | Terserang Hama   │ │
│ │ Blok B | 18 Mei 2026     │ │
│ │ Catatan: Daun berlubang  │ │
│ │ Pencatat: Budi           │ │
│ │ [Detail Pohon]           │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-001 | Sehat            │ │
│ │ 17 Mei 2026              │ │
│ │ [Detail Pohon]           │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard|Pohon|Jadwal|Lap.|Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Filter status/tanggal jika tersedia.
- List laporan kondisi.
- Card laporan.
- Bottom tab owner.

### 5. Tombol/aksi

- **Detail Pohon:** ke Tree Detail.
- **Filter:** filter berdasarkan status/tanggal.
- **Back/tab:** navigasi owner.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada laporan kondisi.
- **Error:** gagal memuat laporan.

### 7. Catatan implementasi React Native

- Bisa digabung dengan Attention Tree List jika waktu sangat sempit.
- Query berdasarkan `tree_condition_records` join `trees`.
- Urutkan terbaru ke terlama.

---

## 3.23 Attention Tree List Screen

### 1. Nama screen

Attention Tree List Screen

### 2. Tujuan screen

Menampilkan pohon dengan status terakhir selain sehat agar owner cepat menemukan masalah.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Pohon Butuh Perhatian        │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ P-002 | Terserang Hama   │ │
│ │ Blok B                   │ │
│ │ Catatan: Daun berlubang  │ │
│ │ Update: 18 Mei 2026      │ │
│ │ [Detail] [Buat Jadwal]   │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ P-010 | Perlu Perhatian  │ │
│ │ Blok C                   │ │
│ │ [Detail] [Buat Jadwal]   │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- List pohon bermasalah.
- Card status pohon.
- Catatan/gejala terakhir.
- Tombol detail.
- Tombol buat jadwal.

### 5. Tombol/aksi

- **Detail:** ke Tree Detail.
- **Buat Jadwal:** ke Add/Edit Care Schedule dengan pohon preselected.
- **Kembali:** ke dashboard.

### 6. State

- **Loading:** skeleton list.
- **Empty:** semua pohon sehat atau belum ada laporan bermasalah.
- **Error:** gagal memuat data.

### 7. Catatan implementasi React Native

- Data harus berdasarkan status kondisi terbaru.
- Jangan memasukkan pohon yang dulu bermasalah tapi status terakhirnya sudah sehat.
- Gunakan helper query atau view backend untuk status latest jika perlu.

---

## 3.24 Care Schedule List Screen

### 1. Nama screen

Care Schedule List Screen

### 2. Tujuan screen

Menampilkan jadwal perawatan yang dibuat owner.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Jadwal Perawatan             │
│ [ + Buat Jadwal ]            │
├──────────────────────────────┤
│ [Hari Ini] [Minggu Ini]      │
│                              │
│ ┌──────────────────────────┐ │
│ │ Pemupukan                │ │
│ │ Target: Blok A           │ │
│ │ Tanggal: 18 Mei 2026     │ │
│ │ Status: Belum dikerjakan │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ Penyiraman               │ │
│ │ Target: P-001            │ │
│ │ Status: Selesai          │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard|Pohon|Jadwal|Lap.|Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header jadwal.
- Tombol buat jadwal.
- Filter sederhana.
- List jadwal.
- Schedule card.
- Bottom tab owner.

### 5. Tombol/aksi

- **Buat Jadwal:** ke Add/Edit Care Schedule.
- **Detail:** ke Care Schedule Detail.
- **Filter Hari Ini/Minggu Ini:** ubah query/filter lokal.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada jadwal, tampilkan CTA buat jadwal.
- **Error:** gagal memuat jadwal.

### 7. Catatan implementasi React Native

- Gunakan list biasa, bukan kalender untuk MVP.
- Status default jadwal: belum dikerjakan.
- Urutkan berdasarkan tanggal terdekat.
- Query berdasarkan `farm_id`.

---

## 3.25 Add/Edit Care Schedule Screen

### 1. Nama screen

Add/Edit Care Schedule Screen

### 2. Tujuan screen

Membuat atau mengubah jadwal perawatan sederhana.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Buat Jadwal Perawatan      │
├──────────────────────────────┤
│ Jenis Aktivitas              │
│ [ Pemupukan v ]              │
│                              │
│ Target                       │
│ ( ) Pohon tertentu           │
│ ( ) Blok/Lokasi              │
│ [ Pilih target v ]           │
│                              │
│ Tanggal Jadwal               │
│ [ 18 Mei 2026 ]              │
│                              │
│ Instruksi / Catatan          │
│ [__________________________] │
│ [__________________________] │
│                              │
│ Pekerja                      │
│ [ Umum / Semua pekerja v ]   │
│                              │
│ [ Simpan Jadwal ]            │
│ [ Batal ]                    │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Picker jenis aktivitas.
- Radio target pohon/blok.
- Picker target.
- Date picker tanggal.
- Textarea instruksi.
- Picker pekerja opsional.
- Tombol simpan.

### 5. Tombol/aksi

- **Simpan Jadwal:** validasi dan simpan jadwal.
- **Batal:** kembali ke schedule list.
- **Pilih Target:** membuka pilihan pohon/blok.

### 6. State

- **Loading:** saat memuat pilihan target/pekerja atau menyimpan.
- **Empty:** belum ada pohon untuk target pohon.
- **Error:** tanggal kosong, target kosong, instruksi kosong jika wajib, gagal simpan.

### 7. Catatan implementasi React Native

- Untuk MVP, jadwal manual cukup.
- Recurring schedule kompleks tidak masuk P0.
- Jika dibuat dari Attention Tree, prefill target pohon.
- Status awal otomatis `belum_dikerjakan`.

---

## 3.26 Care Schedule Detail Screen

### 1. Nama screen

Care Schedule Detail Screen

### 2. Tujuan screen

Menampilkan detail jadwal dan status pelaksanaan untuk owner.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Detail Jadwal              │
├──────────────────────────────┤
│ Aktivitas: Pemupukan         │
│ Target: Blok A               │
│ Tanggal: 18 Mei 2026         │
│ Status: Belum dikerjakan     │
│                              │
│ Instruksi                    │
│ Beri pupuk sesuai takaran.   │
│                              │
│ Realisasi                    │
│ Belum ada realisasi          │
│                              │
│ [ Edit Jadwal ]              │
│ [ Lihat Aktivitas Terkait ]  │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Detail aktivitas.
- Target.
- Tanggal.
- Status.
- Instruksi.
- Section realisasi.
- Tombol edit.
- Tombol lihat aktivitas.

### 5. Tombol/aksi

- **Edit Jadwal:** ke Add/Edit Care Schedule mode edit.
- **Lihat Aktivitas Terkait:** ke Care Activity Detail/List.
- **Kembali:** ke Care Schedule List.

### 6. State

- **Loading:** memuat jadwal.
- **Empty:** jadwal tidak ditemukan.
- **Error:** gagal memuat detail.

### 7. Catatan implementasi React Native

- Route `schedules/[scheduleId].tsx`.
- Jika status sudah selesai/tertunda, tampilkan ringkasan realisasi.
- Owner tidak perlu mengisi realisasi dari sini kecuali fitur owner-as-worker diaktifkan.

---

## 3.27 Today Schedule Screen

### 1. Nama screen

Today Schedule Screen

### 2. Tujuan screen

Menampilkan jadwal hari ini untuk worker active.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Jadwal Hari Ini              │
│ 18 Mei 2026                  │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ Pemupukan                │ │
│ │ Target: Blok A           │ │
│ │ Status: Belum dikerjakan │ │
│ │ [Detail] [Realisasi]     │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ Penyiraman               │ │
│ │ Target: P-001            │ │
│ │ Status: Selesai          │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard | Jadwal | Pohon | Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header tanggal.
- List jadwal hari ini.
- Schedule card worker.
- Tombol detail.
- Tombol realisasi.
- Bottom tab worker.

### 5. Tombol/aksi

- **Detail:** ke Worker Schedule Detail.
- **Realisasi:** ke Care Realization Form.
- **Refresh:** optional pull-to-refresh.

### 6. State

- **Loading:** skeleton list jadwal.
- **Empty:** “Tidak ada jadwal hari ini.”
- **Error:** gagal memuat jadwal.

### 7. Catatan implementasi React Native

- Gunakan `FlatList`.
- Filter berdasarkan tanggal hari ini dan farm worker active.
- Jika jadwal sudah selesai, tombol realisasi bisa disabled atau berubah menjadi “Lihat”.
- Tambahkan pull-to-refresh jika mudah.

---

## 3.28 Worker Schedule Detail Screen

### 1. Nama screen

Worker Schedule Detail Screen

### 2. Tujuan screen

Menampilkan instruksi lengkap jadwal sebelum pekerja mencatat realisasi.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Detail Jadwal              │
├──────────────────────────────┤
│ Aktivitas                    │
│ Pemupukan                    │
│                              │
│ Target                       │
│ Blok A                       │
│                              │
│ Tanggal                      │
│ 18 Mei 2026                  │
│                              │
│ Status                       │
│ Belum dikerjakan             │
│                              │
│ Instruksi                    │
│ Beri pupuk sesuai takaran.   │
│                              │
│ [ Catat Realisasi ]          │
│ [ Kembali ]                  │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Aktivitas.
- Target.
- Tanggal.
- Status.
- Instruksi.
- Tombol catat realisasi.

### 5. Tombol/aksi

- **Catat Realisasi:** ke Care Realization Form.
- **Kembali:** kembali ke Today Schedule.

### 6. State

- **Loading:** memuat detail jadwal.
- **Empty:** jadwal tidak ditemukan.
- **Error:** gagal memuat jadwal.

### 7. Catatan implementasi React Native

- Worker hanya melihat jadwal yang relevan untuk farm-nya.
- Gunakan `router.push('/(worker)/schedules/[scheduleId]/realization')`.
- Jika sudah direalisasikan, tombol bisa berubah menjadi “Lihat Realisasi”.

---

## 3.29 Care Realization Form Screen

### 1. Nama screen

Care Realization Form Screen

### 2. Tujuan screen

Mencatat pelaksanaan perawatan lapangan dari jadwal yang dipilih.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Catat Realisasi            │
├──────────────────────────────┤
│ Jadwal                       │
│ Pemupukan - Blok A           │
│ 18 Mei 2026                  │
│                              │
│ Status Realisasi             │
│ ( ) Selesai                  │
│ ( ) Tertunda                 │
│                              │
│ Catatan Aktivitas            │
│ [__________________________] │
│ [__________________________] │
│                              │
│ Pencatat                     │
│ Otomatis: Budi               │
│                              │
│ [ Simpan Realisasi ]         │
│ [ Batal ]                    │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Ringkasan jadwal.
- Radio status realisasi.
- Textarea catatan aktivitas.
- Info pencatat otomatis.
- Tombol simpan.

### 5. Tombol/aksi

- **Simpan Realisasi:** simpan care activity dan update status jadwal.
- **Batal:** kembali ke detail jadwal.
- **Pilih status:** selesai atau tertunda.

### 6. State

- **Loading:** saat menyimpan.
- **Empty:** status belum dipilih atau catatan wajib kosong.
- **Error:** gagal menyimpan realisasi.

### 7. Catatan implementasi React Native

- Setelah simpan, update `care_schedules.status`.
- Simpan `created_by` dan timestamp otomatis.
- Jika jadwal terkait pohon, record harus muncul di Tree History.
- Disable tombol saat loading untuk mencegah submit ganda.

---

## 3.30 Care Activity List Screen

### 1. Nama screen

Care Activity List Screen

### 2. Tujuan screen

Menampilkan laporan realisasi aktivitas perawatan untuk owner.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Laporan Aktivitas            │
├──────────────────────────────┤
│ [Filter Tanggal] [Status]    │
│                              │
│ ┌──────────────────────────┐ │
│ │ Pemupukan | Selesai      │ │
│ │ Target: Blok A           │ │
│ │ Oleh: Budi               │ │
│ │ 18 Mei 2026              │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
│                              │
│ ┌──────────────────────────┐ │
│ │ Penyiraman | Tertunda    │ │
│ │ Target: P-001            │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Dashboard|Pohon|Jadwal|Lap.|Profil │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header laporan aktivitas.
- Filter tanggal/status.
- List activity card.
- Info status realisasi.
- Info pekerja pencatat.
- Bottom tab owner.

### 5. Tombol/aksi

- **Detail:** ke Care Activity Detail.
- **Filter:** filter daftar.
- **Buka pohon terkait:** dari detail activity.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada realisasi aktivitas.
- **Error:** gagal memuat aktivitas.

### 7. Catatan implementasi React Native

- Query `care_activities` join `care_schedules`.
- Urutkan terbaru ke terlama.
- Jika target pohon, tampilkan kode pohon.
- Bisa menjadi bagian dari tab “Laporan”.

---

## 3.31 Care Activity Detail Screen

### 1. Nama screen

Care Activity Detail Screen

### 2. Tujuan screen

Menampilkan detail realisasi perawatan.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Detail Aktivitas           │
├──────────────────────────────┤
│ Aktivitas                    │
│ Pemupukan                    │
│                              │
│ Status Realisasi             │
│ Selesai                      │
│                              │
│ Target                       │
│ Blok A                       │
│                              │
│ Pencatat                     │
│ Budi                         │
│                              │
│ Waktu                        │
│ 18 Mei 2026, 09:30           │
│                              │
│ Catatan                      │
│ Pemupukan sudah dilakukan.   │
│                              │
│ [ Buka Pohon Terkait ]       │
│ [ Buka Riwayat ]             │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Aktivitas.
- Status realisasi.
- Target.
- Pencatat.
- Timestamp.
- Catatan.
- Tombol buka pohon/riwayat jika relevan.

### 5. Tombol/aksi

- **Buka Pohon Terkait:** ke Tree Detail jika target pohon.
- **Buka Riwayat:** ke Tree History jika target pohon.
- **Kembali:** ke Care Activity List.

### 6. State

- **Loading:** memuat detail.
- **Empty:** activity tidak ditemukan.
- **Error:** gagal memuat detail activity.

### 7. Catatan implementasi React Native

- Worker dapat melihat activity yang relevan jika fitur riwayat worker dibuka.
- Owner dapat melihat semua activity dalam farm.
- Jika target hanya blok, tombol pohon terkait tidak ditampilkan.

---

## 3.32 Tree History Screen

### 1. Nama screen

Tree History Screen

### 2. Tujuan screen

Menampilkan timeline kronologis riwayat pohon dari data awal, laporan kondisi, dan realisasi perawatan.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Riwayat Pohon              │
│ P-001 | Miki                 │
├──────────────────────────────┤
│ [Semua] [Kondisi] [Perawatan]│
│                              │
│ Timeline                     │
│                              │
│ ● 18 Mei 2026                │
│   Kondisi: Sehat             │
│   Oleh: Budi                 │
│   Catatan: Tidak ada gejala  │
│                              │
│ ● 17 Mei 2026                │
│   Perawatan: Pemupukan       │
│   Status: Selesai            │
│   Oleh: Budi                 │
│                              │
│ ● 12 Jan 2024                │
│   Data awal pohon dibuat     │
│   Oleh: Pemilik              │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header riwayat dan kode pohon.
- Filter jenis riwayat.
- Timeline list.
- Timeline item.
- Tanggal.
- Jenis catatan.
- Pencatat.
- Ringkasan catatan.

### 5. Tombol/aksi

- **Filter:** semua/kondisi/perawatan.
- **Buka item:** lihat detail activity atau detail condition jika tersedia.
- **Kembali:** ke Tree Detail.

### 6. State

- **Loading:** skeleton timeline.
- **Empty:** tampilkan data awal pohon minimal.
- **Error:** gagal memuat riwayat.

### 7. Catatan implementasi React Native

- Riwayat tidak menimpa data lama.
- Gabungkan data dari `tree_condition_records`, `care_activities`, dan data awal tree.
- Urutkan terbaru ke terlama.
- Untuk P1, tambahkan phase dan harvest record.

---

## 3.33 Profile / Account Screen

### 1. Nama screen

Profile / Account Screen

### 2. Tujuan screen

Menampilkan informasi akun, role aktif, status membership, dan menyediakan logout.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Profil                       │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ Nama: Iqbal              │ │
│ │ Email: iqbal@email.com   │ │
│ └──────────────────────────┘ │
│                              │
│ Relasi Kebun                 │
│ Kebun: M.S Farm              │
│ Role: Owner                  │
│ Status: Active               │
│                              │
│ [ Data Kebun ]               │
│ [ Status Keanggotaan ]       │
│ [ Logout ]                   │
├──────────────────────────────┤
│ Bottom Tab sesuai role       │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header profil.
- Card data akun.
- Card relasi kebun.
- Tombol data kebun jika owner.
- Tombol status keanggotaan jika worker.
- Tombol logout.
- Bottom tab sesuai role.

### 5. Tombol/aksi

- **Data Kebun:** ke Farm Profile untuk owner.
- **Status Keanggotaan:** ke Membership Status untuk worker.
- **Logout:** keluar dari session dan kembali ke login.

### 6. State

- **Loading:** memuat profil.
- **Empty:** profil atau relasi tidak ditemukan.
- **Error:** gagal memuat profil.

### 7. Catatan implementasi React Native

- Jangan biarkan role diedit manual.
- Role diambil dari `farm_members`.
- Logout menggunakan Supabase Auth sign out.
- Setelah logout, gunakan `router.replace('/(auth)/login')`.

---

## 3.34 Membership Status Screen

### 1. Nama screen

Membership Status Screen

### 2. Tujuan screen

Menampilkan status hubungan pekerja dengan kebun.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Status Keanggotaan           │
├──────────────────────────────┤
│ Kebun                        │
│ M.S Farm                     │
│                              │
│ Role                         │
│ Worker                       │
│                              │
│ Status                       │
│ Active                       │
│                              │
│ Tanggal Pengajuan            │
│ 18 Mei 2026                  │
│                              │
│ [ Refresh Status ]           │
│ [ Ke Dashboard ]             │
│ [ Logout ]                   │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header.
- Nama kebun.
- Role.
- Status membership.
- Tanggal request/approval jika tersedia.
- Tombol refresh.
- Tombol dashboard.
- Tombol logout.

### 5. Tombol/aksi

- **Refresh Status:** mengambil ulang status membership.
- **Ke Dashboard:** hanya muncul jika active.
- **Logout:** keluar dari aplikasi.

### 6. State

- **Loading:** memuat status membership.
- **Empty:** membership tidak ditemukan.
- **Error:** gagal memuat status.

### 7. Catatan implementasi React Native

- Bisa digabung dengan Join Request Status untuk worker pending.
- Tetap berguna sebagai halaman profil worker.
- Jika status pending/rejected, aksi dashboard tidak boleh muncul.
- Guard route tetap harus diterapkan.

---

# 4. Screen P1 yang Disiapkan Setelah P0 Stabil

Bagian ini bukan prioritas utama MVP terkunci, tetapi struktur dasarnya dapat disiapkan agar pengembangan berikutnya tidak berantakan.

---

## 4.1 Care SOP List Screen

### 1. Nama screen

Care SOP List Screen

### 2. Tujuan screen

Menampilkan daftar SOP perawatan sebagai template pembuatan jadwal.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ SOP Perawatan                │
│ [ + Tambah SOP ]             │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ Pemupukan Rutin          │ │
│ │ Jenis: Pemupukan         │ │
│ │ Frekuensi: Bulanan       │ │
│ │ [Edit] [Hapus]           │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header SOP.
- Tombol tambah SOP.
- List SOP card.

### 5. Tombol/aksi

- Tambah SOP.
- Edit SOP.
- Hapus SOP.
- Pilih SOP untuk jadwal jika dibuka dari form jadwal.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada SOP.
- **Error:** gagal memuat SOP.

### 7. Catatan implementasi React Native

- Masuk P1.
- Jadwal manual P0 tetap bisa berjalan tanpa SOP.
- Gunakan tabel `care_sops`.

---

## 4.2 Add/Edit Care SOP Screen

### 1. Nama screen

Add/Edit Care SOP Screen

### 2. Tujuan screen

Membuat atau mengubah SOP perawatan.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Tambah SOP                 │
├──────────────────────────────┤
│ Nama SOP                     │
│ [__________________________] │
│ Jenis Aktivitas              │
│ [ Pemupukan v ]              │
│ Target                       │
│ [ Pohon / Blok v ]           │
│ Frekuensi Rekomendasi        │
│ [ Bulanan v ]                │
│ Instruksi                    │
│ [__________________________] │
│ Catatan                      │
│ [__________________________] │
│ [ Simpan SOP ]               │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Input nama SOP.
- Picker jenis aktivitas.
- Picker target.
- Picker frekuensi.
- Textarea instruksi.
- Textarea catatan.

### 5. Tombol/aksi

- Simpan SOP.
- Batal.

### 6. State

- **Loading:** saat simpan.
- **Empty:** field wajib kosong.
- **Error:** gagal simpan SOP.

### 7. Catatan implementasi React Native

- Jangan membuat form terlalu panjang.
- SOP cukup sebagai template, bukan modul pengetahuan budidaya lengkap.

---

## 4.3 Growth Phase Form Screen

### 1. Nama screen

Growth Phase Form Screen

### 2. Tujuan screen

Mencatat fase pertumbuhan pohon.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Catat Fase Pohon           │
├──────────────────────────────┤
│ Pohon                        │
│ [ P-001 v ]                  │
│ Fase Baru                    │
│ [ Berbunga v ]               │
│ Tanggal Perubahan            │
│ [ 18 Mei 2026 ]              │
│ Catatan                      │
│ [__________________________] │
│ [ Simpan Fase ]              │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Picker pohon.
- Picker fase baru.
- Date picker tanggal.
- Catatan.

### 5. Tombol/aksi

- Simpan fase.
- Batal.

### 6. State

- **Loading:** saat simpan.
- **Empty:** pohon/fase kosong.
- **Error:** gagal menyimpan fase.

### 7. Catatan implementasi React Native

- Masuk P1.
- Fase berbunga dapat memicu estimasi panen +6 bulan.
- Record masuk Tree History.

---

## 4.4 Harvest List Screen

### 1. Nama screen

Harvest List Screen

### 2. Tujuan screen

Menampilkan estimasi atau catatan panen sederhana.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Panen                        │
│ [ + Catat Panen ]            │
├──────────────────────────────┤
│ ┌──────────────────────────┐ │
│ │ P-001 | Estimasi         │ │
│ │ Tanggal: 18 Nov 2026     │ │
│ │ Status: Menunggu         │ │
│ │ [Detail]                 │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Header panen.
- Tombol catat panen.
- List harvest card.

### 5. Tombol/aksi

- Tambah catatan panen.
- Detail panen.
- Buka pohon terkait.

### 6. State

- **Loading:** skeleton list.
- **Empty:** belum ada data panen.
- **Error:** gagal memuat panen.

### 7. Catatan implementasi React Native

- Masuk P1.
- Tidak perlu modul penjualan atau keuangan.
- Catatan panen masuk Tree History.

---

## 4.5 Harvest Form Screen

### 1. Nama screen

Harvest Form Screen

### 2. Tujuan screen

Mencatat realisasi panen sederhana.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ ← Catat Panen                │
├──────────────────────────────┤
│ Pohon                        │
│ [ P-001 v ]                  │
│ Tanggal Panen                │
│ [ 18 Nov 2026 ]              │
│ Jumlah Buah / Hasil          │
│ [__________________________] │
│ Kualitas                     │
│ [ Baik v ]                   │
│ Catatan                      │
│ [__________________________] │
│ [ Simpan Panen ]             │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Picker pohon.
- Date picker tanggal panen.
- Input jumlah/hasil.
- Picker kualitas.
- Textarea catatan.

### 5. Tombol/aksi

- Simpan panen.
- Batal.

### 6. State

- **Loading:** saat simpan.
- **Empty:** field wajib kosong.
- **Error:** gagal menyimpan catatan panen.

### 7. Catatan implementasi React Native

- Masuk P1.
- Jangan menghitung laba rugi.
- Simpan ke `harvest_records`.

---

## 4.6 Tree Search & Filter Component

### 1. Nama screen

Tree Search & Filter Component

### 2. Tujuan screen

Memudahkan pencarian pohon berdasarkan kode, varietas, lokasi, atau status.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ [Cari kode / varietas]       │
│ [Status v] [Lokasi v]        │
│ [Reset Filter]               │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Search input.
- Status filter.
- Lokasi filter.
- Reset button.

### 5. Tombol/aksi

- Cari.
- Pilih filter.
- Reset filter.

### 6. State

- **Loading:** saat search remote jika dipakai.
- **Empty:** hasil pencarian kosong.
- **Error:** query gagal.

### 7. Catatan implementasi React Native

- Lebih cocok sebagai komponen di Tree List.
- Masuk P1.
- Untuk data kecil, filter lokal cukup.

---

## 4.7 Dashboard Advanced Metrics Section

### 1. Nama screen

Dashboard Advanced Metrics Section

### 2. Tujuan screen

Menampilkan metrik dashboard lanjutan setelah data utama stabil.

### 3. Layout teks/ASCII

```txt
┌──────────────────────────────┐
│ Kesehatan Kebun              │
│ Sehat: 80%                   │
│ Bermasalah: 20%              │
│                              │
│ Progress Jadwal Hari Ini     │
│ [████████░░] 80%             │
│                              │
│ Estimasi Panen Terdekat      │
│ P-001 | 18 Nov 2026          │
└──────────────────────────────┘
```

### 4. Komponen UI utama

- Persentase pohon sehat.
- Persentase pohon bermasalah.
- Progress jadwal.
- Estimasi panen terdekat.

### 5. Tombol/aksi

- Buka pohon bermasalah.
- Buka jadwal.
- Buka panen.

### 6. State

- **Loading:** skeleton metrics.
- **Empty:** data belum cukup.
- **Error:** gagal menghitung metrik.

### 7. Catatan implementasi React Native

- Masuk P1.
- Jika total pohon 0, tampilkan 0%, bukan NaN.
- Jangan gunakan angka hardcoded.

---

# 5. Catatan Implementasi Global React Native

## 5.1 Struktur route yang disarankan

```txt
app/
  index.tsx
  (auth)/
    login.tsx
    register.tsx
  (onboarding)/
    choose-farm-action.tsx
    create-farm.tsx
    join-farm.tsx
    join-request-status.tsx
    rejected-status.tsx
  (owner)/
    _layout.tsx
    dashboard.tsx
    farm-profile.tsx
    join-code.tsx
    worker-requests/
      index.tsx
      [requestId].tsx
    trees/
      index.tsx
      new.tsx
      [treeId].tsx
      [treeId]/edit.tsx
      [treeId]/history.tsx
      [treeId]/condition-report.tsx
    attention-trees.tsx
    schedules/
      index.tsx
      new.tsx
      [scheduleId].tsx
      [scheduleId]/edit.tsx
    activities/
      index.tsx
      [activityId].tsx
    profile.tsx
  (worker)/
    _layout.tsx
    dashboard.tsx
    schedules/
      today.tsx
      [scheduleId].tsx
      [scheduleId]/realization.tsx
    trees/
      index.tsx
      [treeId].tsx
      [treeId]/condition-report.tsx
    membership-status.tsx
    profile.tsx
```

## 5.2 Komponen reusable yang disarankan

```txt
src/components/
  AppHeader.tsx
  StatCard.tsx
  EmptyState.tsx
  ErrorState.tsx
  LoadingState.tsx
  PrimaryButton.tsx
  SecondaryButton.tsx
  FormInput.tsx
  FormSelect.tsx
  DateField.tsx
  TreeCard.tsx
  ScheduleCard.tsx
  ActivityCard.tsx
  TimelineItem.tsx
```

## 5.3 Pola state minimum setiap screen

Setiap screen utama minimal memiliki pola:

```tsx
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [data, setData] = useState<DataType | null>(null);
```

Untuk list:

```tsx
const [items, setItems] = useState<ItemType[]>([]);
const isEmpty = !loading && items.length === 0;
```

## 5.4 Aturan validasi form minimum

| Form | Validasi wajib |
|---|---|
| Login | Email dan password wajib |
| Register | Nama, email, password, konfirmasi password wajib; password cocok |
| Create Farm | Nama kebun, lokasi, luas lahan, komoditas wajib |
| Join Farm | Join code wajib dan valid |
| Add/Edit Tree | Kode pohon unik, varietas, tanggal tanam, lokasi, status wajib |
| Condition Report | Pohon dan status wajib; catatan disarankan untuk status bermasalah |
| Care Schedule | Tanggal, target, jenis aktivitas/instruksi wajib |
| Care Realization | Status realisasi wajib; catatan disarankan |

## 5.5 Aturan akses minimum

| Role/status | Screen yang boleh diakses |
|---|---|
| Belum login | Login, Register |
| Login tanpa relasi | Choose Farm Action, Create Farm, Join Farm |
| Owner active | Semua screen owner |
| Worker pending | Join Request Status, Profile terbatas |
| Worker active | Semua screen worker active |
| Worker rejected | Rejected Status, Join Farm jika diizinkan |

---

# 6. Ringkasan Screen Wajib Demo MVP

| Kelompok | Screen wajib |
|---|---|
| Auth dan relasi kebun | Splash, Login, Register, Choose Farm Action, Create Farm, Farm Join Code, Join Farm, Join Request Status, Rejected Status |
| Owner | Owner Dashboard, Farm Profile, Worker Approval List, Worker Approval Detail, Tree List, Add/Edit Tree, Tree Detail, Delete Tree Modal, Condition Report Form, Condition Report List, Attention Tree List, Care Schedule List, Add/Edit Care Schedule, Care Schedule Detail, Care Activity List, Care Activity Detail, Tree History, Profile |
| Worker | Worker Dashboard, Today Schedule, Worker Schedule Detail, Care Realization Form, Tree Limited List, Tree Limited Detail, Condition Report Form, Membership Status, Profile |

---

# 7. Keputusan Final

Low-fidelity wireframe MVP Avology dikunci pada alur utama berikut:

1. user login atau register,
2. user membuat kebun atau mengajukan gabung kebun,
3. owner melihat join code dan menyetujui pekerja,
4. owner mengelola data pohon,
5. owner membuat jadwal perawatan,
6. worker melihat jadwal dan mencatat realisasi,
7. owner atau worker melaporkan kondisi pohon,
8. sistem membentuk riwayat pohon,
9. dashboard owner dan worker menampilkan data aktual.

Fitur P1 seperti SOP, fase pertumbuhan, panen, search/filter, dan metrik lanjutan boleh disiapkan strukturnya, tetapi tidak boleh mengganggu penyelesaian P0.
