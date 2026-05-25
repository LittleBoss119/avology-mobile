# USER_FLOW.md

# Avology Mobile — User Flow MVP

Dokumen ini merangkum user flow aplikasi **Avology Mobile** berdasarkan PRD dan scope MVP. Fokus flow dikunci pada dua role utama: **Pemilik Kebun** dan **Pekerja Kebun**. Tujuan utamanya bukan bikin aplikasi serasa pesawat tempur dengan 47 tombol, tapi membuat alur MVP yang benar-benar bisa dipakai: akun, relasi kebun, data pohon, jadwal, realisasi aktivitas, laporan kondisi, riwayat pohon, dan dashboard monitoring.

---

## 1. Prinsip User Flow

User flow Avology mengikuti prinsip berikut:

1. **Tree-centered**  
   Data pohon menjadi pusat sistem. Jadwal, realisasi aktivitas, laporan kondisi, dan riwayat harus kembali ke pohon atau minimal blok/lokasi.

2. **Field-friendly**  
   Flow pekerja harus pendek, jelas, dan minim form panjang karena pekerja lapangan tidak sedang ikut ujian psikotes tiap kali mau mencatat perawatan.

3. **Owner-controlled**  
   Pemilik memiliki kendali atas kebun, data pohon, jadwal, approval pekerja, dan monitoring.

4. **Manual but structured**  
   Semua input tetap manual, tetapi tersimpan rapi dan dapat ditelusuri kembali.

5. **Monitoring-first**  
   Dashboard dan riwayat harus memakai data aktual, bukan angka hiasan yang terlihat pintar sampai disentuh sedikit.

---

## 2. Role dan Status Akses

| Role / Status | Kondisi | Hak Akses Utama |
|---|---|---|
| Pengguna umum | Sudah register/login, belum punya relasi kebun | Memilih buat kebun atau gabung kebun |
| Pemilik kebun | FarmMember role `owner`, status `active` | Mengelola kebun, join code, pekerja, pohon, jadwal, laporan, riwayat, dashboard |
| Pekerja pending | FarmMember role `worker`, status `pending` | Hanya melihat status pengajuan |
| Pekerja active | FarmMember role `worker`, status `active` | Melihat jadwal, mencatat realisasi, melaporkan kondisi, melihat data pohon terbatas |
| Pekerja rejected | FarmMember role `worker`, status `rejected` | Tidak dapat mengakses data kebun |

Catatan penting: role tidak dipilih bebas saat register. Role ditentukan oleh relasi user dengan kebun melalui data membership. Kalau role bisa dipilih sendiri, selamat, aplikasinya berubah jadi undangan terbuka untuk kebocoran akses.

---

## 3. Flow Utama Pemilik Kebun

### 3.1 Flow Awal Pemilik Baru

1. Pemilik membuka aplikasi.
2. Pemilik register akun.
3. Pemilik login.
4. Sistem memeriksa apakah user sudah punya relasi kebun.
5. Jika belum punya relasi, sistem menampilkan halaman **Pilih Aksi Kebun**.
6. Pemilik memilih **Buat Kebun**.
7. Pemilik mengisi data kebun:
   - nama kebun,
   - lokasi,
   - luas lahan,
   - komoditas utama.
8. Sistem menyimpan data kebun.
9. Sistem membuat join code unik.
10. Sistem membuat relasi user sebagai `owner active`.
11. Pemilik diarahkan ke **Dashboard Pemilik**.

### 3.2 Flow Operasional Harian Pemilik

1. Pemilik login.
2. Sistem mengarahkan ke **Dashboard Pemilik**.
3. Pemilik melihat ringkasan:
   - total pohon,
   - jumlah pohon sehat,
   - jumlah pohon bermasalah,
   - jadwal perawatan hari ini,
   - request pekerja pending,
   - daftar pohon butuh perhatian.
4. Pemilik dapat memilih aksi utama:
   - mengelola data pohon,
   - membuat jadwal perawatan,
   - melihat permintaan pekerja,
   - melihat laporan realisasi aktivitas,
   - melihat laporan kondisi pohon,
   - membuka riwayat pohon.
5. Setiap perubahan data memperbarui dashboard sesuai data aktual.

### 3.3 Flow Approval Pekerja

1. Pemilik membuka dashboard atau menu **Permintaan Bergabung**.
2. Sistem menampilkan daftar request pekerja dengan status `pending`.
3. Pemilik membuka detail request.
4. Pemilik memilih:
   - **Approve**, atau
   - **Reject**.
5. Jika approve:
   - status FarmMember pekerja berubah menjadi `active`,
   - pekerja dapat mengakses dashboard pekerja.
6. Jika reject:
   - status FarmMember pekerja berubah menjadi `rejected`,
   - pekerja tidak dapat mengakses data kebun.

### 3.4 Flow Monitoring Pemilik

1. Pemilik membuka dashboard.
2. Pemilik melihat pohon bermasalah atau jadwal yang perlu dicek.
3. Pemilik membuka detail pohon atau laporan terkait.
4. Pemilik melihat riwayat kronologis pohon.
5. Pemilik mengevaluasi kondisi kebun dari data aktual:
   - apakah status kondisi memburuk,
   - apakah perawatan sudah dilakukan,
   - apakah ada jadwal tertunda,
   - apakah pohon tertentu butuh perhatian.

---

## 4. Flow Utama Pekerja Kebun

### 4.1 Flow Pekerja Gabung Kebun

1. Pekerja membuka aplikasi.
2. Pekerja register akun.
3. Pekerja login.
4. Sistem memeriksa relasi kebun.
5. Jika belum punya relasi, sistem menampilkan halaman **Pilih Aksi Kebun**.
6. Pekerja memilih **Gabung Kebun**.
7. Pekerja memasukkan join code dari pemilik.
8. Sistem memvalidasi join code.
9. Jika kode valid:
   - sistem membuat request FarmMember dengan role `worker` dan status `pending`,
   - pekerja diarahkan ke halaman status pengajuan.
10. Jika kode tidak valid:
   - sistem menampilkan pesan error,
   - pekerja dapat memperbaiki kode.
11. Setelah pemilik approve, status pekerja berubah menjadi `active`.
12. Pekerja diarahkan ke **Dashboard Pekerja**.

### 4.2 Flow Kerja Harian Pekerja Active

1. Pekerja login.
2. Sistem memeriksa status membership.
3. Jika status `active`, sistem membuka **Dashboard Pekerja**.
4. Pekerja melihat:
   - jadwal hari ini,
   - jumlah tugas belum dikerjakan,
   - jumlah tugas selesai,
   - shortcut realisasi perawatan,
   - shortcut laporan kondisi pohon.
5. Pekerja membuka detail jadwal.
6. Pekerja membaca instruksi perawatan.
7. Pekerja mencatat realisasi:
   - status `selesai` atau `tertunda`,
   - catatan aktivitas,
   - target pohon atau blok jika diperlukan.
8. Sistem menyimpan realisasi dengan timestamp dan user pencatat.
9. Sistem memperbarui status jadwal.
10. Jika realisasi terkait pohon, data masuk ke riwayat pohon.
11. Jika menemukan masalah pada pohon, pekerja membuka form laporan kondisi.
12. Pekerja memilih pohon, memilih status kondisi, dan menulis gejala/catatan.
13. Sistem memperbarui status kondisi terbaru pohon dan memasukkannya ke riwayat.

---

## 5. Flow Autentikasi

### 5.1 Register

1. User membuka halaman register.
2. User mengisi email, password, dan data dasar profil.
3. Sistem memvalidasi input.
4. Jika email sudah digunakan atau input tidak valid, sistem menampilkan pesan error.
5. Jika valid, sistem membuat akun.
6. Sistem membuat data profil.
7. User diarahkan ke pemeriksaan relasi kebun.

### 5.2 Login

1. User membuka halaman login.
2. User mengisi email dan password.
3. Sistem memvalidasi kredensial.
4. Jika salah, sistem menampilkan pesan error.
5. Jika benar, sistem menyimpan session.
6. Sistem memeriksa relasi user dengan kebun.
7. Sistem melakukan redirect:
   - tidak punya relasi → halaman pilih aksi kebun,
   - owner active → dashboard pemilik,
   - worker pending → halaman status pengajuan,
   - worker active → dashboard pekerja,
   - worker rejected → halaman status ditolak.

### 5.3 Logout

1. User membuka profil atau menu akun.
2. User memilih logout.
3. Sistem menghapus session.
4. User diarahkan ke halaman login.

---

## 6. Flow Pengelolaan Data Pohon

### 6.1 Akses Data Pohon

1. Pemilik membuka menu **Data Pohon**.
2. Sistem menampilkan daftar pohon milik kebun tersebut.
3. Pemilik dapat melihat empty state jika belum ada pohon.
4. Pekerja active dapat membuka daftar/detail pohon secara terbatas.
5. Pekerja tidak dapat menambah, mengedit, atau menghapus data pohon.

### 6.2 Tambah Pohon

1. Pemilik memilih tombol **Tambah Pohon**.
2. Sistem menampilkan form data pohon.
3. Pemilik mengisi:
   - kode pohon,
   - varietas,
   - tanggal tanam,
   - blok/lokasi,
   - fase saat ini,
   - status kondisi saat ini,
   - catatan awal.
4. Sistem memvalidasi input.
5. Jika kode pohon kosong atau duplikat dalam satu kebun, sistem menampilkan error.
6. Jika valid, sistem menyimpan data pohon.
7. Sistem menghitung umur tanaman otomatis dari tanggal tanam.
8. Pohon muncul di daftar pohon.
9. Sistem membuat catatan awal untuk riwayat pohon.

### 6.3 Edit Pohon

1. Pemilik membuka detail pohon.
2. Pemilik memilih **Edit**.
3. Sistem menampilkan form dengan data lama.
4. Pemilik mengubah data.
5. Sistem memvalidasi input.
6. Jika valid, sistem menyimpan perubahan.
7. Sistem memperbarui detail dan daftar pohon.

### 6.4 Hapus Pohon

1. Pemilik membuka detail pohon.
2. Pemilik memilih **Hapus**.
3. Sistem menampilkan dialog konfirmasi.
4. Jika batal, sistem kembali ke detail pohon.
5. Jika konfirmasi, sistem menghapus atau menonaktifkan data pohon sesuai strategi implementasi.
6. Sistem kembali ke daftar pohon.

Catatan implementasi yang disarankan: untuk pohon yang sudah punya riwayat, lebih aman memakai soft delete atau status arsip daripada hard delete. Menghapus pohon beserta riwayatnya itu seperti membakar buku catatan lalu bertanya kenapa datanya hilang.

---

## 7. Flow Laporan Aktivitas

Dalam MVP, laporan aktivitas mencakup dua jalur utama:

1. **Realisasi perawatan** dari jadwal yang dibuat owner.
2. **Laporan kondisi pohon** ketika user menemukan kondisi tertentu pada pohon.

### 7.1 Flow Realisasi Perawatan

1. Owner membuat jadwal perawatan.
2. Jadwal memiliki:
   - tanggal,
   - target pohon atau blok,
   - instruksi/catatan,
   - status awal `belum_dikerjakan`.
3. Pekerja active membuka dashboard atau menu jadwal.
4. Sistem menampilkan jadwal hari ini dan jadwal relevan.
5. Pekerja membuka detail jadwal.
6. Pekerja membaca instruksi.
7. Pekerja memilih **Catat Realisasi**.
8. Pekerja memilih status:
   - `selesai`, atau
   - `tertunda`.
9. Pekerja mengisi catatan aktivitas.
10. Sistem menyimpan realisasi ke data aktivitas.
11. Sistem menyimpan timestamp dan user pencatat.
12. Sistem memperbarui status jadwal.
13. Jika jadwal terkait pohon, sistem menambahkan item ke riwayat pohon.
14. Owner dapat melihat laporan realisasi dari menu aktivitas atau riwayat pohon.

### 7.2 Flow Laporan Kondisi Pohon

1. User dengan akses membuka data pohon.
2. User memilih pohon.
3. User memilih **Laporkan Kondisi**.
4. User memilih status kondisi:
   - sehat,
   - perlu perhatian,
   - terserang hama,
   - terindikasi penyakit,
   - rusak,
   - mati.
5. User mengisi gejala atau catatan.
6. Sistem menyimpan laporan kondisi.
7. Sistem memperbarui status kondisi terbaru pada pohon.
8. Jika status selain sehat, pohon masuk daftar **Butuh Perhatian**.
9. Laporan kondisi masuk ke riwayat pohon.
10. Dashboard owner diperbarui berdasarkan data kondisi terbaru.

---

## 8. Flow Riwayat Pohon

### 8.1 Sumber Data Riwayat

Riwayat pohon minimal berasal dari:

1. data awal pohon,
2. laporan kondisi pohon,
3. realisasi perawatan.

Jika fitur P1/P2 sudah masuk, riwayat dapat diperluas dengan:

1. fase pertumbuhan,
2. estimasi panen,
3. catatan panen,
4. dokumentasi foto.

### 8.2 Alur Melihat Riwayat

1. Pemilik membuka menu **Data Pohon**.
2. Pemilik memilih salah satu pohon.
3. Sistem menampilkan detail pohon.
4. Pemilik memilih tab atau tombol **Riwayat**.
5. Sistem mengambil semua record terkait pohon tersebut.
6. Sistem menggabungkan record menjadi timeline kronologis.
7. Sistem menampilkan item terbaru paling mudah ditemukan.
8. Pemilik membuka detail item jika butuh informasi lebih lengkap.

### 8.3 Aturan Riwayat

1. Riwayat tidak boleh menimpa data lama.
2. Setiap aktivitas penting harus menjadi record baru.
3. Setiap item riwayat minimal menampilkan:
   - jenis catatan,
   - tanggal,
   - pencatat,
   - ringkasan catatan.
4. Riwayat hanya menampilkan data dari pohon yang dipilih.
5. Jika belum ada riwayat selain data awal, tampilkan empty state yang jelas.

---

## 9. Versi Mermaid Flowchart

### 9.1 Flow Autentikasi dan Redirect Role

```mermaid
flowchart TD
    A([Mulai]) --> B[Buka aplikasi]
    B --> C{Ada session aktif?}
    C -- Tidak --> D[Login atau Register]
    D --> E[Validasi akun]
    E --> F{Valid?}
    F -- Tidak --> G[Tampilkan pesan error]
    G --> D
    F -- Ya --> H[Simpan session]
    C -- Ya --> I[Periksa relasi kebun]
    H --> I
    I --> J{Status relasi user?}
    J -- Tidak ada relasi --> K[Halaman Pilih Aksi Kebun]
    J -- Owner active --> L[Dashboard Pemilik]
    J -- Worker pending --> M[Status Pengajuan]
    J -- Worker active --> N[Dashboard Pekerja]
    J -- Worker rejected --> O[Status Ditolak]
    K --> P{Pilih aksi}
    P -- Buat kebun --> Q[Form Buat Kebun]
    Q --> R[Simpan kebun dan buat join code]
    R --> S[Set user sebagai owner active]
    S --> L
    P -- Gabung kebun --> T[Form Join Code]
    T --> U{Join code valid?}
    U -- Tidak --> V[Tampilkan error kode]
    V --> T
    U -- Ya --> W[Buat request worker pending]
    W --> M
```

### 9.2 Flow Utama Pemilik

```mermaid
flowchart TD
    A([Mulai]) --> B[Login sebagai owner]
    B --> C[Dashboard Pemilik]
    C --> D{Pilih aktivitas}
    D -- Kelola pohon --> E[Data Pohon]
    E --> F[Tambah Edit Hapus Detail Pohon]
    F --> C
    D -- Buat jadwal --> G[Form Jadwal Perawatan]
    G --> H[Simpan jadwal]
    H --> C
    D -- Approval pekerja --> I[Daftar Request Pending]
    I --> J{Keputusan owner}
    J -- Approve --> K[Worker menjadi active]
    J -- Reject --> L[Worker menjadi rejected]
    K --> C
    L --> C
    D -- Monitoring kondisi --> M[Daftar Pohon Butuh Perhatian]
    M --> N[Detail Pohon]
    N --> O[Riwayat Pohon]
    O --> C
    D -- Lihat aktivitas --> P[Laporan Realisasi Perawatan]
    P --> C
```

### 9.3 Flow Utama Pekerja

```mermaid
flowchart TD
    A([Mulai]) --> B[Login sebagai worker]
    B --> C{Status membership}
    C -- Pending --> D[Halaman Status Pengajuan]
    C -- Rejected --> E[Halaman Status Ditolak]
    C -- Active --> F[Dashboard Pekerja]
    F --> G{Pilih aktivitas}
    G -- Lihat jadwal --> H[Jadwal Hari Ini]
    H --> I[Detail Jadwal]
    I --> J[Catat Realisasi]
    J --> K[Pilih status selesai atau tertunda]
    K --> L[Isi catatan aktivitas]
    L --> M[Simpan realisasi]
    M --> N[Update status jadwal]
    N --> O[Masuk riwayat pohon jika terkait pohon]
    O --> F
    G -- Lapor kondisi --> P[Pilih Pohon]
    P --> Q[Form Laporan Kondisi]
    Q --> R[Simpan laporan kondisi]
    R --> S[Update status kondisi pohon]
    S --> T[Masuk riwayat pohon]
    T --> F
    G -- Lihat data pohon --> U[Data Pohon Terbatas]
    U --> V[Detail Pohon Terbatas]
    V --> F
```

### 9.4 Flow Pengelolaan Data Pohon

```mermaid
flowchart TD
    A([Mulai]) --> B[Owner membuka Data Pohon]
    B --> C[Sistem menampilkan daftar pohon]
    C --> D{Pilih aksi}
    D -- Tambah --> E[Form Tambah Pohon]
    E --> F[Validasi data pohon]
    F --> G{Data valid?}
    G -- Tidak --> H[Tampilkan error]
    H --> E
    G -- Ya --> I[Simpan data pohon]
    I --> J[Buat catatan awal riwayat]
    J --> C
    D -- Edit --> K[Pilih pohon]
    K --> L[Form Edit Pohon]
    L --> M[Validasi perubahan]
    M --> N{Data valid?}
    N -- Tidak --> O[Tampilkan error]
    O --> L
    N -- Ya --> P[Simpan perubahan]
    P --> C
    D -- Hapus --> Q[Pilih pohon]
    Q --> R[Konfirmasi hapus]
    R --> S{Dikonfirmasi?}
    S -- Tidak --> C
    S -- Ya --> T[Hapus atau arsipkan pohon]
    T --> C
    D -- Detail --> U[Buka Detail Pohon]
    U --> V[Lihat informasi dasar dan status terbaru]
    V --> W[Buka Riwayat Pohon]
```

### 9.5 Flow Realisasi Perawatan

```mermaid
flowchart TD
    A([Mulai]) --> B[Owner membuat jadwal perawatan]
    B --> C[Jadwal tersimpan dengan status belum dikerjakan]
    C --> D[Worker active membuka dashboard]
    D --> E[Sistem menampilkan jadwal relevan]
    E --> F[Worker memilih jadwal]
    F --> G[Worker membuka detail instruksi]
    G --> H[Worker memilih Catat Realisasi]
    H --> I[Pilih status selesai atau tertunda]
    I --> J[Isi catatan aktivitas]
    J --> K[Simpan realisasi]
    K --> L[Simpan timestamp dan user pencatat]
    L --> M[Update status jadwal]
    M --> N{Terkait pohon?}
    N -- Ya --> O[Tambahkan ke riwayat pohon]
    N -- Tidak --> P[Simpan sebagai aktivitas blok atau umum]
    O --> Q[Owner melihat laporan aktivitas]
    P --> Q
    Q --> R([Selesai])
```

### 9.6 Flow Laporan Kondisi Pohon

```mermaid
flowchart TD
    A([Mulai]) --> B[User membuka Data Pohon]
    B --> C[Pilih pohon]
    C --> D[Pilih Laporkan Kondisi]
    D --> E[Pilih status kondisi]
    E --> F[Isi gejala atau catatan]
    F --> G[Validasi form]
    G --> H{Data valid?}
    H -- Tidak --> I[Tampilkan error]
    I --> F
    H -- Ya --> J[Simpan laporan kondisi]
    J --> K[Update status kondisi terbaru pohon]
    K --> L{Status sehat?}
    L -- Ya --> M[Pohon tetap normal]
    L -- Tidak --> N[Tandai sebagai butuh perhatian]
    M --> O[Tambahkan ke riwayat pohon]
    N --> O
    O --> P[Update dashboard owner]
    P --> Q([Selesai])
```

### 9.7 Flow Riwayat Pohon

```mermaid
flowchart TD
    A([Mulai]) --> B[User membuka Detail Pohon]
    B --> C[Pilih menu Riwayat]
    C --> D[Ambil data awal pohon]
    D --> E[Ambil laporan kondisi]
    E --> F[Ambil realisasi perawatan]
    F --> G{Ada data P1 atau P2?}
    G -- Ya --> H[Ambil fase panen atau foto jika tersedia]
    G -- Tidak --> I[Gunakan data MVP dasar]
    H --> J[Gabungkan semua record]
    I --> J
    J --> K[Urutkan secara kronologis]
    K --> L{Riwayat kosong?}
    L -- Ya --> M[Tampilkan empty state]
    L -- Tidak --> N[Tampilkan timeline riwayat]
    N --> O[User membuka detail item riwayat]
    M --> P([Selesai])
    O --> P
```

---

## 10. Catatan Edge Case

| Edge Case | Dampak | Penanganan Flow |
|---|---|---|
| User login tetapi belum punya relasi kebun | User tidak punya dashboard yang valid | Redirect ke halaman Pilih Aksi Kebun |
| Join code salah | Worker tidak bisa mengajukan akses | Tampilkan error dan tetap di form join code |
| Worker mengajukan kode yang sama dua kali | Data FarmMember duplikat | Blok request baru dan tampilkan status request lama |
| Worker pending mencoba akses dashboard active | Role leakage | Redirect ke halaman Status Pengajuan |
| Worker rejected mencoba akses data kebun | Akses tidak sah | Redirect ke halaman Status Ditolak |
| Worker membuka data pohon dari kebun lain | Kebocoran data | Batasi query berdasarkan farm_id dan RLS |
| Owner menghapus pohon yang sudah punya riwayat | Riwayat bisa hilang | Gunakan soft delete/arsip, bukan hard delete langsung |
| Kode pohon duplikat dalam satu kebun | Data pohon rancu | Validasi kode pohon unik per farm_id |
| Jadwal dibuat tanpa target pohon | Riwayat pohon tidak bisa diisi | Simpan sebagai jadwal blok/umum, jangan paksa masuk riwayat pohon |
| Jadwal hari ini kosong | Dashboard terlihat kosong | Tampilkan empty state dan shortcut aksi relevan |
| Dashboard dibuka saat belum ada pohon | Pembagian persentase bisa error | Tampilkan total 0 dan persentase 0% |
| Laporan kondisi status `mati` | Pohon masih punya riwayat lama | Status mati tetap tampil, riwayat tetap bisa dibuka |
| Realisasi disimpan dua kali | Aktivitas ganda | Cegah submit berulang dengan loading state dan idempotency sederhana |
| Koneksi lambat saat simpan data | User bingung apakah data tersimpan | Tampilkan loading, error retry, dan jangan clear form sebelum sukses |
| Session expired | User tiba-tiba tidak punya akses | Redirect ke login dan minta login ulang |
| Owner tidak punya worker | Jadwal tetap bisa dibuat | Jadwal dapat dibiarkan umum atau dikerjakan owner jika diperlukan |
| Worker active belum punya jadwal | Tidak ada pekerjaan tampil | Dashboard menampilkan empty state jadwal hari ini |
| Riwayat pohon belum punya aktivitas | Timeline terlihat kosong | Tampilkan data awal pohon sebagai item pertama |
| Status kondisi berubah dari bermasalah ke sehat | Dashboard harus ikut berubah | Dashboard dihitung dari status kondisi terbaru |
| Foto dokumentasi gagal upload | Tidak boleh menggagalkan data utama | Simpan data teks dulu; foto masuk fitur lanjutan/nice-to-have |

---

## 11. Ringkasan Flow MVP End-to-End

### 11.1 Demo Flow Pemilik

1. Owner register dan login.
2. Owner membuat kebun.
3. Sistem menghasilkan join code.
4. Owner masuk dashboard.
5. Owner menambahkan data pohon.
6. Owner membuat jadwal perawatan.
7. Worker mengajukan gabung kebun.
8. Owner approve worker.
9. Worker mencatat realisasi perawatan.
10. Worker melaporkan kondisi pohon.
11. Owner melihat laporan, riwayat pohon, dan dashboard yang sudah berubah sesuai data aktual.

### 11.2 Demo Flow Pekerja

1. Worker register dan login.
2. Worker memilih gabung kebun.
3. Worker memasukkan join code.
4. Worker melihat status pending.
5. Setelah disetujui, worker masuk dashboard.
6. Worker melihat jadwal hari ini.
7. Worker membuka detail jadwal.
8. Worker mencatat realisasi perawatan.
9. Worker melaporkan kondisi pohon.
10. Data aktivitas dan kondisi masuk ke riwayat pohon.

---

## 12. Keputusan Flow Final

User flow Avology MVP dikunci pada alur inti berikut:

1. autentikasi dan relasi kebun,
2. pemilik membuat dan mengontrol kebun,
3. pekerja bergabung melalui join code,
4. pemilik mengelola data pohon,
5. pemilik membuat jadwal perawatan,
6. pekerja mencatat realisasi aktivitas,
7. pemilik atau pekerja melaporkan kondisi pohon,
8. sistem menyimpan semua catatan penting ke riwayat pohon,
9. dashboard menampilkan data aktual untuk monitoring.

Dengan flow ini, Avology tidak melebar menjadi aplikasi serba bisa yang akhirnya tidak bisa apa-apa. MVP tetap fokus pada pencatatan budidaya alpukat berbasis pohon, relasi owner-worker, aktivitas lapangan, dan monitoring dasar.
