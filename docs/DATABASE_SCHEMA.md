# DATABASE_SCHEMA.md

# Avology Mobile — Database Schema Supabase/PostgreSQL MVP

Dokumen ini berisi rancangan schema database untuk MVP **Avology Mobile** menggunakan **Supabase Auth + PostgreSQL**. Fokus schema ini adalah alur inti: auth profile, role owner/worker, farm/kebun, join code, farm member, data pohon, kondisi pohon, SOP/jadwal perawatan, tugas pekerja, laporan aktivitas, dan riwayat pohon. Karena manusia rupanya suka membuat sistem akses lalu lupa menguncinya, bagian RLS dibuat sejak awal, bukan sebagai tambalan panik menjelang demo.

---

## 1. Prinsip Desain Schema

1. **Supabase Auth menjadi sumber akun utama.**  
   Tabel `profiles` hanya menyimpan data profil tambahan dan memakai `auth.users.id` sebagai primary key.

2. **Role tidak disimpan langsung di user.**  
   Role ditentukan oleh tabel `farm_members`, karena satu user baru bisa menjadi owner atau worker setelah punya relasi dengan kebun.

3. **Farm/kebun menjadi batas akses data.**  
   Hampir semua tabel operasional menyimpan `farm_id` agar query dan RLS dapat dibatasi per kebun.

4. **Pohon menjadi pusat data budidaya.**  
   Kondisi, aktivitas perawatan, fase pertumbuhan, dan panen dapat ditelusuri kembali ke `trees`.

5. **Riwayat pohon tidak dibuat sebagai tabel duplikat.**  
   Riwayat dibentuk melalui view `tree_history_events` dari data awal pohon, laporan kondisi, realisasi perawatan, fase pertumbuhan, dan panen.

6. **Tugas pekerja dipisahkan dari jadwal.**  
   `care_schedules` adalah rencana/jadwal, sedangkan `care_tasks` adalah instance tugas yang dilihat pekerja. Untuk MVP, satu jadwal biasanya menghasilkan satu tugas. Ini sengaja dibuat lebih waras daripada menjejalkan semua status ke satu tabel lalu menangis saat butuh recurring schedule.

---

## 2. Daftar Tabel dan View

| No | Nama | Jenis | Prioritas | Fungsi |
|---:|---|---|---|---|
| 1 | `profiles` | Table | P0 | Menyimpan profil user dari Supabase Auth. |
| 2 | `farms` | Table | P0 | Menyimpan data kebun dan join code unik. |
| 3 | `farm_members` | Table | P0 | Menghubungkan user dengan farm, role, dan status membership. |
| 4 | `trees` | Table | P0 | Menyimpan data pohon alpukat. |
| 5 | `tree_condition_records` | Table | P0 | Menyimpan catatan kondisi pohon. |
| 6 | `care_sops` | Table | P1/P0-ready | Menyimpan SOP/template perawatan. |
| 7 | `care_schedules` | Table | P0 | Menyimpan jadwal/rencana perawatan. |
| 8 | `care_tasks` | Table | P0 | Menyimpan tugas pekerja yang berasal dari jadwal. |
| 9 | `care_activities` | Table | P0 | Menyimpan laporan aktivitas/realisasi perawatan. |
| 10 | `growth_phase_records` | Table | P1/P0-ready | Menyimpan catatan fase pertumbuhan pohon. |
| 11 | `harvest_records` | Table | P1/P0-ready | Menyimpan estimasi atau realisasi panen sederhana. |
| 12 | `tree_history_events` | View | P0 | View timeline riwayat pohon dari beberapa tabel sumber. |

Catatan: `photo_attachments` sengaja tidak dimasukkan ke SQL utama karena upload foto masuk nice-to-have/P2. Database dulu dibuat bernapas normal, baru nanti diberi aksesori.

---

## 3. Enum Types

| Enum | Nilai |
|---|---|
| `app_role` | `owner`, `worker` |
| `membership_status` | `pending`, `active`, `rejected` |
| `tree_condition_status` | `sehat`, `perlu_perhatian`, `terserang_hama`, `terindikasi_penyakit`, `rusak`, `mati` |
| `growth_phase` | `awal_tanam`, `vegetatif`, `berbunga`, `berbuah`, `siap_panen`, `selesai_panen` |
| `care_activity_type` | `penyiraman`, `pemupukan`, `pemangkasan`, `sanitasi_lahan`, `pengendalian_hama`, `pengendalian_penyakit`, `lainnya` |
| `care_target_type` | `farm`, `block`, `tree` |
| `schedule_status` | `active`, `cancelled` |
| `task_status` | `belum_dikerjakan`, `selesai`, `tertunda`, `dibatalkan` |
| `activity_realization_status` | `selesai`, `tertunda` |
| `harvest_record_type` | `estimasi`, `realisasi` |

---

## 4. Detail Tabel

## 4.1 `profiles`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK, FK → `auth.users.id` | ID user dari Supabase Auth. |
| `full_name` | `text` |  | Nama user. |
| `email` | `citext` | Unique | Email user. |
| `phone` | `text` |  | Nomor telepon opsional. |
| `avatar_url` | `text` |  | URL avatar opsional. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |

## 4.2 `farms`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID kebun. |
| `owner_id` | `uuid` | FK → `profiles.id` | Pemilik utama kebun. |
| `name` | `text` |  | Nama kebun. |
| `location` | `text` |  | Lokasi kebun. |
| `land_area_m2` | `numeric(12,2)` |  | Luas lahan dalam meter persegi. |
| `main_commodity` | `text` |  | Komoditas utama, default `Alpukat`. |
| `join_code` | `text` | Unique | Kode unik untuk worker join. |
| `join_code_active` | `boolean` |  | Status aktif join code. |
| `created_by` | `uuid` | FK → `profiles.id` | Pembuat data. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |
| `deleted_at` | `timestamptz` |  | Soft delete. |

## 4.3 `farm_members`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID membership. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `user_id` | `uuid` | FK → `profiles.id` | User terkait. |
| `role` | `app_role` |  | `owner` atau `worker`. |
| `status` | `membership_status` |  | `pending`, `active`, atau `rejected`. |
| `requested_at` | `timestamptz` |  | Waktu pengajuan. |
| `approved_at` | `timestamptz` |  | Waktu disetujui. |
| `rejected_at` | `timestamptz` |  | Waktu ditolak. |
| `approved_by` | `uuid` | FK → `profiles.id` | Owner yang menyetujui. |
| `rejected_by` | `uuid` | FK → `profiles.id` | Owner yang menolak. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |

Constraint penting:

- Unique `(farm_id, user_id)` agar user tidak double request ke kebun yang sama.
- Partial unique active owner per farm.
- Partial unique open membership per user untuk menjaga MVP single-kebun.

## 4.4 `trees`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID pohon. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun pemilik pohon. |
| `code` | `text` | Unique per farm | Kode pohon. |
| `variety` | `text` |  | Varietas, misalnya Miki atau Aligator. |
| `planted_at` | `date` |  | Tanggal tanam. |
| `block_name` | `text` |  | Blok/lokasi sederhana. |
| `location_note` | `text` |  | Catatan lokasi opsional. |
| `current_growth_phase` | `growth_phase` |  | Fase terbaru. |
| `current_condition` | `tree_condition_status` |  | Kondisi terbaru. |
| `last_note` | `text` |  | Catatan terakhir. |
| `is_archived` | `boolean` |  | Status arsip. |
| `created_by` | `uuid` | FK → `profiles.id` | Pembuat data. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |
| `deleted_at` | `timestamptz` |  | Soft delete. |

## 4.5 `tree_condition_records`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID laporan kondisi. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `tree_id` | `uuid` | FK → `trees.id` | Pohon terkait. |
| `condition_status` | `tree_condition_status` |  | Status kondisi. |
| `symptoms` | `text` |  | Gejala. |
| `notes` | `text` |  | Catatan tambahan. |
| `reported_by` | `uuid` | FK → `profiles.id` | Pelapor. |
| `reported_at` | `timestamptz` |  | Waktu laporan. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |

Trigger: insert record kondisi otomatis memperbarui `trees.current_condition` dan `trees.last_note`.

## 4.6 `care_sops`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID SOP. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `name` | `text` |  | Nama SOP. |
| `activity_type` | `care_activity_type` |  | Jenis aktivitas. |
| `target_type` | `care_target_type` |  | Target default SOP. |
| `recommended_frequency` | `text` |  | Frekuensi rekomendasi. |
| `instructions` | `text` |  | Instruksi SOP. |
| `notes` | `text` |  | Catatan. |
| `created_by` | `uuid` | FK → `profiles.id` | Pembuat. |
| `updated_by` | `uuid` | FK → `profiles.id` | Pengubah terakhir. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |
| `deleted_at` | `timestamptz` |  | Soft delete. |

## 4.7 `care_schedules`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID jadwal. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `sop_id` | `uuid` | FK → `care_sops.id` | SOP opsional. |
| `title` | `text` |  | Judul jadwal. |
| `activity_type` | `care_activity_type` |  | Jenis aktivitas. |
| `target_type` | `care_target_type` |  | Target: farm, block, atau tree. |
| `target_tree_id` | `uuid` | FK → `trees.id` | Target pohon jika ada. |
| `target_block_name` | `text` |  | Target blok jika ada. |
| `scheduled_date` | `date` |  | Tanggal jadwal. |
| `due_time` | `time` |  | Jam opsional. |
| `is_recurring` | `boolean` |  | Penanda jadwal berulang. |
| `frequency_rule` | `text` |  | Aturan frekuensi opsional. |
| `instructions` | `text` |  | Instruksi. |
| `assigned_to` | `uuid` | FK → `profiles.id` | Worker tertentu, opsional. |
| `status` | `schedule_status` |  | Status jadwal. |
| `created_by` | `uuid` | FK → `profiles.id` | Owner pembuat. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |
| `deleted_at` | `timestamptz` |  | Soft delete. |

## 4.8 `care_tasks`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID tugas. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `schedule_id` | `uuid` | FK → `care_schedules.id` | Jadwal sumber. |
| `title` | `text` |  | Judul tugas. |
| `activity_type` | `care_activity_type` |  | Jenis aktivitas. |
| `target_type` | `care_target_type` |  | Target tugas. |
| `target_tree_id` | `uuid` | FK → `trees.id` | Target pohon jika ada. |
| `target_block_name` | `text` |  | Target blok jika ada. |
| `task_date` | `date` |  | Tanggal tugas. |
| `due_time` | `time` |  | Jam opsional. |
| `assigned_to` | `uuid` | FK → `profiles.id` | Worker penerima tugas, nullable untuk tugas umum. |
| `status` | `task_status` |  | Status tugas. |
| `instructions` | `text` |  | Instruksi tugas. |
| `created_by` | `uuid` | FK → `profiles.id` | Pembuat. |
| `completed_at` | `timestamptz` |  | Waktu selesai. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |
| `deleted_at` | `timestamptz` |  | Soft delete. |

## 4.9 `care_activities`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID laporan aktivitas. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `task_id` | `uuid` | FK → `care_tasks.id` | Tugas terkait. |
| `tree_id` | `uuid` | FK → `trees.id` | Pohon terkait jika target tree. |
| `target_type` | `care_target_type` |  | Target aktivitas. |
| `target_block_name` | `text` |  | Blok terkait. |
| `activity_type` | `care_activity_type` |  | Jenis aktivitas. |
| `realization_status` | `activity_realization_status` |  | Selesai atau tertunda. |
| `notes` | `text` |  | Catatan realisasi. |
| `reported_by` | `uuid` | FK → `profiles.id` | Pelapor. |
| `reported_at` | `timestamptz` |  | Waktu laporan. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |
| `deleted_at` | `timestamptz` |  | Soft delete. |

Trigger: insert laporan aktivitas otomatis memperbarui `care_tasks.status`.

## 4.10 `growth_phase_records`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID record fase. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `tree_id` | `uuid` | FK → `trees.id` | Pohon terkait. |
| `phase` | `growth_phase` |  | Fase baru. |
| `phase_date` | `date` |  | Tanggal fase. |
| `notes` | `text` |  | Catatan fase. |
| `recorded_by` | `uuid` | FK → `profiles.id` | Pencatat. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |

Trigger: insert fase otomatis memperbarui `trees.current_growth_phase`; jika fase `berbunga`, sistem membuat estimasi panen +6 bulan.

## 4.11 `harvest_records`

| Kolom | Tipe Data | Key | Keterangan |
|---|---|---|---|
| `id` | `uuid` | PK | ID panen. |
| `farm_id` | `uuid` | FK → `farms.id` | Kebun terkait. |
| `tree_id` | `uuid` | FK → `trees.id` | Pohon terkait. |
| `record_type` | `harvest_record_type` |  | `estimasi` atau `realisasi`. |
| `estimated_harvest_date` | `date` |  | Tanggal estimasi panen. |
| `harvest_date` | `date` |  | Tanggal realisasi panen. |
| `fruit_count` | `integer` |  | Jumlah buah. |
| `yield_estimate_kg` | `numeric(10,2)` |  | Estimasi hasil kg. |
| `quality_note` | `text` |  | Catatan kualitas. |
| `notes` | `text` |  | Catatan tambahan. |
| `recorded_by` | `uuid` | FK → `profiles.id` | Pencatat. |
| `created_at` | `timestamptz` |  | Waktu dibuat. |
| `updated_at` | `timestamptz` |  | Waktu diperbarui. |

## 4.12 `tree_history_events` View

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `event_id` | `text` | ID event gabungan. |
| `farm_id` | `uuid` | Kebun terkait. |
| `tree_id` | `uuid` | Pohon terkait. |
| `event_type` | `text` | Jenis riwayat. |
| `event_at` | `timestamptz` | Waktu event. |
| `title` | `text` | Judul item timeline. |
| `description` | `text` | Ringkasan event. |
| `actor_id` | `uuid` | User yang mencatat/membuat. |
| `source_table` | `text` | Tabel sumber. |
| `source_id` | `uuid` | ID record sumber. |

---

## 5. Relasi Antar Tabel

| Relasi | Kardinalitas | Keterangan |
|---|---|---|
| `profiles` → `farms` | 1:N | User owner dapat membuat farm. |
| `profiles` → `farm_members` | 1:N | User dapat punya relasi membership. |
| `farms` → `farm_members` | 1:N | Farm memiliki owner dan worker. |
| `farms` → `trees` | 1:N | Farm memiliki banyak pohon. |
| `trees` → `tree_condition_records` | 1:N | Satu pohon memiliki banyak catatan kondisi. |
| `farms` → `care_sops` | 1:N | Farm memiliki SOP. |
| `care_sops` → `care_schedules` | 1:N | SOP dapat dipakai banyak jadwal. |
| `farms` → `care_schedules` | 1:N | Farm memiliki jadwal perawatan. |
| `care_schedules` → `care_tasks` | 1:N | Jadwal menghasilkan tugas pekerja. |
| `care_tasks` → `care_activities` | 1:0..1 | Satu tugas MVP idealnya punya satu laporan realisasi aktif. |
| `trees` → `care_activities` | 1:N | Aktivitas target pohon masuk riwayat pohon. |
| `trees` → `growth_phase_records` | 1:N | Satu pohon memiliki banyak catatan fase. |
| `trees` → `harvest_records` | 1:N | Satu pohon memiliki estimasi/realisasi panen. |
| `trees` → `tree_history_events` | 1:N | View timeline riwayat pohon. |

---

## 6. Flow Data Penting

## 6.1 Buat Kebun

1. User login.
2. Insert ke `farms` dengan `owner_id = auth.uid()`.
3. Trigger membuat `join_code` otomatis.
4. Trigger membuat `farm_members` dengan role `owner`, status `active`.

## 6.2 Worker Join Kebun

1. Worker login.
2. Worker memanggil RPC `request_join_farm(join_code)`.
3. Sistem mencari farm berdasarkan `join_code`.
4. Sistem membuat `farm_members` role `worker`, status `pending`.
5. Owner update status menjadi `active` atau `rejected`.

## 6.3 Laporan Kondisi Pohon

1. Owner/worker active insert ke `tree_condition_records`.
2. Trigger memperbarui `trees.current_condition`.
3. Record otomatis muncul di `tree_history_events`.

## 6.4 Jadwal, Tugas, dan Laporan Aktivitas

1. Owner membuat `care_schedules`.
2. Owner/app membuat `care_tasks` dari jadwal.
3. Worker active melihat `care_tasks`.
4. Worker insert `care_activities` sebagai laporan realisasi.
5. Trigger memperbarui status `care_tasks`.
6. Jika aktivitas terkait `tree_id`, event muncul di `tree_history_events`.

---

## 7. SQL Create Table, Trigger, View, RPC, dan RLS

```sql
-- =============================================================
-- Avology Mobile MVP - Supabase/PostgreSQL Schema
-- Jalankan di Supabase SQL Editor pada project baru atau sebagai migration.
-- =============================================================

-- 0. Extensions
create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- 1. Enum Types
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('owner', 'worker');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.membership_status AS ENUM ('pending', 'active', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.tree_condition_status AS ENUM (
    'sehat',
    'perlu_perhatian',
    'terserang_hama',
    'terindikasi_penyakit',
    'rusak',
    'mati'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.growth_phase AS ENUM (
    'awal_tanam',
    'vegetatif',
    'berbunga',
    'berbuah',
    'siap_panen',
    'selesai_panen'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.care_activity_type AS ENUM (
    'penyiraman',
    'pemupukan',
    'pemangkasan',
    'sanitasi_lahan',
    'pengendalian_hama',
    'pengendalian_penyakit',
    'lainnya'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.care_target_type AS ENUM ('farm', 'block', 'tree');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.schedule_status AS ENUM ('active', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.task_status AS ENUM ('belum_dikerjakan', 'selesai', 'tertunda', 'dibatalkan');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.activity_realization_status AS ENUM ('selesai', 'tertunda');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.harvest_record_type AS ENUM ('estimasi', 'realisasi');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Utility Functions
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.generate_join_code()
returns text
language plpgsql
set search_path = public
as $$
declare
  v_code text;
begin
  loop
    v_code := 'AVOL-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));
    exit when not exists (
      select 1 from public.farms where join_code = v_code
    );
  end loop;

  return v_code;
end;
$$;

-- 3. Tables

-- 3.1 Auth profile
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email citext unique,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.2 Farm / Kebun
create table if not exists public.farms (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  name text not null,
  location text not null,
  land_area_m2 numeric(12,2) check (land_area_m2 is null or land_area_m2 >= 0),
  main_commodity text not null default 'Alpukat',
  join_code text not null unique,
  join_code_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- 3.3 Farm Member / role owner-worker
create table if not exists public.farm_members (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  status public.membership_status not null default 'pending',
  requested_at timestamptz not null default now(),
  approved_at timestamptz,
  rejected_at timestamptz,
  approved_by uuid references public.profiles(id) on delete set null,
  rejected_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint farm_members_unique_user_per_farm unique (farm_id, user_id)
);

create unique index if not exists farm_members_one_active_owner_per_farm
on public.farm_members(farm_id)
where role = 'owner' and status = 'active';

-- MVP diasumsikan single-kebun per user untuk relasi pending/active.
create unique index if not exists farm_members_one_open_membership_per_user
on public.farm_members(user_id)
where status in ('pending', 'active');

-- 3.4 Trees / Data Pohon
create table if not exists public.trees (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  code text not null,
  variety text not null,
  planted_at date,
  block_name text,
  location_note text,
  current_growth_phase public.growth_phase not null default 'awal_tanam',
  current_condition public.tree_condition_status not null default 'sehat',
  last_note text,
  is_archived boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create unique index if not exists trees_unique_code_per_farm_active
on public.trees(farm_id, lower(code))
where deleted_at is null;

create index if not exists trees_farm_id_idx on public.trees(farm_id);
create index if not exists trees_condition_idx on public.trees(farm_id, current_condition);
create unique index if not exists trees_farm_id_id_unique on public.trees(farm_id, id);

-- 3.5 Catatan Kondisi Pohon
create table if not exists public.tree_condition_records (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  tree_id uuid not null references public.trees(id) on delete cascade,
  condition_status public.tree_condition_status not null,
  symptoms text,
  notes text,
  reported_by uuid not null references public.profiles(id) on delete restrict,
  reported_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint tree_condition_farm_match foreign key (farm_id, tree_id)
    references public.trees(farm_id, id) deferrable initially deferred
);

create index if not exists tree_condition_records_tree_idx on public.tree_condition_records(tree_id, reported_at desc);

-- 3.6 SOP Perawatan
create table if not exists public.care_sops (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  name text not null,
  activity_type public.care_activity_type not null,
  target_type public.care_target_type not null default 'tree',
  recommended_frequency text,
  instructions text not null,
  notes text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists care_sops_farm_idx on public.care_sops(farm_id);

-- 3.7 Jadwal Perawatan
create table if not exists public.care_schedules (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  sop_id uuid references public.care_sops(id) on delete set null,
  title text not null,
  activity_type public.care_activity_type not null,
  target_type public.care_target_type not null default 'tree',
  target_tree_id uuid references public.trees(id) on delete set null,
  target_block_name text,
  scheduled_date date not null,
  due_time time,
  is_recurring boolean not null default false,
  frequency_rule text,
  instructions text not null,
  assigned_to uuid references public.profiles(id) on delete set null,
  status public.schedule_status not null default 'active',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint care_schedules_target_check check (
    (target_type = 'tree' and target_tree_id is not null)
    or (target_type = 'block' and target_block_name is not null)
    or (target_type = 'farm')
  )
);

create index if not exists care_schedules_farm_date_idx on public.care_schedules(farm_id, scheduled_date);
create index if not exists care_schedules_assigned_idx on public.care_schedules(assigned_to);

-- 3.8 Tugas Pekerja
-- Tugas adalah instance kerja yang bisa berasal dari jadwal.
-- Untuk MVP, satu jadwal biasanya menghasilkan satu task.
create table if not exists public.care_tasks (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  schedule_id uuid references public.care_schedules(id) on delete set null,
  title text not null,
  activity_type public.care_activity_type not null,
  target_type public.care_target_type not null default 'tree',
  target_tree_id uuid references public.trees(id) on delete set null,
  target_block_name text,
  task_date date not null,
  due_time time,
  assigned_to uuid references public.profiles(id) on delete set null,
  status public.task_status not null default 'belum_dikerjakan',
  instructions text,
  created_by uuid references public.profiles(id) on delete set null,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint care_tasks_target_check check (
    (target_type = 'tree' and target_tree_id is not null)
    or (target_type = 'block' and target_block_name is not null)
    or (target_type = 'farm')
  )
);

create index if not exists care_tasks_farm_date_idx on public.care_tasks(farm_id, task_date);
create index if not exists care_tasks_assigned_status_idx on public.care_tasks(assigned_to, status);
create index if not exists care_tasks_target_tree_idx on public.care_tasks(target_tree_id);

-- 3.9 Laporan Aktivitas / Realisasi Perawatan
create table if not exists public.care_activities (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  task_id uuid references public.care_tasks(id) on delete set null,
  tree_id uuid references public.trees(id) on delete set null,
  target_type public.care_target_type not null default 'tree',
  target_block_name text,
  activity_type public.care_activity_type not null,
  realization_status public.activity_realization_status not null,
  notes text,
  reported_by uuid not null references public.profiles(id) on delete restrict,
  reported_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create unique index if not exists care_activities_one_active_report_per_task
on public.care_activities(task_id)
where task_id is not null and deleted_at is null;

create index if not exists care_activities_farm_reported_idx on public.care_activities(farm_id, reported_at desc);
create index if not exists care_activities_tree_idx on public.care_activities(tree_id, reported_at desc);

-- 3.10 Catatan Fase Pertumbuhan
create table if not exists public.growth_phase_records (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  tree_id uuid not null references public.trees(id) on delete cascade,
  phase public.growth_phase not null,
  phase_date date not null default current_date,
  notes text,
  recorded_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists growth_phase_records_tree_idx on public.growth_phase_records(tree_id, phase_date desc);

-- 3.11 Estimasi/Realisasi Panen Sederhana
create table if not exists public.harvest_records (
  id uuid primary key default gen_random_uuid(),
  farm_id uuid not null references public.farms(id) on delete cascade,
  tree_id uuid not null references public.trees(id) on delete cascade,
  record_type public.harvest_record_type not null,
  estimated_harvest_date date,
  harvest_date date,
  fruit_count integer check (fruit_count is null or fruit_count >= 0),
  yield_estimate_kg numeric(10,2) check (yield_estimate_kg is null or yield_estimate_kg >= 0),
  quality_note text,
  notes text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint harvest_date_check check (
    (record_type = 'estimasi' and estimated_harvest_date is not null)
    or (record_type = 'realisasi' and harvest_date is not null)
  )
);

create index if not exists harvest_records_tree_idx on public.harvest_records(tree_id, coalesce(harvest_date, estimated_harvest_date) desc);

-- 4. Triggers

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists farms_set_updated_at on public.farms;
create trigger farms_set_updated_at
before update on public.farms
for each row execute function public.set_updated_at();

drop trigger if exists farm_members_set_updated_at on public.farm_members;
create trigger farm_members_set_updated_at
before update on public.farm_members
for each row execute function public.set_updated_at();

drop trigger if exists trees_set_updated_at on public.trees;
create trigger trees_set_updated_at
before update on public.trees
for each row execute function public.set_updated_at();

drop trigger if exists care_sops_set_updated_at on public.care_sops;
create trigger care_sops_set_updated_at
before update on public.care_sops
for each row execute function public.set_updated_at();

drop trigger if exists care_schedules_set_updated_at on public.care_schedules;
create trigger care_schedules_set_updated_at
before update on public.care_schedules
for each row execute function public.set_updated_at();

drop trigger if exists care_tasks_set_updated_at on public.care_tasks;
create trigger care_tasks_set_updated_at
before update on public.care_tasks
for each row execute function public.set_updated_at();

drop trigger if exists care_activities_set_updated_at on public.care_activities;
create trigger care_activities_set_updated_at
before update on public.care_activities
for each row execute function public.set_updated_at();

drop trigger if exists harvest_records_set_updated_at on public.harvest_records;
create trigger harvest_records_set_updated_at
before update on public.harvest_records
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do update
  set email = excluded.email,
      updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.handle_new_user_profile();

create or replace function public.before_insert_farm_generate_code()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.join_code is null or length(trim(new.join_code)) = 0 then
    new.join_code := public.generate_join_code();
  else
    new.join_code := upper(trim(new.join_code));
  end if;

  if new.created_by is null then
    new.created_by := new.owner_id;
  end if;

  return new;
end;
$$;

drop trigger if exists farms_generate_join_code_before_insert on public.farms;
create trigger farms_generate_join_code_before_insert
before insert on public.farms
for each row execute function public.before_insert_farm_generate_code();

create or replace function public.after_insert_farm_create_owner_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.farm_members (
    farm_id,
    user_id,
    role,
    status,
    requested_at,
    approved_at,
    approved_by
  ) values (
    new.id,
    new.owner_id,
    'owner',
    'active',
    now(),
    now(),
    new.owner_id
  )
  on conflict (farm_id, user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists farms_create_owner_member_after_insert on public.farms;
create trigger farms_create_owner_member_after_insert
after insert on public.farms
for each row execute function public.after_insert_farm_create_owner_member();

create or replace function public.sync_tree_condition_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trees
  set current_condition = new.condition_status,
      last_note = coalesce(new.notes, new.symptoms, last_note),
      updated_at = now()
  where id = new.tree_id
    and farm_id = new.farm_id;

  return new;
end;
$$;

drop trigger if exists tree_condition_sync_tree_after_insert on public.tree_condition_records;
create trigger tree_condition_sync_tree_after_insert
after insert on public.tree_condition_records
for each row execute function public.sync_tree_condition_after_insert();

create or replace function public.sync_tree_phase_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trees
  set current_growth_phase = new.phase,
      last_note = coalesce(new.notes, last_note),
      updated_at = now()
  where id = new.tree_id
    and farm_id = new.farm_id;

  if new.phase = 'berbunga' then
    insert into public.harvest_records (
      farm_id,
      tree_id,
      record_type,
      estimated_harvest_date,
      notes,
      recorded_by
    ) values (
      new.farm_id,
      new.tree_id,
      'estimasi',
      (new.phase_date + interval '6 months')::date,
      'Estimasi otomatis dari fase berbunga + 6 bulan.',
      new.recorded_by
    );
  end if;

  return new;
end;
$$;

drop trigger if exists growth_phase_sync_tree_after_insert on public.growth_phase_records;
create trigger growth_phase_sync_tree_after_insert
after insert on public.growth_phase_records
for each row execute function public.sync_tree_phase_after_insert();

create or replace function public.sync_task_after_activity_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.task_id is not null then
    update public.care_tasks
    set status = case
          when new.realization_status = 'selesai' then 'selesai'::public.task_status
          else 'tertunda'::public.task_status
        end,
        completed_at = case
          when new.realization_status = 'selesai' then new.reported_at
          else completed_at
        end,
        updated_at = now()
    where id = new.task_id
      and farm_id = new.farm_id;
  end if;

  return new;
end;
$$;

drop trigger if exists care_activities_sync_task_after_insert on public.care_activities;
create trigger care_activities_sync_task_after_insert
after insert on public.care_activities
for each row execute function public.sync_task_after_activity_insert();

-- 5. Tree History View
-- Riwayat pohon sebaiknya tidak disimpan sebagai tabel duplikat.
-- View ini menggabungkan data awal pohon, kondisi, realisasi perawatan, fase, dan panen.
create or replace view public.tree_history_events
with (security_invoker = true)
as
select
  ('tree:' || t.id::text) as event_id,
  t.farm_id,
  t.id as tree_id,
  'data_awal'::text as event_type,
  t.created_at as event_at,
  'Data awal pohon dibuat'::text as title,
  concat_ws(' | ', 'Kode: ' || t.code, 'Varietas: ' || t.variety, 'Blok: ' || coalesce(t.block_name, '-')) as description,
  t.created_by as actor_id,
  'trees'::text as source_table,
  t.id as source_id
from public.trees t
where t.deleted_at is null

union all

select
  ('condition:' || c.id::text) as event_id,
  c.farm_id,
  c.tree_id,
  'kondisi'::text as event_type,
  c.reported_at as event_at,
  ('Kondisi: ' || c.condition_status::text) as title,
  coalesce(c.notes, c.symptoms, '-') as description,
  c.reported_by as actor_id,
  'tree_condition_records'::text as source_table,
  c.id as source_id
from public.tree_condition_records c

union all

select
  ('activity:' || a.id::text) as event_id,
  a.farm_id,
  a.tree_id,
  'perawatan'::text as event_type,
  a.reported_at as event_at,
  ('Perawatan: ' || a.activity_type::text || ' - ' || a.realization_status::text) as title,
  coalesce(a.notes, '-') as description,
  a.reported_by as actor_id,
  'care_activities'::text as source_table,
  a.id as source_id
from public.care_activities a
where a.tree_id is not null
  and a.deleted_at is null

union all

select
  ('phase:' || g.id::text) as event_id,
  g.farm_id,
  g.tree_id,
  'fase_pertumbuhan'::text as event_type,
  g.phase_date::timestamptz as event_at,
  ('Fase: ' || g.phase::text) as title,
  coalesce(g.notes, '-') as description,
  g.recorded_by as actor_id,
  'growth_phase_records'::text as source_table,
  g.id as source_id
from public.growth_phase_records g

union all

select
  ('harvest:' || h.id::text) as event_id,
  h.farm_id,
  h.tree_id,
  'panen'::text as event_type,
  coalesce(h.harvest_date, h.estimated_harvest_date)::timestamptz as event_at,
  case
    when h.record_type = 'estimasi' then 'Estimasi panen'
    else 'Realisasi panen'
  end as title,
  coalesce(h.notes, h.quality_note, '-') as description,
  h.recorded_by as actor_id,
  'harvest_records'::text as source_table,
  h.id as source_id
from public.harvest_records h;

-- 6. RLS Helper Functions
create or replace function public.is_active_farm_member(_farm_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.farm_members fm
    where fm.farm_id = _farm_id
      and fm.user_id = auth.uid()
      and fm.status = 'active'
  );
$$;

create or replace function public.is_farm_owner(_farm_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.farm_members fm
    where fm.farm_id = _farm_id
      and fm.user_id = auth.uid()
      and fm.role = 'owner'
      and fm.status = 'active'
  );
$$;

create or replace function public.shares_active_farm_with(_user_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.farm_members me
    join public.farm_members other_member
      on other_member.farm_id = me.farm_id
    where me.user_id = auth.uid()
      and me.status = 'active'
      and other_member.user_id = _user_id
      and other_member.status in ('pending', 'active')
  );
$$;

-- 7. Join Farm RPC
-- Worker cukup memanggil: select public.request_join_farm('AVOL-ABC123');
create or replace function public.request_join_farm(p_join_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_farm_id uuid;
  v_member_id uuid;
  v_existing_status public.membership_status;
begin
  if auth.uid() is null then
    raise exception 'User belum login.';
  end if;

  select f.id into v_farm_id
  from public.farms f
  where upper(f.join_code) = upper(trim(p_join_code))
    and f.join_code_active = true
    and f.deleted_at is null
  limit 1;

  if v_farm_id is null then
    raise exception 'Kode kebun tidak ditemukan atau tidak aktif.';
  end if;

  select fm.status into v_existing_status
  from public.farm_members fm
  where fm.farm_id = v_farm_id
    and fm.user_id = auth.uid()
  limit 1;

  if v_existing_status in ('pending', 'active') then
    raise exception 'Kamu sudah memiliki pengajuan atau akses aktif ke kebun ini.';
  end if;

  insert into public.farm_members (farm_id, user_id, role, status, requested_at)
  values (v_farm_id, auth.uid(), 'worker', 'pending', now())
  on conflict (farm_id, user_id)
  do update set
    role = 'worker',
    status = 'pending',
    requested_at = now(),
    approved_at = null,
    approved_by = null,
    rejected_at = null,
    rejected_by = null,
    updated_at = now()
  returning id into v_member_id;

  return v_member_id;
end;
$$;

-- 8. Enable RLS
alter table public.profiles enable row level security;
alter table public.farms enable row level security;
alter table public.farm_members enable row level security;
alter table public.trees enable row level security;
alter table public.tree_condition_records enable row level security;
alter table public.care_sops enable row level security;
alter table public.care_schedules enable row level security;
alter table public.care_tasks enable row level security;
alter table public.care_activities enable row level security;
alter table public.growth_phase_records enable row level security;
alter table public.harvest_records enable row level security;

-- 9. RLS Policies

-- profiles
drop policy if exists "profiles_select_own_or_same_farm" on public.profiles;
create policy "profiles_select_own_or_same_farm"
on public.profiles
for select
to authenticated
using (
  id = auth.uid()
  or public.shares_active_farm_with(id)
);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- farms
drop policy if exists "farms_select_active_member" on public.farms;
create policy "farms_select_active_member"
on public.farms
for select
to authenticated
using (public.is_active_farm_member(id));

drop policy if exists "farms_insert_owner" on public.farms;
create policy "farms_insert_owner"
on public.farms
for insert
to authenticated
with check (owner_id = auth.uid() and created_by = auth.uid());

drop policy if exists "farms_update_owner" on public.farms;
create policy "farms_update_owner"
on public.farms
for update
to authenticated
using (public.is_farm_owner(id))
with check (public.is_farm_owner(id));

-- farm_members
drop policy if exists "farm_members_select_own_or_owner" on public.farm_members;
create policy "farm_members_select_own_or_owner"
on public.farm_members
for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_farm_owner(farm_id)
);

drop policy if exists "farm_members_insert_self_pending_worker" on public.farm_members;
create policy "farm_members_insert_self_pending_worker"
on public.farm_members
for insert
to authenticated
with check (
  user_id = auth.uid()
  and role = 'worker'
  and status = 'pending'
);

drop policy if exists "farm_members_update_owner" on public.farm_members;
create policy "farm_members_update_owner"
on public.farm_members
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

-- trees
drop policy if exists "trees_select_active_member" on public.trees;
create policy "trees_select_active_member"
on public.trees
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "trees_insert_owner" on public.trees;
create policy "trees_insert_owner"
on public.trees
for insert
to authenticated
with check (
  public.is_farm_owner(farm_id)
  and created_by = auth.uid()
);

drop policy if exists "trees_update_owner" on public.trees;
create policy "trees_update_owner"
on public.trees
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "trees_delete_owner" on public.trees;
create policy "trees_delete_owner"
on public.trees
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- tree_condition_records
drop policy if exists "condition_select_active_member" on public.tree_condition_records;
create policy "condition_select_active_member"
on public.tree_condition_records
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "condition_insert_active_member" on public.tree_condition_records;
create policy "condition_insert_active_member"
on public.tree_condition_records
for insert
to authenticated
with check (
  public.is_active_farm_member(farm_id)
  and reported_by = auth.uid()
  and exists (
    select 1 from public.trees t
    where t.id = tree_id
      and t.farm_id = farm_id
      and t.deleted_at is null
  )
);

drop policy if exists "condition_update_owner" on public.tree_condition_records;
create policy "condition_update_owner"
on public.tree_condition_records
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "condition_delete_owner" on public.tree_condition_records;
create policy "condition_delete_owner"
on public.tree_condition_records
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- care_sops
drop policy if exists "care_sops_select_active_member" on public.care_sops;
create policy "care_sops_select_active_member"
on public.care_sops
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "care_sops_insert_owner" on public.care_sops;
create policy "care_sops_insert_owner"
on public.care_sops
for insert
to authenticated
with check (public.is_farm_owner(farm_id) and created_by = auth.uid());

drop policy if exists "care_sops_update_owner" on public.care_sops;
create policy "care_sops_update_owner"
on public.care_sops
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "care_sops_delete_owner" on public.care_sops;
create policy "care_sops_delete_owner"
on public.care_sops
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- care_schedules
drop policy if exists "care_schedules_select_active_member" on public.care_schedules;
create policy "care_schedules_select_active_member"
on public.care_schedules
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "care_schedules_insert_owner" on public.care_schedules;
create policy "care_schedules_insert_owner"
on public.care_schedules
for insert
to authenticated
with check (public.is_farm_owner(farm_id) and created_by = auth.uid());

drop policy if exists "care_schedules_update_owner" on public.care_schedules;
create policy "care_schedules_update_owner"
on public.care_schedules
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "care_schedules_delete_owner" on public.care_schedules;
create policy "care_schedules_delete_owner"
on public.care_schedules
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- care_tasks
drop policy if exists "care_tasks_select_active_member" on public.care_tasks;
create policy "care_tasks_select_active_member"
on public.care_tasks
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "care_tasks_insert_owner" on public.care_tasks;
create policy "care_tasks_insert_owner"
on public.care_tasks
for insert
to authenticated
with check (public.is_farm_owner(farm_id));

drop policy if exists "care_tasks_update_owner" on public.care_tasks;
create policy "care_tasks_update_owner"
on public.care_tasks
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "care_tasks_delete_owner" on public.care_tasks;
create policy "care_tasks_delete_owner"
on public.care_tasks
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- care_activities
drop policy if exists "care_activities_select_active_member" on public.care_activities;
create policy "care_activities_select_active_member"
on public.care_activities
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "care_activities_insert_active_member" on public.care_activities;
create policy "care_activities_insert_active_member"
on public.care_activities
for insert
to authenticated
with check (
  public.is_active_farm_member(farm_id)
  and reported_by = auth.uid()
  and (
    task_id is null
    or exists (
      select 1 from public.care_tasks ct
      where ct.id = task_id
        and ct.farm_id = farm_id
        and ct.deleted_at is null
    )
  )
  and (
    tree_id is null
    or exists (
      select 1 from public.trees t
      where t.id = tree_id
        and t.farm_id = farm_id
        and t.deleted_at is null
    )
  )
);

drop policy if exists "care_activities_update_owner_or_reporter" on public.care_activities;
create policy "care_activities_update_owner_or_reporter"
on public.care_activities
for update
to authenticated
using (
  public.is_farm_owner(farm_id)
  or reported_by = auth.uid()
)
with check (
  public.is_farm_owner(farm_id)
  or reported_by = auth.uid()
);

drop policy if exists "care_activities_delete_owner" on public.care_activities;
create policy "care_activities_delete_owner"
on public.care_activities
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- growth_phase_records
drop policy if exists "growth_phase_select_active_member" on public.growth_phase_records;
create policy "growth_phase_select_active_member"
on public.growth_phase_records
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "growth_phase_insert_owner" on public.growth_phase_records;
create policy "growth_phase_insert_owner"
on public.growth_phase_records
for insert
to authenticated
with check (public.is_farm_owner(farm_id) and recorded_by = auth.uid());

drop policy if exists "growth_phase_update_owner" on public.growth_phase_records;
create policy "growth_phase_update_owner"
on public.growth_phase_records
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "growth_phase_delete_owner" on public.growth_phase_records;
create policy "growth_phase_delete_owner"
on public.growth_phase_records
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- harvest_records
drop policy if exists "harvest_select_active_member" on public.harvest_records;
create policy "harvest_select_active_member"
on public.harvest_records
for select
to authenticated
using (public.is_active_farm_member(farm_id));

drop policy if exists "harvest_insert_owner" on public.harvest_records;
create policy "harvest_insert_owner"
on public.harvest_records
for insert
to authenticated
with check (public.is_farm_owner(farm_id) and recorded_by = auth.uid());

drop policy if exists "harvest_update_owner" on public.harvest_records;
create policy "harvest_update_owner"
on public.harvest_records
for update
to authenticated
using (public.is_farm_owner(farm_id))
with check (public.is_farm_owner(farm_id));

drop policy if exists "harvest_delete_owner" on public.harvest_records;
create policy "harvest_delete_owner"
on public.harvest_records
for delete
to authenticated
using (public.is_farm_owner(farm_id));

-- 10. Helpful grants for Supabase client usage
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
```

---

## 8. Catatan Implementasi Supabase

1. Jalankan SQL ini di **Supabase SQL Editor** atau simpan sebagai migration. Jangan tempel setengah-setengah lalu heran ketika enum belum ada. Database juga punya perasaan, dalam arti sangat mudah rusak kalau diperlakukan asal.
2. Untuk register, Supabase Auth akan membuat user di `auth.users`, lalu trigger `handle_new_user_profile()` membuat data di `profiles`.
3. Untuk membuat kebun, client cukup insert ke `farms`; `join_code` dan membership owner dibuat otomatis oleh trigger.
4. Untuk worker join, gunakan RPC `request_join_farm(join_code)` agar tabel `farms` tidak perlu dibuka publik hanya demi validasi kode.
5. Untuk riwayat pohon, query ke `tree_history_events`:

```sql
select *
from public.tree_history_events
where tree_id = '<TREE_ID>'
order by event_at desc;
```

6. Untuk dashboard owner, hitung data dari tabel aktual:
   - total pohon dari `trees`,
   - pohon bermasalah dari `trees.current_condition != 'sehat'`,
   - pending request dari `farm_members.status = 'pending'`,
   - jadwal/tugas hari ini dari `care_tasks.task_date = current_date`,
   - riwayat dari `tree_history_events`.

---

## 9. Catatan Scope

Schema ini sengaja mendukung P0 dan sebagian P1 karena fitur fase pertumbuhan, SOP, dan panen sudah berhubungan langsung dengan riwayat pohon. Fitur P2 seperti foto, notifikasi, export, dan calendar view tidak dimasukkan ke SQL utama agar MVP tidak berubah menjadi museum fitur yang belum tentu hidup.
