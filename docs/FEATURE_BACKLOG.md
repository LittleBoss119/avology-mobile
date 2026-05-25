# FEATURE_BACKLOG.md

# Avology Mobile — Backlog Pengembangan MVP

Dokumen ini mengubah PRD Avology Mobile menjadi backlog pengembangan MVP yang realistis untuk stack **React Native + Expo + TypeScript + Expo Router + Supabase**. Fokus backlog ini sengaja dikunci ke alur inti dulu, karena membangun semua fitur sekaligus adalah cara manusia paling elegan untuk membuat aplikasi setengah jadi dan hidup penuh penyesalan.

---

## 1. Prinsip Scope MVP

Backlog ini mengikuti prinsip berikut:

1. **Tree-centered**  
   Data pohon alpukat menjadi pusat sistem. Jadwal, kondisi, realisasi perawatan, dan riwayat harus dapat dikaitkan ke pohon atau minimal ke blok/lokasi.

2. **Field-friendly**  
   Alur pekerja lapangan harus pendek, jelas, dan minim form panjang.

3. **Owner-controlled**  
   Pemilik kebun mengontrol data kebun, akses pekerja, jadwal, dan monitoring.

4. **Manual but structured**  
   Data dimasukkan manual, tetapi disimpan terstruktur di Supabase.

5. **Monitoring-first**  
   Dashboard dan riwayat harus berdasarkan data aktual, bukan angka pajangan yang cuma terlihat pintar sampai diuji.

---

## 2. Definisi Prioritas

| Prioritas | Definisi | Status |
|---|---|---|
| **P0** | Fitur wajib agar MVP bisa digunakan dari awal sampai akhir | Harus dikerjakan |
| **P1** | Fitur pendukung yang memperkuat nilai produk setelah P0 stabil | Dikerjakan setelah P0 |
| **P2** | Fitur tambahan/nice-to-have untuk kenyamanan, visualisasi, atau dokumentasi | Ditunda jika waktu mepet |

---

## 3. Definisi Kompleksitas

| Kompleksitas | Definisi |
|---|---|
| **Kecil** | 1 screen sederhana, validasi ringan, relasi data minim |
| **Sedang** | Beberapa screen, integrasi Supabase, validasi, dan state management sedang |
| **Besar** | Melibatkan banyak tabel, role access, RLS, agregasi dashboard, atau flow lintas role |

---

## 4. Urutan Pengerjaan Terbaik

| Urutan | Fokus | Story ID |
|---:|---|---|
| 0 | Setup proyek dan struktur dasar | US-00, US-01 |
| 1 | Autentikasi, session, role, relasi kebun | US-02 sampai US-07 |
| 2 | Data pohon dan detail pohon | US-08 sampai US-10 |
| 3 | Laporan kondisi pohon | US-11 sampai US-12 |
| 4 | Jadwal perawatan dan realisasi lapangan | US-13 sampai US-15 |
| 5 | Riwayat pohon dan dashboard | US-16 sampai US-18 |
| 6 | Testing, stabilisasi, dan demo MVP | US-19 sampai US-20 |
| 7 | P1 setelah P0 stabil | US-21 sampai US-26 |
| 8 | P2/nice-to-have | US-27 sampai US-31 |

---

# 5. Backlog Detail

---

## Epic E0 — Project Foundation & Supabase Setup

### US-00 — Setup proyek React Native + Expo

**User story**  
Sebagai developer, saya ingin menyiapkan struktur awal aplikasi agar pengembangan fitur Avology dapat berjalan rapi dan mudah dikembangkan.

**Acceptance criteria**

- Project dibuat menggunakan React Native, Expo, TypeScript, dan Expo Router.
- Struktur folder minimal tersedia untuk `app`, `src/features`, `src/components`, `src/lib`, `src/types`, dan `src/utils`.
- Routing dasar berjalan untuk auth, onboarding, owner, worker, dan profile.
- Environment variable untuk Supabase URL dan anon key tersedia.
- Aplikasi dapat dijalankan melalui Expo Go.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 0

---

### US-01 — Setup Supabase schema, seed, dan RLS awal

**User story**  
Sebagai developer, saya ingin menyiapkan skema database Supabase agar data user, kebun, member, pohon, jadwal, aktivitas, kondisi, dan riwayat dapat disimpan secara terstruktur.

**Acceptance criteria**

- Tabel P0 tersedia: `profiles`, `farms`, `farm_members`, `trees`, `tree_condition_records`, `care_schedules`, dan `care_activities`.
- Relasi antar tabel menggunakan foreign key yang jelas.
- Status role minimal mendukung `owner` dan `worker`.
- Status membership minimal mendukung `pending`, `active`, dan `rejected`.
- Row Level Security aktif minimal untuk tabel yang menyimpan data kebun.
- Data user tidak bisa mengakses data kebun lain.
- Seed data dummy tersedia untuk kebutuhan demo internal.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 1

---

## Epic E1 — Authentication, Session, Role, dan Relasi Kebun

### US-02 — Register akun

**User story**  
Sebagai pengguna baru, saya ingin membuat akun agar dapat menggunakan aplikasi Avology.

**Acceptance criteria**

- User dapat register menggunakan email dan password.
- Sistem menolak email yang sudah digunakan.
- Sistem menampilkan pesan error jika data tidak valid.
- Setelah register berhasil, data profil user tersimpan di tabel `profiles`.
- Setelah register/login, user diarahkan ke pemeriksaan relasi kebun.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 2

---

### US-03 — Login, logout, dan session persistence

**User story**  
Sebagai pengguna terdaftar, saya ingin login dan logout agar dapat masuk ke aplikasi sesuai akun saya.

**Acceptance criteria**

- User dapat login dengan email dan password valid.
- Sistem menolak login dengan kredensial salah.
- Session tersimpan menggunakan Supabase Auth session.
- User tetap login ketika aplikasi ditutup dan dibuka ulang selama session masih valid.
- User dapat logout dan diarahkan kembali ke halaman login.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 3

---

### US-04 — Redirect berdasarkan status relasi kebun

**User story**  
Sebagai pengguna, saya ingin diarahkan ke halaman yang sesuai dengan status relasi kebun saya agar tidak masuk ke area yang salah.

**Acceptance criteria**

- User tanpa relasi kebun diarahkan ke halaman pilih aksi kebun.
- Owner active diarahkan ke dashboard owner.
- Worker pending diarahkan ke halaman status pengajuan.
- Worker active diarahkan ke dashboard worker.
- Worker rejected diarahkan ke halaman status ditolak.
- Redirect berjalan setelah login, refresh aplikasi, dan perubahan status membership.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 4

---

### US-05 — Buat kebun dan generate join code

**User story**  
Sebagai pemilik kebun, saya ingin membuat data kebun dan mendapatkan join code agar pekerja dapat bergabung ke kebun saya.

**Acceptance criteria**

- User tanpa relasi kebun dapat memilih aksi “Buat Kebun”.
- Form kebun memuat nama kebun, lokasi, luas lahan, dan komoditas utama.
- Sistem membuat data kebun di tabel `farms`.
- Sistem menghasilkan join code unik.
- User pembuat kebun otomatis menjadi `owner` dengan status `active` di tabel `farm_members`.
- Owner dapat melihat join code pada halaman data kebun atau dashboard.
- Join code dapat disalin.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 5

---

### US-06 — Worker mengajukan gabung kebun menggunakan join code

**User story**  
Sebagai pekerja kebun, saya ingin memasukkan join code agar dapat mengajukan akses ke kebun pemilik.

**Acceptance criteria**

- User tanpa relasi kebun dapat memilih aksi “Gabung Kebun”.
- User dapat memasukkan join code.
- Sistem menolak join code yang tidak ditemukan.
- Jika join code valid, sistem membuat data `farm_members` dengan role `worker` dan status `pending`.
- User tidak dapat mengajukan kode yang sama dua kali.
- Worker pending hanya melihat halaman status pengajuan.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 6

---

### US-07 — Owner approve/reject worker

**User story**  
Sebagai owner, saya ingin menyetujui atau menolak request pekerja agar akses kebun tetap berada dalam kontrol saya.

**Acceptance criteria**

- Owner dapat melihat daftar worker dengan status `pending` pada kebunnya.
- Owner dapat membuka detail request worker.
- Owner dapat approve request worker.
- Owner dapat reject request worker.
- Jika approved, status worker berubah menjadi `active`.
- Jika rejected, status worker berubah menjadi `rejected`.
- Worker active dapat masuk dashboard worker.
- Worker rejected tidak dapat mengakses data kebun.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 7

---

### US-08 — Role-based navigation guard

**User story**  
Sebagai sistem, saya ingin membatasi halaman berdasarkan role dan status membership agar owner dan worker tidak saling mengakses fitur yang bukan haknya.

**Acceptance criteria**

- Halaman owner tidak bisa diakses worker.
- Halaman worker active tidak bisa diakses worker pending.
- User rejected tidak bisa mengakses data kebun.
- User tanpa relasi tidak bisa membuka dashboard owner/worker.
- Route guard bekerja pada initial load, refresh, dan navigasi manual.
- RLS Supabase tetap membatasi data walaupun request dilakukan langsung ke database.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 8

---

## Epic E2 — Tree Management

### US-09 — Owner melihat daftar pohon

**User story**  
Sebagai owner, saya ingin melihat daftar pohon alpukat agar dapat memantau data pohon dalam kebun saya.

**Acceptance criteria**

- Owner dapat membuka halaman daftar pohon.
- Daftar pohon hanya menampilkan pohon dari kebun milik owner.
- Setiap item menampilkan minimal kode pohon, varietas, lokasi/blok, fase saat ini, dan status kondisi saat ini.
- Empty state tampil jika belum ada data pohon.
- Loading state tampil saat data sedang dimuat.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 9

---

### US-10 — Owner CRUD data pohon

**User story**  
Sebagai owner, saya ingin menambah, mengubah, dan menghapus data pohon agar data kebun dapat dikelola secara digital.

**Acceptance criteria**

- Owner dapat menambah data pohon.
- Data pohon minimal mencakup kode pohon, varietas, tanggal tanam, blok/lokasi, fase saat ini, status kondisi saat ini, dan catatan.
- Sistem menghitung umur tanaman dari tanggal tanam.
- Kode pohon wajib diisi dan unik dalam satu kebun.
- Owner dapat mengedit data pohon.
- Owner dapat menghapus pohon dengan konfirmasi.
- Setelah tambah/edit/hapus, daftar pohon diperbarui.
- Validasi form menampilkan pesan error yang jelas.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 10

---

### US-11 — Detail pohon dan akses worker terbatas

**User story**  
Sebagai owner atau worker active, saya ingin membuka detail pohon agar dapat melihat informasi penting pohon sesuai hak akses saya.

**Acceptance criteria**

- Owner dapat membuka detail pohon lengkap.
- Worker active dapat melihat detail pohon terbatas.
- Worker tidak dapat mengedit atau menghapus data pohon.
- Detail pohon menampilkan informasi dasar pohon.
- Detail pohon menampilkan status kondisi terbaru.
- Detail pohon memiliki akses menuju riwayat pohon.
- Detail pohon memiliki shortcut untuk lapor kondisi.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 11

---

## Epic E3 — Tree Condition Monitoring

### US-12 — Laporan kondisi pohon

**User story**  
Sebagai owner atau worker active, saya ingin melaporkan kondisi pohon agar kondisi kesehatan pohon dapat tercatat dan dipantau.

**Acceptance criteria**

- User dengan akses dapat memilih pohon.
- User dapat memilih status kondisi: `sehat`, `perlu_perhatian`, `terserang_hama`, `terindikasi_penyakit`, `rusak`, atau `mati`.
- User dapat mengisi gejala atau catatan.
- Sistem menyimpan laporan ke tabel `tree_condition_records`.
- Sistem menyimpan user pencatat dan timestamp.
- Status kondisi terbaru tampil pada data pohon.
- Laporan kondisi masuk ke riwayat pohon.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 12

---

### US-13 — Daftar pohon butuh perhatian

**User story**  
Sebagai owner, saya ingin melihat pohon yang membutuhkan perhatian agar dapat cepat mengetahui masalah di kebun.

**Acceptance criteria**

- Pohon dengan status selain `sehat` masuk kategori butuh perhatian.
- Owner dapat melihat daftar pohon butuh perhatian dari dashboard atau halaman khusus.
- Item daftar menampilkan kode pohon, status terakhir, dan catatan/gejala terbaru.
- Jika tidak ada pohon bermasalah, sistem menampilkan empty state.
- Data diambil dari status kondisi terbaru, bukan data dummy.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 13

---

## Epic E4 — Care Schedule & Field Activity

### US-14 — Owner membuat jadwal perawatan sederhana

**User story**  
Sebagai owner, saya ingin membuat jadwal perawatan agar aktivitas lapangan memiliki rencana kerja yang jelas.

**Acceptance criteria**

- Owner dapat membuat jadwal perawatan.
- Jadwal memiliki tanggal pelaksanaan.
- Jadwal memiliki instruksi/catatan aktivitas.
- Jadwal dapat ditargetkan ke pohon tertentu atau blok/lokasi.
- Status awal jadwal adalah `belum_dikerjakan`.
- Jadwal tersimpan di tabel `care_schedules`.
- Jadwal muncul pada daftar jadwal owner.
- Jadwal yang relevan muncul pada worker active.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 14

---

### US-15 — Worker melihat jadwal perawatan

**User story**  
Sebagai worker active, saya ingin melihat jadwal perawatan agar tahu pekerjaan yang harus dilakukan di lapangan.

**Acceptance criteria**

- Worker active dapat melihat jadwal hari ini.
- Worker active dapat melihat daftar jadwal relevan.
- Worker pending tidak dapat melihat jadwal.
- Worker rejected tidak dapat melihat jadwal.
- Worker dapat membuka detail jadwal.
- Detail jadwal menampilkan tanggal, target, instruksi, dan status.
- Empty state tampil jika tidak ada jadwal.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 15

---

### US-16 — Worker mencatat realisasi perawatan

**User story**  
Sebagai worker active, saya ingin mencatat realisasi perawatan agar owner mengetahui aktivitas lapangan yang sudah dilakukan.

**Acceptance criteria**

- Worker dapat memilih jadwal dari daftar jadwal.
- Worker dapat mengisi status realisasi: `selesai` atau `tertunda`.
- Worker dapat menambahkan catatan aktivitas.
- Sistem menyimpan realisasi di tabel `care_activities`.
- Sistem menyimpan timestamp dan user pencatat.
- Status jadwal berubah sesuai realisasi.
- Jika jadwal terkait pohon, realisasi masuk ke riwayat pohon.
- Owner dapat melihat realisasi yang dicatat worker.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 16

---

## Epic E5 — Tree History & Dashboard Monitoring

### US-17 — Riwayat pohon dasar

**User story**  
Sebagai owner, saya ingin melihat riwayat pohon dalam timeline agar perkembangan pohon dapat ditelusuri dari waktu ke waktu.

**Acceptance criteria**

- Detail pohon memiliki akses ke halaman riwayat.
- Riwayat tampil dalam urutan kronologis terbaru ke terlama.
- Riwayat minimal menggabungkan data awal pohon, laporan kondisi, dan realisasi perawatan.
- Setiap item riwayat menampilkan jenis catatan, tanggal, pencatat, dan catatan ringkas.
- Riwayat hanya menampilkan data dari pohon yang dipilih.
- Empty state tampil jika belum ada riwayat selain data awal.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 17

---

### US-18 — Owner dashboard sederhana

**User story**  
Sebagai owner, saya ingin melihat ringkasan kondisi kebun agar dapat memantau kebun tanpa membuka semua halaman satu per satu.

**Acceptance criteria**

- Dashboard owner menampilkan total pohon.
- Dashboard owner menampilkan jumlah pohon sehat.
- Dashboard owner menampilkan jumlah pohon bermasalah.
- Dashboard owner menampilkan jadwal perawatan hari ini.
- Dashboard owner menampilkan jumlah request worker pending.
- Dashboard owner menampilkan daftar ringkas pohon butuh perhatian.
- Semua angka dihitung dari data Supabase aktual.
- Dashboard memiliki empty state saat data belum tersedia.
- Dashboard tidak menggunakan angka hardcoded.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 18

---

### US-19 — Worker dashboard sederhana

**User story**  
Sebagai worker active, saya ingin melihat dashboard kerja harian agar bisa langsung menjalankan aktivitas lapangan.

**Acceptance criteria**

- Dashboard worker menampilkan jadwal hari ini.
- Dashboard worker menampilkan jumlah tugas belum dikerjakan.
- Dashboard worker menampilkan jumlah tugas selesai.
- Dashboard worker memiliki shortcut ke form realisasi perawatan.
- Dashboard worker memiliki shortcut ke form laporan kondisi pohon.
- Worker pending hanya melihat status pengajuan.
- Worker rejected tidak dapat mengakses dashboard worker active.
- Data dashboard dihitung dari data aktual.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 19

---

## Epic E6 — MVP Stabilization & Demo Readiness

### US-20 — Demo flow owner-worker selesai end-to-end

**User story**  
Sebagai penguji atau dosen pembimbing, saya ingin melihat alur demo owner-worker berjalan dari register sampai monitoring agar MVP dapat dinilai sebagai sistem yang utuh.

**Acceptance criteria**

- Owner dapat register, login, membuat kebun, dan mendapatkan join code.
- Worker dapat register, login, dan mengajukan gabung kebun.
- Owner dapat approve worker.
- Owner dapat menambah data pohon.
- Owner dapat membuat jadwal perawatan.
- Worker dapat melihat jadwal dan mencatat realisasi.
- Worker dapat melaporkan kondisi pohon.
- Owner dapat melihat riwayat pohon dan dashboard yang berubah sesuai data.
- Tidak ada navigasi utama yang broken.

**Prioritas:** P0  
**Kompleksitas:** Sedang  
**Urutan:** 20

---

### US-21 — Testing, bug fixing, validasi form, dan polish UI minimum

**User story**  
Sebagai developer, saya ingin menstabilkan aplikasi agar MVP nyaman diuji dan tidak gagal karena bug dasar.

**Acceptance criteria**

- Semua form P0 memiliki validasi dasar.
- Semua screen utama memiliki loading state.
- Semua screen utama memiliki empty state.
- Error Supabase ditampilkan dengan pesan yang mudah dipahami.
- Tidak ada screen yang tertutup status bar/header.
- Tidak ada tombol utama yang tidak berfungsi.
- Role leakage diuji pada owner, worker pending, worker active, dan worker rejected.
- Aplikasi dapat dijalankan di Android melalui Expo Go atau build APK.

**Prioritas:** P0  
**Kompleksitas:** Besar  
**Urutan:** 21

---

# 6. Backlog P1 — Setelah P0 Stabil

## Epic E7 — SOP, Fase Pertumbuhan, Panen, Search, dan Dashboard Lanjutan

### US-22 — CRUD SOP perawatan

**User story**  
Sebagai owner, saya ingin membuat SOP perawatan agar jadwal dapat dibuat berdasarkan template instruksi yang lebih standar.

**Acceptance criteria**

- Owner dapat melihat daftar SOP.
- Owner dapat menambah SOP.
- Owner dapat mengedit SOP.
- Owner dapat menghapus SOP.
- SOP minimal memiliki nama, jenis aktivitas, target perawatan, instruksi, dan catatan.
- SOP dapat dipilih saat membuat jadwal perawatan.

**Prioritas:** P1  
**Kompleksitas:** Sedang  
**Urutan:** 22

---

### US-23 — Catat fase pertumbuhan pohon

**User story**  
Sebagai owner, saya ingin mencatat fase pertumbuhan pohon agar perkembangan budidaya dapat terdokumentasi.

**Acceptance criteria**

- User dengan akses dapat mencatat fase baru.
- Fase tersedia: `awal_tanam`, `vegetatif`, `berbunga`, `berbuah`, `siap_panen`, dan `selesai_panen`.
- Catatan fase memiliki tanggal perubahan fase.
- Catatan fase tersimpan di tabel `growth_phase_records`.
- Fase terbaru tampil pada detail pohon.
- Catatan fase masuk ke riwayat pohon.

**Prioritas:** P1  
**Kompleksitas:** Sedang  
**Urutan:** 23

---

### US-24 — Estimasi panen sederhana

**User story**  
Sebagai owner, saya ingin sistem menampilkan estimasi panen sederhana agar perkembangan pohon yang masuk fase berbunga dapat dipantau.

**Acceptance criteria**

- Estimasi panen dibuat ketika fase `berbunga` dicatat.
- Rumus MVP: tanggal berbunga + 6 bulan.
- Estimasi tampil pada detail pohon.
- Estimasi panen terdekat dapat tampil pada dashboard owner jika data tersedia.
- Jika belum ada fase berbunga, sistem menampilkan state “Belum tersedia”.

**Prioritas:** P1  
**Kompleksitas:** Sedang  
**Urutan:** 24

---

### US-25 — Catatan panen sederhana

**User story**  
Sebagai owner, saya ingin mencatat realisasi panen agar data panen tiap pohon dapat ditelusuri.

**Acceptance criteria**

- Owner dapat mencatat tanggal panen.
- Owner dapat mencatat jumlah buah atau estimasi hasil.
- Owner dapat mencatat kualitas panen.
- Catatan panen tersimpan di tabel `harvest_records`.
- Catatan panen masuk ke riwayat pohon.
- Sistem tidak menghitung keuntungan, penjualan, atau laporan keuangan.

**Prioritas:** P1  
**Kompleksitas:** Sedang  
**Urutan:** 25

---

### US-26 — Search dan filter pohon

**User story**  
Sebagai owner atau worker active, saya ingin mencari dan memfilter pohon agar data pohon lebih mudah ditemukan.

**Acceptance criteria**

- User dapat mencari pohon berdasarkan kode pohon.
- User dapat mencari pohon berdasarkan varietas.
- User dapat memfilter pohon berdasarkan status kondisi.
- Filter berdasarkan blok/lokasi dapat ditambahkan jika waktu cukup.
- Search dan filter tidak menampilkan pohon dari kebun lain.
- Empty state tampil jika hasil pencarian kosong.

**Prioritas:** P1  
**Kompleksitas:** Kecil  
**Urutan:** 26

---

### US-27 — Penyempurnaan dashboard

**User story**  
Sebagai owner, saya ingin melihat dashboard yang lebih informatif agar monitoring kebun lebih cepat dipahami.

**Acceptance criteria**

- Dashboard owner menampilkan persentase pohon sehat.
- Dashboard owner menampilkan persentase pohon bermasalah.
- Dashboard owner menampilkan progress penyelesaian jadwal hari ini.
- Dashboard owner menampilkan estimasi panen terdekat jika data tersedia.
- Jika total pohon 0, persentase tampil 0% dan tidak error.
- Semua kalkulasi menggunakan data aktual Supabase.

**Prioritas:** P1  
**Kompleksitas:** Sedang  
**Urutan:** 27

---

# 7. Backlog P2 — Nice-to-Have / Ditunda

## Epic E8 — Dokumentasi, Visualisasi, dan Otomasi Ringan

### US-28 — Upload foto dokumentasi

**User story**  
Sebagai owner atau worker active, saya ingin menambahkan foto pada laporan agar dokumentasi kondisi dan aktivitas lapangan lebih lengkap.

**Acceptance criteria**

- User dapat upload foto pada laporan kondisi.
- User dapat upload foto pada realisasi perawatan.
- Foto disimpan menggunakan Supabase Storage.
- Metadata foto tersimpan di tabel `photo_attachments`.
- Sistem menampilkan loading dan error saat upload gagal.
- Ukuran file dibatasi agar aplikasi tidak boros storage.

**Prioritas:** P2  
**Kompleksitas:** Besar  
**Urutan:** 28

---

### US-29 — Calendar view jadwal

**User story**  
Sebagai owner atau worker, saya ingin melihat jadwal dalam tampilan kalender agar jadwal bulanan lebih mudah dipahami.

**Acceptance criteria**

- User dapat melihat jadwal dalam tampilan kalender bulanan atau mingguan.
- Jadwal yang dipilih dapat dibuka ke detail jadwal.
- Kalender menampilkan indikator jumlah jadwal per tanggal.
- Empty state tampil jika bulan tertentu tidak memiliki jadwal.

**Prioritas:** P2  
**Kompleksitas:** Sedang  
**Urutan:** 29

---

### US-30 — Push notification jadwal dan approval

**User story**  
Sebagai user, saya ingin menerima notifikasi agar tidak melewatkan jadwal perawatan atau perubahan status pengajuan.

**Acceptance criteria**

- Aplikasi meminta permission notifikasi secara jelas.
- Worker mendapat notifikasi jadwal perawatan.
- Worker mendapat notifikasi saat request disetujui atau ditolak.
- Owner mendapat notifikasi saat ada worker request baru.
- Notifikasi menggunakan Expo Notifications.
- Fitur tetap aman jika permission ditolak.

**Prioritas:** P2  
**Kompleksitas:** Besar  
**Urutan:** 30

---

### US-31 — Export data sederhana

**User story**  
Sebagai owner, saya ingin mengekspor data sederhana agar data kebun dapat dipakai untuk laporan eksternal.

**Acceptance criteria**

- Owner dapat export data pohon ke CSV.
- Owner dapat export laporan kondisi ke CSV.
- Owner dapat export realisasi perawatan ke CSV.
- Data export hanya berasal dari kebun milik owner.
- File export dapat dibagikan melalui share sheet perangkat.

**Prioritas:** P2  
**Kompleksitas:** Sedang  
**Urutan:** 31

---

### US-32 — Statistik dan grafik lanjutan

**User story**  
Sebagai owner, saya ingin melihat grafik kondisi dan aktivitas agar tren kebun lebih mudah dipahami.

**Acceptance criteria**

- Dashboard menampilkan grafik status kondisi pohon.
- Dashboard menampilkan grafik aktivitas perawatan.
- Grafik menggunakan data aktual, bukan dummy.
- Grafik memiliki empty state jika data belum cukup.
- Grafik tidak mengganggu performa dashboard.

**Prioritas:** P2  
**Kompleksitas:** Sedang  
**Urutan:** 32

---

# 8. Fitur yang Sengaja Tidak Masuk MVP

Fitur berikut tidak masuk backlog MVP karena terlalu kompleks, tidak mendukung validasi awal, atau membutuhkan fondasi data yang belum tersedia.

| Fitur | Alasan Ditunda |
|---|---|
| Offline-first penuh | Membutuhkan sync, conflict resolution, queue, cache, dan retry mechanism yang kompleks |
| QR scanner pohon | Membutuhkan QR generation, scanner, mapping pohon, dan error handling tambahan |
| Multi-kebun kompleks | MVP cukup satu kebun per owner agar relasi data tidak melebar |
| AI diagnosis penyakit | Butuh dataset dan model yang belum tersedia |
| Prediksi produktivitas ML | Butuh data historis yang belum dimiliki |
| GIS/peta koordinat | Tidak wajib untuk validasi pencatatan dan monitoring dasar |
| Marketplace hasil panen | Di luar fokus pencatatan budidaya |
| Modul keuangan | Scope terlalu jauh untuk MVP |
| Payroll pekerja | Avology bukan sistem HR/karyawan |
| Chat internal | Komunikasi bisa tetap memakai WhatsApp atau media eksternal |
| Web dashboard owner | MVP difokuskan pada Android mobile |
| Role supervisor | Owner dan worker sudah cukup untuk MVP |
| Recurring schedule kompleks | Jadwal manual lebih aman untuk MVP awal |
| Forgot password | Bisa ditambahkan setelah auth produksi stabil |

---

# 9. Kriteria MVP Dianggap Selesai

MVP Avology dianggap selesai jika semua kondisi berikut terpenuhi:

1. User dapat register, login, logout, dan session berjalan stabil.
2. User baru dapat memilih membuat kebun atau gabung kebun.
3. Owner dapat membuat kebun dan mendapatkan join code unik.
4. Worker dapat mengajukan gabung kebun menggunakan join code.
5. Owner dapat approve atau reject worker.
6. Role-based access berjalan untuk owner, worker pending, worker active, dan worker rejected.
7. Owner dapat CRUD data pohon.
8. Worker active dapat melihat data pohon secara terbatas.
9. Owner atau worker active dapat melaporkan kondisi pohon.
10. Pohon bermasalah tampil sebagai butuh perhatian.
11. Owner dapat membuat jadwal perawatan sederhana.
12. Worker active dapat melihat jadwal dan membuka detail jadwal.
13. Worker active dapat mencatat realisasi perawatan.
14. Status jadwal berubah setelah realisasi dicatat.
15. Laporan kondisi dan realisasi perawatan masuk ke riwayat pohon.
16. Owner dashboard menampilkan data aktual: total pohon, pohon sehat, pohon bermasalah, jadwal hari ini, pending request, dan pohon butuh perhatian.
17. Worker dashboard menampilkan jadwal hari ini, tugas belum selesai, tugas selesai, dan shortcut kerja.
18. Tidak ada angka dashboard hardcoded.
19. Tidak ada navigasi owner yang bisa diakses worker.
20. Aplikasi dapat dijalankan di Android melalui Expo Go atau build APK.

---

# 10. Sprint/Iterasi Rekomendasi

## Iterasi 0 — Foundation

**Target:** proyek siap dikembangkan dan database aman secara struktur awal.

Story:

- US-00 Setup proyek React Native + Expo
- US-01 Setup Supabase schema, seed, dan RLS awal

Output:

- App bisa jalan.
- Supabase terkoneksi.
- Struktur folder rapi.
- Tabel P0 tersedia.

---

## Iterasi 1 — Auth, Role, dan Relasi Kebun

**Target:** owner dan worker bisa masuk alur yang benar.

Story:

- US-02 Register akun
- US-03 Login, logout, dan session persistence
- US-04 Redirect berdasarkan status relasi kebun
- US-05 Buat kebun dan generate join code
- US-06 Worker mengajukan gabung kebun
- US-07 Owner approve/reject worker
- US-08 Role-based navigation guard

Output:

- Owner dan worker terhubung melalui kebun.
- Worker pending/rejected tidak bocor ke fitur active.
- Role access stabil.

---

## Iterasi 2 — Data Pohon dan Kondisi

**Target:** pohon menjadi pusat data aplikasi.

Story:

- US-09 Owner melihat daftar pohon
- US-10 Owner CRUD data pohon
- US-11 Detail pohon dan akses worker terbatas
- US-12 Laporan kondisi pohon
- US-13 Daftar pohon butuh perhatian

Output:

- Data pohon tersimpan.
- Kondisi pohon dapat dilaporkan.
- Pohon bermasalah dapat dipantau.

---

## Iterasi 3 — Jadwal dan Realisasi Lapangan

**Target:** aplikasi mendukung aktivitas operasional kebun.

Story:

- US-14 Owner membuat jadwal perawatan sederhana
- US-15 Worker melihat jadwal perawatan
- US-16 Worker mencatat realisasi perawatan

Output:

- Owner membuat jadwal.
- Worker melihat pekerjaan.
- Worker mencatat realisasi.
- Aktivitas lapangan tersimpan.

---

## Iterasi 4 — Riwayat dan Dashboard

**Target:** owner dapat memantau kebun dan menelusuri data pohon.

Story:

- US-17 Riwayat pohon dasar
- US-18 Owner dashboard sederhana
- US-19 Worker dashboard sederhana

Output:

- Riwayat pohon terbentuk.
- Dashboard menggunakan data aktual.
- Worker flow lebih cepat.

---

## Iterasi 5 — Stabilization & Demo MVP

**Target:** MVP siap diuji dan didemokan.

Story:

- US-20 Demo flow owner-worker selesai end-to-end
- US-21 Testing, bug fixing, validasi form, dan polish UI minimum

Output:

- Alur demo lengkap berjalan.
- Role access aman.
- UI tidak rusak di perangkat Android.
- Form, loading, empty state, dan error handling minimal tersedia.

---

# 11. Catatan Implementasi Supabase

## Tabel P0 yang disarankan

1. `profiles`
2. `farms`
3. `farm_members`
4. `trees`
5. `tree_condition_records`
6. `care_schedules`
7. `care_activities`

## Tabel P1 yang disarankan

1. `care_sops`
2. `growth_phase_records`
3. `harvest_records`

## Tabel P2 yang disarankan

1. `photo_attachments`

## RLS minimum

- User hanya bisa membaca data `farm_members` miliknya.
- Owner hanya bisa mengelola data dalam farm yang dia miliki.
- Worker active hanya bisa membaca data farm tempat dia active.
- Worker pending hanya bisa melihat status pengajuannya sendiri.
- Worker rejected tidak bisa membaca data farm.
- Tree, schedule, condition, dan activity harus selalu dibatasi berdasarkan `farm_id`.

---

# 12. Ringkasan Prioritas Final

| Epic | Story | Prioritas | Kompleksitas | Urutan |
|---|---|---|---|---:|
| E0 | US-00 Setup proyek | P0 | Sedang | 0 |
| E0 | US-01 Supabase schema & RLS | P0 | Besar | 1 |
| E1 | US-02 Register | P0 | Sedang | 2 |
| E1 | US-03 Login/logout/session | P0 | Sedang | 3 |
| E1 | US-04 Redirect relasi kebun | P0 | Besar | 4 |
| E1 | US-05 Buat kebun & join code | P0 | Besar | 5 |
| E1 | US-06 Join farm request | P0 | Sedang | 6 |
| E1 | US-07 Worker approval | P0 | Besar | 7 |
| E1 | US-08 Role guard | P0 | Besar | 8 |
| E2 | US-09 Tree list | P0 | Sedang | 9 |
| E2 | US-10 Tree CRUD | P0 | Besar | 10 |
| E2 | US-11 Tree detail & worker limited access | P0 | Sedang | 11 |
| E3 | US-12 Condition report | P0 | Sedang | 12 |
| E3 | US-13 Attention tree list | P0 | Sedang | 13 |
| E4 | US-14 Create care schedule | P0 | Besar | 14 |
| E4 | US-15 Worker schedule view | P0 | Sedang | 15 |
| E4 | US-16 Care activity realization | P0 | Besar | 16 |
| E5 | US-17 Tree history basic | P0 | Besar | 17 |
| E5 | US-18 Owner dashboard | P0 | Besar | 18 |
| E5 | US-19 Worker dashboard | P0 | Sedang | 19 |
| E6 | US-20 End-to-end demo | P0 | Sedang | 20 |
| E6 | US-21 Stabilization | P0 | Besar | 21 |
| E7 | US-22 Care SOP | P1 | Sedang | 22 |
| E7 | US-23 Growth phase tracking | P1 | Sedang | 23 |
| E7 | US-24 Harvest estimation | P1 | Sedang | 24 |
| E7 | US-25 Harvest record | P1 | Sedang | 25 |
| E7 | US-26 Search/filter tree | P1 | Kecil | 26 |
| E7 | US-27 Dashboard refinement | P1 | Sedang | 27 |
| E8 | US-28 Photo upload | P2 | Besar | 28 |
| E8 | US-29 Calendar view | P2 | Sedang | 29 |
| E8 | US-30 Push notification | P2 | Besar | 30 |
| E8 | US-31 Export CSV | P2 | Sedang | 31 |
| E8 | US-32 Advanced charts | P2 | Sedang | 32 |

---

# 13. Keputusan Final

Untuk MVP React Native + Expo + Supabase, prioritas terbaik adalah menyelesaikan **alur owner-worker, data pohon, laporan kondisi, jadwal, realisasi, riwayat, dan dashboard sederhana** terlebih dahulu.

SOP, fase pertumbuhan, estimasi panen, catatan panen, search, dan filter tetap penting, tetapi lebih aman masuk **P1** agar P0 tidak berubah menjadi proyek raksasa yang diam-diam menertawakan deadline.

Fitur foto, kalender, notifikasi, export, dan grafik lanjutan masuk **P2** karena menambah kompleksitas teknis tanpa wajib untuk membuktikan nilai MVP.
