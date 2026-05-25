# Avology Mobile — MVP Scope Lock

## 1. Tujuan Dokumen

Dokumen ini digunakan untuk mengunci scope MVP aplikasi **Avology Mobile** agar proses pengembangan tetap fokus, realistis, dan tidak melebar ke fitur-fitur yang belum diperlukan pada versi awal.

MVP Avology difokuskan pada aplikasi mobile untuk membantu pemilik kebun alpukat dan pekerja lapangan dalam melakukan pencatatan budidaya secara terstruktur, khususnya pada data pohon, kondisi pohon, jadwal perawatan, realisasi aktivitas, riwayat pohon, dan monitoring dasar.

---

## 2. Prinsip Scope MVP

Scope MVP Avology dikunci berdasarkan prinsip berikut:

1. **Tree-centered**  
   Pohon alpukat menjadi pusat data utama. Setiap fitur penting harus memiliki hubungan langsung atau tidak langsung dengan data pohon.

2. **Field-friendly**  
   Alur input untuk pekerja lapangan harus sederhana, cepat, dan tidak membebani pengguna dengan form yang terlalu panjang.

3. **Owner-controlled**  
   Pemilik kebun memiliki kontrol penuh terhadap data kebun, akses pekerja, jadwal, dan monitoring.

4. **Manual but structured**  
   Data tetap dimasukkan secara manual, tetapi disimpan secara rapi, terstruktur, dan dapat ditelusuri kembali.

5. **Monitoring-first**  
   Dashboard dan riwayat harus membantu pemantauan kebun, bukan hanya menjadi tampilan visual tanpa fungsi operasional.

---

## 3. Ringkasan Prioritas Fitur

| Prioritas | Fokus Utama | Status |
|---|---|---|
| P0 | Fitur inti yang wajib ada agar MVP dapat digunakan | Wajib dikerjakan |
| P1 | Fitur pendukung yang memperkuat nilai aplikasi | Dikerjakan setelah P0 stabil |
| P2 | Fitur tambahan yang meningkatkan kenyamanan atau visualisasi | Ditunda sampai P0 dan P1 aman |
| Post-MVP | Fitur lanjutan yang kompleks dan tidak wajib untuk validasi awal | Tidak masuk MVP |

---

## 4. Fitur P0 — Wajib Ada untuk MVP

P0 adalah fitur yang harus selesai agar Avology layak disebut sebagai MVP. Jika salah satu fitur P0 tidak berjalan, alur utama aplikasi belum bisa dianggap selesai.

### 4.1 Authentication & Session

**Scope:**
- Register akun
- Login
- Logout
- Penyimpanan session sederhana
- Redirect berdasarkan status relasi kebun

**Alasan prioritas:**  
Autentikasi diperlukan agar sistem dapat mengenali pengguna dan menghubungkannya dengan role serta kebun yang sesuai.

---

### 4.2 Role-Based Access

**Scope:**
- Pengguna umum atau belum terhubung kebun
- Pemilik kebun
- Pekerja pending
- Pekerja active
- Pekerja rejected
- Pembatasan halaman berdasarkan role dan status

**Alasan prioritas:**  
Role-based access adalah fondasi aplikasi. Tanpa pembatasan akses yang jelas, fitur owner dan worker dapat bocor antar pengguna.

---

### 4.3 Farm Setup

**Scope:**
- Pemilik membuat data kebun
- Data dasar kebun: nama kebun, lokasi, luas lahan, komoditas utama
- User pembuat kebun otomatis menjadi owner

**Alasan prioritas:**  
Data kebun menjadi konteks utama untuk semua data pohon, pekerja, jadwal, dan aktivitas.

---

### 4.4 Join Code Kebun

**Scope:**
- Sistem menghasilkan join code unik
- Owner dapat melihat join code
- Join code digunakan pekerja untuk mengajukan akses ke kebun

**Alasan prioritas:**  
Join code menjadi mekanisme sederhana untuk menghubungkan pemilik dan pekerja tanpa owner harus membuat akun pekerja secara manual.

---

### 4.5 Join Farm Request

**Scope:**
- Worker memasukkan join code
- Sistem memvalidasi kode
- Jika valid, sistem membuat request dengan status pending
- Worker pending hanya melihat status pengajuan

**Alasan prioritas:**  
Alur ini diperlukan agar pekerja dapat bergabung ke kebun dengan kontrol tetap berada pada owner.

---

### 4.6 Worker Approval

**Scope:**
- Owner melihat daftar request pending
- Owner dapat approve worker
- Owner dapat reject worker
- Status FarmMember berubah sesuai keputusan owner

**Alasan prioritas:**  
Owner harus memiliki kontrol penuh terhadap siapa saja yang dapat mengakses data kebun.

---

### 4.7 Tree Management

**Scope:**
- Daftar pohon
- Tambah pohon
- Edit pohon
- Hapus pohon dengan konfirmasi
- Detail pohon
- Data dasar pohon:
  - kode pohon
  - varietas
  - tanggal tanam
  - umur tanaman otomatis
  - blok atau lokasi sederhana
  - fase saat ini
  - status kondisi saat ini
  - catatan awal atau catatan terakhir

**Alasan prioritas:**  
Pohon adalah objek utama sistem. Tanpa manajemen data pohon, Avology kehilangan pusat produknya.

---

### 4.8 Tree Detail

**Scope:**
- Menampilkan informasi dasar pohon
- Menampilkan status kondisi terbaru
- Menampilkan akses menuju riwayat pohon
- Menampilkan akses menuju laporan kondisi atau aktivitas terkait

**Alasan prioritas:**  
Detail pohon menjadi halaman pusat untuk menelusuri data budidaya setiap pohon.

---

### 4.9 Tree Condition Report

**Scope:**
- User memilih pohon
- User memilih status kondisi
- User mengisi gejala atau catatan
- Sistem menyimpan laporan kondisi
- Status kondisi terbaru diperbarui
- Pohon tidak sehat ditandai sebagai butuh perhatian

**Status kondisi MVP:**
- Sehat
- Perlu perhatian
- Terserang hama
- Terindikasi penyakit
- Rusak
- Mati

**Alasan prioritas:**  
Monitoring kondisi pohon adalah salah satu masalah utama yang ingin diselesaikan Avology. Laporan kondisi juga menjadi data penting dalam riwayat pohon dan dashboard owner.

---

### 4.10 Care Schedule Sederhana

**Scope:**
- Owner membuat jadwal perawatan
- Pilih target pohon atau blok
- Pilih tanggal jadwal
- Isi instruksi atau catatan aktivitas
- Status awal jadwal: belum dikerjakan
- Jadwal dapat dilihat oleh worker active

**Alasan prioritas:**  
Jadwal perawatan membuktikan bahwa aplikasi tidak hanya menyimpan data pohon, tetapi juga mendukung aktivitas operasional kebun.

---

### 4.11 Worker Schedule View

**Scope:**
- Worker active melihat jadwal hari ini
- Worker active melihat daftar jadwal yang relevan
- Worker dapat membuka detail jadwal

**Alasan prioritas:**  
Worker membutuhkan akses cepat terhadap pekerjaan lapangan yang harus dilakukan.

---

### 4.12 Care Activity / Realisasi Perawatan

**Scope:**
- Worker memilih jadwal
- Worker mengisi status realisasi: selesai atau tertunda
- Worker mengisi catatan aktivitas
- Sistem menyimpan timestamp dan user pencatat
- Status jadwal diperbarui
- Jika terkait pohon, data masuk ke riwayat pohon

**Alasan prioritas:**  
Realisasi perawatan adalah bukti aktivitas lapangan. Tanpa fitur ini, jadwal hanya menjadi rencana tanpa catatan pelaksanaan.

---

### 4.13 Tree History Dasar

**Scope:**
- Menampilkan timeline kronologis setiap pohon
- Riwayat minimal berisi:
  - data awal pohon
  - laporan kondisi
  - realisasi perawatan
- Data terbaru mudah ditemukan

**Alasan prioritas:**  
Riwayat pohon adalah fitur pembeda utama Avology. Fitur ini membantu pemilik menelusuri perkembangan setiap pohon dari waktu ke waktu.

---

### 4.14 Owner Dashboard Sederhana

**Scope:**
- Total pohon
- Jumlah pohon sehat
- Jumlah pohon bermasalah
- Jadwal perawatan hari ini
- Permintaan join pending
- Daftar pohon yang membutuhkan perhatian

**Alasan prioritas:**  
Owner membutuhkan ringkasan kondisi kebun tanpa harus membuka setiap halaman satu per satu.

---

### 4.15 Worker Dashboard Sederhana

**Scope:**
- Jadwal hari ini
- Jumlah tugas belum dikerjakan
- Jumlah tugas selesai
- Shortcut untuk mencatat realisasi
- Shortcut untuk melaporkan kondisi pohon
- Status keanggotaan kebun

**Alasan prioritas:**  
Worker dashboard harus mempersingkat alur kerja lapangan agar pekerja dapat langsung melihat dan mencatat aktivitas penting.

---

## 5. Fitur P1 — Setelah P0 Stabil

P1 adalah fitur penting, tetapi tidak boleh menghambat penyelesaian fitur P0. Fitur P1 dapat dikerjakan setelah alur utama owner-worker, pohon, jadwal, realisasi, kondisi, dan riwayat dasar berjalan stabil.

### 5.1 Care SOP

**Scope:**
- Daftar SOP perawatan
- Tambah SOP
- Edit SOP
- Hapus SOP
- SOP digunakan sebagai template pembuatan jadwal

**Alasan prioritas:**  
SOP membantu standarisasi perawatan, tetapi jadwal manual tetap dapat berjalan tanpa SOP lengkap pada MVP awal.

---

### 5.2 Growth Phase Tracking

**Scope:**
- Catat fase pertumbuhan pohon
- Tanggal perubahan fase
- Catatan fase
- Riwayat fase tampil pada detail pohon

**Fase:**
- Awal tanam
- Vegetatif
- Berbunga
- Berbuah
- Siap panen
- Selesai panen

**Alasan prioritas:**  
Fase pertumbuhan penting untuk budidaya, tetapi dapat dikerjakan setelah fitur kondisi, perawatan, dan riwayat dasar stabil.

---

### 5.3 Estimasi Panen Sederhana

**Scope:**
- Estimasi panen dibuat ketika fase berbunga dicatat
- Rumus sederhana: tanggal berbunga + 6 bulan
- Estimasi tampil pada detail pohon atau dashboard owner

**Alasan prioritas:**  
Estimasi panen memperkuat nilai monitoring, tetapi bergantung pada pencatatan fase pertumbuhan yang stabil.

---

### 5.4 Catatan Panen

**Scope:**
- Catat tanggal panen
- Catat jumlah buah atau estimasi hasil
- Catat kualitas panen
- Catatan panen masuk ke riwayat pohon

**Alasan prioritas:**  
Panen penting untuk siklus budidaya, tetapi belum menjadi alur operasional harian utama dibanding jadwal, realisasi, dan kondisi.

---

### 5.5 Search Pohon

**Scope:**
- Search berdasarkan kode pohon
- Search berdasarkan varietas

**Alasan prioritas:**  
Search meningkatkan usability, terutama jika jumlah data pohon banyak. Namun, fitur ini bukan fondasi utama data.

---

### 5.6 Filter Pohon

**Scope:**
- Filter berdasarkan status kondisi
- Filter berdasarkan varietas atau lokasi dapat dipertimbangkan jika waktu cukup

**Alasan prioritas:**  
Filter membantu owner menemukan pohon bermasalah dengan cepat, tetapi masih bisa ditunda setelah daftar pohon dan dashboard dasar berjalan.

---

### 5.7 Penyempurnaan Dashboard

**Scope:**
- Persentase pohon sehat
- Persentase pohon bermasalah
- Progress penyelesaian jadwal hari ini
- Estimasi panen terdekat jika data tersedia

**Alasan prioritas:**  
Dashboard lanjutan berguna, tetapi hanya boleh dikerjakan setelah data aktual sudah tersimpan dan relasi antar fitur stabil.

---

## 6. Fitur P2 — Nice-to-Have

P2 adalah fitur tambahan yang dapat meningkatkan kenyamanan, dokumentasi, atau visualisasi, tetapi tidak wajib untuk membuktikan MVP.

### 6.1 Upload Foto Dokumentasi

**Scope:**
- Foto pada laporan kondisi
- Foto pada realisasi perawatan
- Foto pada fase pertumbuhan

**Alasan ditunda:**  
Fitur foto menambah kompleksitas storage, permission, upload failure, dan tampilan galeri. Untuk MVP awal, catatan teks sudah cukup.

---

### 6.2 Calendar View Jadwal

**Scope:**
- Tampilan jadwal dalam kalender bulanan atau mingguan

**Alasan ditunda:**  
List jadwal sudah cukup untuk MVP. Calendar view lebih banyak berpengaruh pada visualisasi, bukan validasi alur utama.

---

### 6.3 Push Notification

**Scope:**
- Notifikasi jadwal perawatan
- Notifikasi approval worker
- Notifikasi pohon bermasalah

**Alasan ditunda:**  
Push notification membutuhkan konfigurasi tambahan dan rawan masalah teknis. MVP cukup menampilkan informasi melalui dashboard dan daftar jadwal.

---

### 6.4 Export Data Sederhana

**Scope:**
- Export data pohon
- Export aktivitas perawatan
- Export laporan kondisi

**Alasan ditunda:**  
Export berguna untuk laporan, tetapi bukan kebutuhan utama untuk membuktikan alur pencatatan dan monitoring.

---

### 6.5 Statistik dan Grafik Lanjutan

**Scope:**
- Grafik kondisi pohon
- Grafik aktivitas perawatan
- Tren laporan kondisi

**Alasan ditunda:**  
Grafik hanya bernilai jika data utama sudah benar. Jika data belum stabil, grafik hanya menjadi visual kosong.

---

## 7. Fitur yang Harus Ditunda dari MVP

Fitur berikut tidak masuk MVP karena terlalu kompleks, tidak sesuai fokus awal, atau belum diperlukan untuk validasi produk.

| Fitur | Alasan Ditunda |
|---|---|
| Offline-first penuh | Membutuhkan sinkronisasi, konflik data, cache, dan retry mechanism yang kompleks. |
| QR scanner pohon | Membutuhkan QR generation, scanner, mapping pohon, dan error handling tambahan. |
| Multi-kebun kompleks | MVP cukup satu kebun agar relasi data dan akses tetap sederhana. |
| AI diagnosis penyakit | Di luar fokus MVP dan membutuhkan data serta model yang belum tersedia. |
| Prediksi produktivitas machine learning | Membutuhkan dataset historis yang belum dimiliki. |
| GIS atau peta koordinat | Tidak wajib untuk membuktikan pencatatan dan monitoring pohon. |
| Marketplace hasil panen | Di luar masalah utama aplikasi. |
| Modul keuangan | Scope terlalu jauh dari pencatatan budidaya. |
| Payroll pekerja | Aplikasi tidak difokuskan sebagai sistem manajemen karyawan. |
| Chat internal | Komunikasi dapat tetap dilakukan melalui media eksternal. |
| Web dashboard owner | MVP difokuskan pada Android mobile. |
| Role supervisor | Dua role utama, owner dan worker, sudah cukup untuk versi awal. |
| Recurring schedule otomatis kompleks | Jadwal manual lebih aman untuk MVP. Recurring dapat dikembangkan setelah alur dasar stabil. |
| Forgot password | Dapat menjadi fitur tambahan jika autentikasi sudah menggunakan backend produksi. |

---

## 8. Kriteria MVP Dianggap Selesai

MVP Avology dianggap selesai jika seluruh kriteria berikut terpenuhi.

### 8.1 Kriteria Akun dan Relasi Kebun

- User dapat register.
- User dapat login.
- User dapat logout.
- User baru dapat memilih membuat kebun atau gabung kebun.
- Owner dapat membuat kebun.
- Sistem menghasilkan join code unik.
- Worker dapat mengajukan gabung kebun menggunakan join code.
- Owner dapat approve worker.
- Owner dapat reject worker.
- Worker pending tidak dapat mengakses fitur worker active.
- Worker rejected tidak dapat mengakses data kebun.
- Worker active dapat mengakses dashboard worker.
- Owner dapat mengakses dashboard owner.

---

### 8.2 Kriteria Data Pohon

- Owner dapat menambahkan data pohon.
- Owner dapat mengedit data pohon.
- Owner dapat menghapus data pohon dengan konfirmasi.
- Owner dapat melihat daftar pohon.
- Owner dapat melihat detail pohon.
- Worker active dapat melihat data pohon secara terbatas.
- Data pohon memiliki validasi dasar.

---

### 8.3 Kriteria Jadwal dan Realisasi Perawatan

- Owner dapat membuat jadwal perawatan sederhana.
- Jadwal memiliki target pohon atau blok.
- Jadwal memiliki tanggal pelaksanaan.
- Jadwal memiliki status awal belum dikerjakan.
- Worker active dapat melihat jadwal yang relevan.
- Worker dapat membuka detail jadwal.
- Worker dapat mencatat realisasi perawatan.
- Realisasi dapat berstatus selesai atau tertunda.
- Realisasi tersimpan dengan timestamp dan user pencatat.
- Status jadwal berubah setelah realisasi dicatat.
- Realisasi yang terkait pohon masuk ke riwayat pohon.

---

### 8.4 Kriteria Laporan Kondisi Pohon

- Owner atau worker active dapat memilih pohon.
- User dapat memilih status kondisi pohon.
- User dapat menambahkan catatan atau gejala.
- Sistem menyimpan laporan kondisi.
- Status kondisi terbaru tampil pada data pohon.
- Pohon dengan status tidak sehat tampil sebagai pohon butuh perhatian.
- Laporan kondisi masuk ke riwayat pohon.

---

### 8.5 Kriteria Riwayat Pohon

- Detail pohon memiliki akses ke riwayat.
- Riwayat pohon menampilkan timeline kronologis.
- Riwayat minimal menggabungkan:
  - data awal pohon,
  - laporan kondisi,
  - realisasi perawatan.
- Data terbaru mudah ditemukan.

---

### 8.6 Kriteria Dashboard

- Dashboard owner menampilkan data aktual.
- Dashboard owner menampilkan total pohon.
- Dashboard owner menampilkan jumlah pohon sehat.
- Dashboard owner menampilkan jumlah pohon bermasalah.
- Dashboard owner menampilkan jadwal hari ini.
- Dashboard owner menampilkan pending worker request.
- Dashboard worker menampilkan jadwal hari ini.
- Dashboard worker menampilkan jumlah tugas belum selesai.
- Dashboard worker menampilkan jumlah tugas selesai.
- Dashboard tidak menggunakan angka hardcoded.

---

### 8.7 Kriteria Navigasi dan UI

- Tidak ada navigasi owner yang dapat diakses worker.
- Tidak ada navigasi worker active yang dapat diakses worker pending.
- Form utama dapat digunakan pada layar smartphone.
- UI cukup jelas untuk digunakan tanpa instruksi panjang.
- Empty state tersedia ketika data belum ada.
- Aplikasi dapat dijalankan di Android melalui Expo Go atau build APK.

---

## 9. Demo Flow MVP

MVP harus dapat mendemonstrasikan dua alur utama berikut.

### 9.1 Owner Flow

1. Owner register.
2. Owner login.
3. Owner membuat kebun.
4. Sistem menghasilkan join code.
5. Owner melihat dashboard owner.
6. Owner menambahkan data pohon.
7. Owner membuat jadwal perawatan.
8. Owner menerima request worker.
9. Owner approve worker.
10. Owner melihat laporan realisasi perawatan.
11. Owner melihat laporan kondisi pohon.
12. Owner membuka riwayat pohon.
13. Owner melihat dashboard yang diperbarui berdasarkan data aktual.

---

### 9.2 Worker Flow

1. Worker register.
2. Worker login.
3. Worker memilih gabung kebun.
4. Worker memasukkan join code.
5. Worker melihat status pending.
6. Setelah disetujui, worker masuk dashboard worker.
7. Worker melihat jadwal hari ini.
8. Worker membuka detail jadwal.
9. Worker mencatat realisasi perawatan.
10. Worker melaporkan kondisi pohon.
11. Data aktivitas dan kondisi masuk ke riwayat pohon.

---

## 10. Risiko Jika Scope Terlalu Besar

| Risiko | Dampak |
|---|---|
| Waktu habis pada fitur sekunder | Fitur inti seperti role, pohon, jadwal, dan riwayat tidak selesai. |
| Banyak fitur setengah matang | Aplikasi terlihat luas tetapi tidak ada alur yang benar-benar stabil. |
| Role access bocor | Worker bisa mengakses halaman owner atau sebaliknya. |
| Data model menjadi kacau | Relasi Farm, FarmMember, Tree, Schedule, Activity, dan History sulit dikendalikan. |
| Dashboard tidak akurat | Dashboard hanya menjadi tampilan angka tanpa dasar data aktual. |
| Testing membengkak | Semakin banyak fitur, semakin banyak skenario black-box dan UAT yang harus diuji. |
| UI tidak konsisten | Terlalu banyak screen membuat navigasi sulit dijaga. |
| Worker flow terlalu rumit | Pekerja lapangan kesulitan menggunakan aplikasi. |
| Penulisan skripsi melebar | Bab 3, ERD, activity diagram, dan pengujian menjadi sulit dikunci. |
| MVP gagal selesai | Semua fitur direncanakan, tetapi alur utama tidak selesai tepat waktu. |

---

## 11. Scope Final MVP yang Dikunci

MVP Avology dikunci pada empat modul inti berikut.

### 11.1 Modul 1 — Akun, Role, dan Relasi Kebun

**Fitur:**
- Register
- Login
- Logout
- Buat kebun
- Generate join code
- Gabung kebun menggunakan join code
- Approval worker
- Role-based access owner dan worker

**Output:**
- User dapat masuk ke sistem sesuai status dan role.
- Owner dan worker terhubung melalui kebun yang sama.

---

### 11.2 Modul 2 — Manajemen Pohon

**Fitur:**
- CRUD pohon
- Detail pohon
- Status kondisi terbaru
- Data pohon terbatas untuk worker

**Output:**
- Data pohon tersimpan sebagai pusat pencatatan budidaya.

---

### 11.3 Modul 3 — Perawatan dan Laporan Lapangan

**Fitur:**
- Jadwal perawatan sederhana
- Worker melihat jadwal
- Realisasi perawatan
- Laporan kondisi pohon

**Output:**
- Aktivitas lapangan dapat dicatat dan dikaitkan dengan pohon atau blok.

---

### 11.4 Modul 4 — Monitoring dan Riwayat

**Fitur:**
- Riwayat pohon dasar
- Dashboard owner
- Dashboard worker
- Pohon butuh perhatian

**Output:**
- Owner dapat memantau kondisi kebun dan menelusuri riwayat setiap pohon.

---

## 12. Keputusan Scope Final

Untuk versi MVP, Avology tidak perlu mengejar semua fitur dalam PRD secara langsung. Fokus utama adalah membuat alur inti berjalan stabil dari awal sampai akhir.

**MVP selesai bukan ketika semua fitur terlihat lengkap, tetapi ketika alur owner dan worker dapat berjalan secara nyata, data pohon menjadi pusat sistem, aktivitas lapangan tercatat, kondisi pohon dapat dipantau, dan riwayat pohon dapat ditelusuri.**

Dengan scope ini, Avology tetap cukup kuat untuk menunjukkan nilai produk, cukup realistis untuk dikembangkan dalam waktu terbatas, dan cukup jelas untuk dijelaskan dalam konteks pengembangan aplikasi maupun skripsi.

