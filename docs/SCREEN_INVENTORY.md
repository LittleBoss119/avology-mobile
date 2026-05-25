# Avology Mobile — Screen Inventory MVP

Dokumen ini berisi inventaris screen untuk aplikasi **Avology Mobile** berdasarkan PRD, scope MVP, dan user flow. Screen inventory ini digunakan sebagai acuan rancangan UI, routing Expo Router, pembagian role, backlog implementasi, dan pengecekan agar alur aplikasi tidak berubah menjadi labirin digital yang menyamar sebagai produk.

---

## 1. Prinsip Penyusunan Screen

| Prinsip | Implikasi ke screen |
|---|---|
| Tree-centered | Screen utama harus kembali ke data pohon, kondisi pohon, aktivitas perawatan, atau riwayat pohon. |
| Field-friendly | Screen pekerja harus pendek, jelas, dan minim input panjang. |
| Owner-controlled | Screen pengelolaan data, approval pekerja, dan monitoring penuh berada di sisi pemilik. |
| Manual but structured | Semua screen input tetap manual, tetapi datanya harus tersimpan rapi di database. |
| Monitoring-first | Dashboard dan riwayat harus memakai data aktual, bukan angka dummy. |

---

## 2. Keterangan Prioritas

| Prioritas | Arti |
|---|---|
| P0 | Screen wajib agar MVP bisa berjalan end-to-end. |
| P1 | Screen pendukung setelah P0 stabil. |
| P2 | Screen tambahan atau nice-to-have, boleh ditunda jika waktu mepet. |

---

## 3. Screen Inventory

| No | Nama screen | Role pengguna | Tujuan screen | Data yang ditampilkan | Aksi utama | Navigasi setelah aksi | Prioritas | Catatan implementasi |
|---:|---|---|---|---|---|---|---|---|
| 1 | Splash / Session Check Screen | Semua user | Mengecek session dan menentukan arah awal aplikasi. | Status session; status relasi kebun; role; membership status. | Cek session aktif; cek relasi FarmMember; redirect user. | Login/Register jika belum login; Choose Farm Action jika belum punya relasi; Owner Dashboard; Worker Dashboard; Join Request Status; Rejected Status. | P0 | Screen ini lebih tepat sebagai route guard atau loading gate. Jangan dibuat sekadar logo yang menatap user dengan hampa. |
| 2 | Login Screen | Semua user | Memungkinkan user masuk ke akun. | Form email; password; error message; loading state. | Login; pindah ke Register. | Setelah login berhasil, sistem redirect berdasarkan status relasi kebun. | P0 | Validasi email dan password wajib. Setelah login jangan langsung paksa ke dashboard tanpa cek relasi kebun. |
| 3 | Register Screen | Semua user | Memungkinkan user membuat akun baru. | Form nama; email; password; konfirmasi password; error message. | Register akun; pindah ke Login. | Choose Farm Action atau pemeriksaan relasi kebun setelah akun berhasil dibuat. | P0 | Role tidak dipilih di register. Role ditentukan melalui relasi FarmMember. Ini penting, karena membiarkan user memilih role sendiri adalah cara cepat membuat kekacauan akses. |
| 4 | Choose Farm Action Screen | User belum terhubung kebun | Memberi pilihan awal setelah login/register. | Informasi bahwa user belum punya relasi kebun; pilihan Buat Kebun dan Gabung Kebun. | Pilih Buat Kebun; pilih Gabung Kebun. | Create Farm Screen atau Join Farm Screen. | P0 | Tampil hanya untuk user yang sudah login tetapi belum punya FarmMember aktif/pending/rejected. |
| 5 | Create Farm Screen | Calon pemilik kebun | Membuat data kebun pertama dan menetapkan user sebagai owner. | Form nama kebun; lokasi; luas lahan; komoditas utama. | Simpan kebun. | Farm Join Code Screen atau Owner Dashboard. | P0 | Setelah submit sukses, buat Farm, generate join code unik, dan buat FarmMember role owner status active. |
| 6 | Farm Join Code Screen | Pemilik kebun | Menampilkan kode kebun untuk dibagikan ke pekerja. | Nama kebun; join code; status kode; instruksi penggunaan kode. | Salin kode; bagikan kode; kembali ke dashboard. | Owner Dashboard; Farm Profile; Worker Approval List. | P0 | Bisa menjadi bagian dari Farm Profile, tetapi sebaiknya tetap mudah ditemukan dari dashboard. |
| 7 | Join Farm Screen | User belum terhubung kebun / calon pekerja | Mengajukan gabung ke kebun menggunakan join code. | Form join code; validasi kode; error kode tidak ditemukan. | Submit join code. | Join Request Status Screen jika valid; tetap di form jika kode salah. | P0 | Cegah request duplikat untuk user dan farm yang sama. |
| 8 | Join Request Status Screen | Worker pending | Menampilkan status pengajuan gabung kebun. | Nama kebun tujuan; status pending; info menunggu approval owner. | Refresh status; logout; kembali ke profil. | Worker Dashboard jika approved; Rejected Status Screen jika rejected. | P0 | Worker pending tidak boleh bisa masuk ke screen worker active. Guard-nya harus galak, tidak sopan juga tidak apa-apa. |
| 9 | Rejected Status Screen | Worker rejected | Menjelaskan bahwa pengajuan ditolak dan data kebun tidak dapat diakses. | Status rejected; nama kebun jika tersedia; pesan penolakan umum. | Logout; ajukan kode lain jika diizinkan. | Login atau Join Farm Screen. | P0 | Pastikan user rejected tidak bisa membaca data farm melalui navigasi manual maupun query langsung. |
| 10 | Owner Dashboard Screen | Pemilik kebun | Memberikan ringkasan kondisi kebun dan pintasan aksi utama. | Total pohon; jumlah pohon sehat; jumlah pohon bermasalah; jadwal hari ini; pending worker request; pohon butuh perhatian. | Buka Data Pohon; buat jadwal; buka request pekerja; buka pohon bermasalah; buka laporan aktivitas. | Tree List; Add Care Schedule; Worker Approval List; Attention Tree List; Care Activity List. | P0 | Semua angka harus dihitung dari data aktual. Dashboard dummy itu cuma make-up pada aplikasi yang belum mandi. |
| 11 | Worker Dashboard Screen | Worker active | Menampilkan pekerjaan harian pekerja dan shortcut input lapangan. | Jadwal hari ini; jumlah tugas belum dikerjakan; jumlah tugas selesai; shortcut realisasi; shortcut lapor kondisi; status membership. | Buka jadwal; catat realisasi; lapor kondisi; lihat data pohon terbatas. | Today Schedule; Schedule Detail; Care Realization Form; Condition Report Form; Tree Limited List. | P0 | Harus ringkas. Pekerja lapangan tidak butuh dashboard yang lebih ribet dari laporan pajak. |
| 12 | Farm Profile Screen | Pemilik kebun | Menampilkan dan mengelola informasi dasar kebun. | Nama kebun; lokasi; luas lahan; komoditas utama; join code; jumlah anggota. | Edit data kebun; salin join code; buka daftar pekerja. | Edit Farm Form; Farm Join Code; Worker Approval List. | P0 | Untuk MVP, edit data kebun boleh sederhana. Jangan perluas ke multi-kebun dulu. |
| 13 | Worker Approval List Screen | Pemilik kebun | Menampilkan daftar pekerja yang meminta akses. | Daftar request pending; nama/email pekerja; tanggal request; status. | Buka detail request. | Worker Approval Detail Screen. | P0 | Bisa diakses dari dashboard dan menu kebun. Tampilkan empty state jika tidak ada request. |
| 14 | Worker Approval Detail Screen | Pemilik kebun | Memberi keputusan approve/reject terhadap request pekerja. | Detail pekerja; email; tanggal request; status request; nama kebun. | Approve; reject. | Worker Approval List; Owner Dashboard. | P0 | Setelah approve, status FarmMember menjadi active. Setelah reject, status menjadi rejected. |
| 15 | Tree List Screen | Pemilik kebun | Menampilkan semua data pohon dalam kebun. | Kode pohon; varietas; blok/lokasi; umur tanaman; fase saat ini; status kondisi terbaru. | Tambah pohon; buka detail; cari/filter jika tersedia. | Add/Edit Tree Screen; Tree Detail Screen. | P0 | Search/filter bisa P1, tetapi struktur list harus siap dari awal. Wajib ada loading dan empty state. |
| 16 | Tree Limited List Screen | Worker active | Menampilkan data pohon yang boleh dilihat pekerja. | Kode pohon; blok/lokasi; varietas; status kondisi terbaru; fase saat ini. | Buka detail terbatas; lapor kondisi. | Tree Limited Detail Screen; Condition Report Form. | P0 | Worker tidak boleh melihat tombol edit/hapus. Hak akses jangan cuma disembunyikan di UI, tetap batasi di backend/RLS. |
| 17 | Add/Edit Tree Screen | Pemilik kebun | Menambah atau mengubah data pohon. | Form kode pohon; varietas; tanggal tanam; blok/lokasi; fase saat ini; status kondisi; catatan. | Simpan; batal. | Tree List atau Tree Detail. | P0 | Kode pohon wajib unik dalam satu farm. Tanggal tanam dipakai untuk hitung umur tanaman otomatis. |
| 18 | Tree Detail Screen | Pemilik kebun | Menjadi pusat informasi satu pohon. | Data dasar pohon; umur; varietas; blok; fase; status kondisi terbaru; catatan terakhir; ringkasan riwayat. | Edit pohon; hapus pohon; lapor kondisi; buka riwayat; buka aktivitas terkait. | Add/Edit Tree; Delete Confirmation; Condition Report Form; Tree History. | P0 | Ini screen penting. Dari sini user harus bisa menelusuri kondisi, perawatan, dan riwayat pohon. |
| 19 | Tree Limited Detail Screen | Worker active | Menampilkan detail pohon secara terbatas untuk pekerja. | Kode pohon; varietas; blok/lokasi; fase; status kondisi terbaru; catatan ringkas. | Laporkan kondisi; kembali ke list. | Condition Report Form; Tree Limited List. | P0 | Tidak ada edit, delete, atau data administratif yang tidak perlu. |
| 20 | Delete Tree Confirmation Modal | Pemilik kebun | Mengonfirmasi penghapusan pohon. | Kode pohon; peringatan dampak; pilihan batal/hapus. | Batalkan; hapus/arsipkan pohon. | Tree Detail jika batal; Tree List jika berhasil. | P0 | Lebih aman pakai soft delete/arsip jika pohon sudah punya riwayat. Jangan menghapus sejarah lalu pura-pura sistemnya rapi. |
| 21 | Condition Report Form Screen | Pemilik kebun / Worker active | Mencatat kondisi terbaru pohon. | Pilihan pohon; status kondisi; gejala/catatan; tanggal; pencatat. | Simpan laporan kondisi. | Tree Detail; Tree Limited Detail; Owner Dashboard; Worker Dashboard. | P0 | Status MVP: sehat, perlu perhatian, terserang hama, terindikasi penyakit, rusak, mati. Jika tidak sehat, pohon masuk butuh perhatian. |
| 22 | Condition Report List Screen | Pemilik kebun | Melihat daftar laporan kondisi dari semua pohon. | Tanggal laporan; kode pohon; status kondisi; catatan/gejala; pencatat. | Buka detail laporan; filter status jika tersedia. | Condition Report Detail atau Tree Detail. | P0 | Berguna untuk monitoring owner. Jika waktu sangat mepet, bisa digabung ke Attention Tree List dan Tree History. |
| 23 | Attention Tree List Screen | Pemilik kebun | Menampilkan pohon dengan status tidak sehat. | Kode pohon; status terbaru; catatan/gejala terakhir; lokasi/blok; tanggal laporan. | Buka detail pohon; buat jadwal perawatan; lihat riwayat. | Tree Detail; Add Care Schedule; Tree History. | P0 | Data harus dihitung dari status kondisi terbaru, bukan dari data lama yang sudah berubah. |
| 24 | Care Schedule List Screen | Pemilik kebun | Menampilkan jadwal perawatan yang dibuat pemilik. | Tanggal jadwal; target pohon/blok; instruksi; status jadwal; pekerja terkait jika ada. | Tambah jadwal; buka detail; edit jadwal. | Add/Edit Care Schedule; Care Schedule Detail. | P0 | Untuk MVP, list lebih penting daripada calendar. Calendar masuk P2, karena manusia selalu ingin kalender sebelum datanya benar. |
| 25 | Add/Edit Care Schedule Screen | Pemilik kebun | Membuat atau mengubah jadwal perawatan. | Form tanggal; target pohon/blok; instruksi/catatan; status awal; pekerja opsional. | Simpan jadwal; batal. | Care Schedule List; Owner Dashboard. | P0 | Jadwal manual cukup untuk MVP. Recurring kompleks ditunda. Status awal default: belum dikerjakan. |
| 26 | Care Schedule Detail Screen | Pemilik kebun | Melihat detail jadwal dan status pelaksanaan. | Tanggal; target; instruksi; status; realisasi terkait; pencatat realisasi. | Edit jadwal; lihat realisasi; kembali. | Add/Edit Care Schedule; Care Activity Detail; Care Schedule List. | P0 | Owner bisa mengecek apakah jadwal sudah selesai atau tertunda. |
| 27 | Today Schedule Screen | Worker active | Menampilkan jadwal hari ini untuk pekerja. | Daftar jadwal hari ini; target; instruksi ringkas; status. | Buka detail jadwal; catat realisasi. | Worker Schedule Detail; Care Realization Form. | P0 | Empty state wajib jika tidak ada jadwal hari ini. Jangan biarkan layar kosong seperti masa depan tanpa rencana. |
| 28 | Worker Schedule Detail Screen | Worker active | Menampilkan instruksi lengkap jadwal sebelum realisasi. | Tanggal; target pohon/blok; instruksi; status; catatan owner. | Catat realisasi; kembali. | Care Realization Form; Today Schedule. | P0 | Dari screen ini pekerja harus paham apa yang harus dilakukan tanpa membuka 5 menu lain. |
| 29 | Care Realization Form Screen | Worker active / Pemilik jika diperlukan | Mencatat pelaksanaan perawatan lapangan. | Jadwal terkait; status realisasi; catatan aktivitas; target; timestamp otomatis; pencatat. | Simpan realisasi. | Worker Dashboard; Today Schedule; Tree History; Owner Activity List. | P0 | Status minimal: selesai atau tertunda. Setelah submit, status jadwal harus ikut berubah. Jika terkait pohon, masuk riwayat pohon. |
| 30 | Care Activity List Screen | Pemilik kebun | Melihat laporan realisasi aktivitas perawatan. | Daftar realisasi; tanggal; pekerja; target; status; catatan. | Buka detail aktivitas; buka pohon terkait. | Care Activity Detail; Tree Detail; Tree History. | P0 | Ini membantu owner melihat bukti aktivitas lapangan. Jangan sampai jadwal selesai tapi owner tidak bisa melihat catatannya. |
| 31 | Care Activity Detail Screen | Pemilik kebun / Worker active terbatas | Menampilkan detail realisasi perawatan. | Status realisasi; catatan; timestamp; pencatat; target pohon/blok; jadwal asal. | Buka pohon; buka riwayat; kembali. | Tree Detail; Tree History; Care Activity List. | P0 | Worker boleh melihat realisasi yang relevan. Owner melihat semua dalam farm-nya. |
| 32 | Tree History Screen | Pemilik kebun / Worker active terbatas | Menampilkan timeline riwayat pohon. | Data awal pohon; laporan kondisi; realisasi perawatan; fase/panen jika P1 aktif; tanggal; pencatat; catatan. | Buka detail item; filter jenis riwayat jika tersedia. | Tree Detail; Care Activity Detail; Condition Report Detail. | P0 | Riwayat minimal memuat data awal, laporan kondisi, dan realisasi perawatan. Jangan menimpa record lama. |
| 33 | Profile / Account Screen | Semua user | Mengelola informasi akun dan akses logout. | Nama user; email; role aktif; status membership; nama kebun jika ada. | Logout; buka status keanggotaan; buka farm profile jika owner. | Login setelah logout; Membership Status; Farm Profile. | P0 | Jangan menampilkan role sebagai pilihan edit bebas. Role berasal dari FarmMember. |
| 34 | Membership Status Screen | Worker pending / active / rejected | Menampilkan status hubungan pekerja dengan kebun. | Nama kebun; status membership; role; tanggal request/approval jika ada. | Refresh; logout; kembali ke dashboard jika active. | Join Request Status; Worker Dashboard; Rejected Status; Profile. | P0 | Bisa digabung dengan Join Request Status, tetapi berguna sebagai screen status akun pekerja. |
| 35 | Care SOP List Screen | Pemilik kebun | Menampilkan daftar SOP perawatan sebagai template jadwal. | Nama SOP; jenis aktivitas; target; instruksi ringkas; frekuensi rekomendasi. | Tambah SOP; edit; hapus; pilih untuk jadwal. | Add/Edit Care SOP; Add/Edit Care Schedule. | P1 | SOP mendukung standarisasi, tetapi jadwal manual tetap bisa jalan tanpa SOP lengkap. |
| 36 | Add/Edit Care SOP Screen | Pemilik kebun | Membuat atau mengubah SOP perawatan. | Form nama SOP; jenis aktivitas; target; instruksi; frekuensi rekomendasi; catatan. | Simpan SOP; batal. | Care SOP List. | P1 | Jangan terlalu panjang. SOP adalah template, bukan novel instruksi budidaya. |
| 37 | Growth Phase Form Screen | Pemilik kebun / Worker active jika diizinkan | Mencatat fase pertumbuhan pohon. | Pohon; fase baru; tanggal perubahan; catatan. | Simpan fase. | Tree Detail; Tree History. | P1 | Fase: awal tanam, vegetatif, berbunga, berbuah, siap panen, selesai panen. Fase berbunga dapat memicu estimasi panen. |
| 38 | Harvest List Screen | Pemilik kebun | Menampilkan catatan panen atau estimasi panen. | Kode pohon; tanggal estimasi; tanggal realisasi; jumlah buah/hasil; kualitas; status. | Buka detail; tambah catatan panen. | Harvest Form; Tree Detail; Tree History. | P1 | Jangan masuk ke modul penjualan/keuangan. Itu jurang scope creep yang pakai topeng produktivitas. |
| 39 | Harvest Form Screen | Pemilik kebun | Mencatat realisasi panen sederhana. | Pohon; tanggal panen; jumlah buah/estimasi hasil; kualitas; catatan. | Simpan catatan panen. | Harvest List; Tree Detail; Tree History. | P1 | Catatan panen masuk ke riwayat pohon. Tidak menghitung laba rugi. |
| 40 | Tree Search & Filter Component / Screen | Pemilik kebun / Worker active | Memudahkan pencarian pohon berdasarkan kode, varietas, lokasi, atau status. | Keyword pencarian; filter status; hasil pohon. | Cari; reset filter; buka detail pohon. | Tree Detail; Tree Limited Detail. | P1 | Bisa berupa komponen di Tree List, bukan screen terpisah. Tetap dicatat karena penting untuk usability saat data pohon banyak. |
| 41 | Dashboard Advanced Metrics Section | Pemilik kebun | Menampilkan metrik lanjutan setelah data P0 stabil. | Persentase pohon sehat; persentase bermasalah; progress jadwal hari ini; estimasi panen terdekat. | Buka detail metrik; buka list terkait. | Attention Tree List; Care Schedule List; Harvest List. | P1 | Ini bisa berupa section di Owner Dashboard. Jika total pohon 0, persentase harus 0%, bukan error matematika yang memalukan. |
| 42 | Calendar Schedule View Screen | Pemilik kebun / Worker active | Menampilkan jadwal dalam tampilan kalender. | Kalender bulanan/mingguan; indikator jumlah jadwal per tanggal; daftar jadwal tanggal terpilih. | Pilih tanggal; buka detail jadwal. | Care Schedule Detail; Worker Schedule Detail. | P2 | Ditunda. List jadwal sudah cukup untuk MVP. Calendar boleh datang setelah data jadwal benar. |
| 43 | Photo Attachment Picker / Preview Screen | Pemilik kebun / Worker active | Menambahkan dan melihat foto dokumentasi. | Preview foto; status upload; error upload; metadata foto. | Pilih foto; upload; hapus foto sebelum submit. | Condition Report Form; Care Realization Form; Tree History. | P2 | Foto menambah kompleksitas storage, permission, ukuran file, dan gagal upload. Untuk MVP awal, teks dulu. Sedih, tapi realistis. |
| 44 | Export Data Screen | Pemilik kebun | Mengekspor data kebun sederhana. | Pilihan data export: pohon, laporan kondisi, realisasi perawatan; format CSV. | Export; share file. | Profile; Farm Profile; Owner Dashboard. | P2 | Pastikan export hanya data farm milik owner. Ditunda sampai data utama stabil. |
| 45 | Analytics / Chart Screen | Pemilik kebun | Menampilkan grafik kondisi dan aktivitas. | Grafik kondisi pohon; tren laporan kondisi; grafik aktivitas perawatan. | Filter periode; buka data sumber. | Attention Tree List; Care Activity List; Condition Report List. | P2 | Grafik hanya berguna jika datanya benar. Kalau tidak, itu cuma lukisan abstrak berbasis bug. |
| 46 | Notification Permission / Notification Center Screen | Semua user | Mengatur atau melihat notifikasi aplikasi. | Status permission; daftar notifikasi jadwal/approval/kondisi. | Izinkan notifikasi; buka item notifikasi. | Relevant detail screen sesuai notifikasi. | P2 | Push notification ditunda karena konfigurasi dan edge case permission. Dashboard/list cukup untuk MVP. |

---

## 4. Screen Minimum untuk Demo MVP

Agar demo MVP berjalan dari awal sampai akhir, screen minimum yang harus tersedia adalah:

| Kelompok | Screen wajib |
|---|---|
| Auth dan relasi kebun | Splash / Session Check, Login, Register, Choose Farm Action, Create Farm, Farm Join Code, Join Farm, Join Request Status, Rejected Status |
| Owner | Owner Dashboard, Farm Profile, Worker Approval List, Worker Approval Detail, Tree List, Add/Edit Tree, Tree Detail, Condition Report Form, Attention Tree List, Care Schedule List, Add/Edit Care Schedule, Care Activity List, Tree History, Profile |
| Worker | Worker Dashboard, Today Schedule, Worker Schedule Detail, Care Realization Form, Tree Limited List, Tree Limited Detail, Condition Report Form, Membership Status, Profile |

---

## 5. Catatan Routing Expo Router yang Disarankan

Struktur route berikut hanya rekomendasi awal agar implementasi lebih rapi.

```txt
app/
  _layout.tsx
  index.tsx                         # Splash / session check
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

---

## 6. Catatan Implementasi Umum

1. **Gunakan route guard berdasarkan session dan FarmMember.**  
   Jangan hanya menyembunyikan tombol berdasarkan role. Query database tetap harus dibatasi berdasarkan `farm_id`, role, dan status membership.

2. **Pisahkan screen owner dan worker walaupun sebagian data mirip.**  
   Contohnya `Tree Detail` owner dan worker bisa memakai komponen yang sama, tetapi hak aksi harus berbeda.

3. **Semua screen utama wajib punya loading, error, dan empty state.**  
   Ini penting untuk screen Dashboard, Tree List, Schedule List, Worker Request List, Activity List, dan Tree History.

4. **Form lapangan harus pendek.**  
   Worker cukup memilih jadwal/pohon, status, dan catatan. Jangan membuat form pekerja terasa seperti mengisi formulir beasiswa.

5. **Dashboard tidak boleh hardcoded.**  
   Angka dashboard harus dihitung dari data aktual: pohon, kondisi terbaru, jadwal, aktivitas, dan request worker.

6. **Riwayat pohon jangan menimpa data lama.**  
   Setiap laporan kondisi, realisasi perawatan, fase, atau panen harus menjadi record baru agar timeline bisa ditelusuri.

7. **P0 harus selesai dulu sebelum P1/P2.**  
   SOP, fase, panen, grafik, foto, calendar, notification, dan export memang menarik, tetapi tidak boleh mengorbankan alur utama owner-worker, pohon, jadwal, realisasi, kondisi, dan riwayat.

---

## 7. Ringkasan Prioritas Screen

| Prioritas | Jumlah screen/komponen | Fokus |
|---|---:|---|
| P0 | 34 | Auth, relasi kebun, dashboard, data pohon, kondisi, jadwal, realisasi, riwayat, profil. |
| P1 | 7 | SOP, fase pertumbuhan, panen, search/filter, metrik dashboard lanjutan. |
| P2 | 5 | Calendar, foto, export, grafik, notifikasi. |

---

## 8. Keputusan Final

Screen inventory Avology MVP dikunci pada alur utama berikut:

1. user membuat akun dan login,
2. user membuat kebun atau mengajukan gabung kebun,
3. owner mengontrol akses pekerja,
4. owner mengelola data pohon,
5. owner membuat jadwal perawatan,
6. worker melihat jadwal dan mencatat realisasi,
7. owner atau worker melaporkan kondisi pohon,
8. sistem membentuk riwayat pohon,
9. dashboard owner dan worker menampilkan data aktual.

Dengan inventory ini, implementasi UI dapat dimulai dari screen P0 terlebih dahulu. Screen P1 dan P2 hanya masuk setelah alur P0 stabil, karena MVP yang selesai jauh lebih berguna daripada aplikasi raksasa yang hanya hidup di Figma dan penyesalan.
