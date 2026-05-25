# ERD.md

# Avology Mobile — ERD Supabase/PostgreSQL MVP

Dokumen ini berisi ERD database untuk MVP **Avology Mobile**. Model ini memakai pendekatan **farm sebagai boundary akses**, **FarmMember sebagai pusat role**, dan **Tree sebagai pusat data budidaya**. Karena kalau role ditaruh sembarangan di user, nanti worker bisa cosplay jadi owner, dan tentu saja kita tidak sedang membangun taman bermain kebocoran akses.

---

## 1. Ringkasan Model

| Area | Entity Utama | Fungsi |
|---|---|---|
| Auth | `profiles` | Profil tambahan dari Supabase Auth. |
| Kebun dan akses | `farms`, `farm_members` | Data kebun, join code, role owner/worker, status pending/active/rejected. |
| Pohon | `trees` | Data utama pohon alpukat. |
| Kondisi | `tree_condition_records` | Catatan historis kondisi pohon. |
| Perawatan | `care_sops`, `care_schedules`, `care_tasks`, `care_activities` | SOP, jadwal, tugas pekerja, dan laporan realisasi. |
| Pertumbuhan dan panen | `growth_phase_records`, `harvest_records` | Catatan fase dan estimasi/realisasi panen. |
| Riwayat | `tree_history_events` | View timeline gabungan dari tabel sumber. |

---

## 2. Mermaid ERD

```mermaid
erDiagram
    PROFILES {
        uuid id PK "FK auth.users.id"
        text full_name
        citext email UK
        text phone
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }

    FARMS {
        uuid id PK
        uuid owner_id FK
        text name
        text location
        numeric land_area_m2
        text main_commodity
        text join_code UK
        boolean join_code_active
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    FARM_MEMBERS {
        uuid id PK
        uuid farm_id FK
        uuid user_id FK
        app_role role "owner|worker"
        membership_status status "pending|active|rejected"
        timestamptz requested_at
        timestamptz approved_at
        timestamptz rejected_at
        uuid approved_by FK
        uuid rejected_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    TREES {
        uuid id PK
        uuid farm_id FK
        text code "unique per farm"
        text variety
        date planted_at
        text block_name
        text location_note
        growth_phase current_growth_phase
        tree_condition_status current_condition
        text last_note
        boolean is_archived
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    TREE_CONDITION_RECORDS {
        uuid id PK
        uuid farm_id FK
        uuid tree_id FK
        tree_condition_status condition_status
        text symptoms
        text notes
        uuid reported_by FK
        timestamptz reported_at
        timestamptz created_at
    }

    CARE_SOPS {
        uuid id PK
        uuid farm_id FK
        text name
        care_activity_type activity_type
        care_target_type target_type
        text recommended_frequency
        text instructions
        text notes
        uuid created_by FK
        uuid updated_by FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    CARE_SCHEDULES {
        uuid id PK
        uuid farm_id FK
        uuid sop_id FK
        text title
        care_activity_type activity_type
        care_target_type target_type
        uuid target_tree_id FK
        text target_block_name
        date scheduled_date
        time due_time
        boolean is_recurring
        text frequency_rule
        text instructions
        uuid assigned_to FK
        schedule_status status
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    CARE_TASKS {
        uuid id PK
        uuid farm_id FK
        uuid schedule_id FK
        text title
        care_activity_type activity_type
        care_target_type target_type
        uuid target_tree_id FK
        text target_block_name
        date task_date
        time due_time
        uuid assigned_to FK
        task_status status
        text instructions
        uuid created_by FK
        timestamptz completed_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    CARE_ACTIVITIES {
        uuid id PK
        uuid farm_id FK
        uuid task_id FK
        uuid tree_id FK
        care_target_type target_type
        text target_block_name
        care_activity_type activity_type
        activity_realization_status realization_status
        text notes
        uuid reported_by FK
        timestamptz reported_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    GROWTH_PHASE_RECORDS {
        uuid id PK
        uuid farm_id FK
        uuid tree_id FK
        growth_phase phase
        date phase_date
        text notes
        uuid recorded_by FK
        timestamptz created_at
    }

    HARVEST_RECORDS {
        uuid id PK
        uuid farm_id FK
        uuid tree_id FK
        harvest_record_type record_type
        date estimated_harvest_date
        date harvest_date
        int fruit_count
        numeric yield_estimate_kg
        text quality_note
        text notes
        uuid recorded_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    TREE_HISTORY_EVENTS {
        text event_id PK
        uuid farm_id FK
        uuid tree_id FK
        text event_type
        timestamptz event_at
        text title
        text description
        uuid actor_id FK
        text source_table
        uuid source_id
    }

    PROFILES ||--o{ FARMS : "owns"
    PROFILES ||--o{ FARM_MEMBERS : "has membership"
    FARMS ||--o{ FARM_MEMBERS : "has members"
    FARMS ||--o{ TREES : "has trees"

    PROFILES ||--o{ TREES : "creates"
    TREES ||--o{ TREE_CONDITION_RECORDS : "has condition records"
    PROFILES ||--o{ TREE_CONDITION_RECORDS : "reports"

    FARMS ||--o{ CARE_SOPS : "has SOPs"
    CARE_SOPS ||--o{ CARE_SCHEDULES : "used by schedules"
    FARMS ||--o{ CARE_SCHEDULES : "has schedules"
    TREES ||--o{ CARE_SCHEDULES : "may target tree"
    PROFILES ||--o{ CARE_SCHEDULES : "may be assigned"

    CARE_SCHEDULES ||--o{ CARE_TASKS : "generates tasks"
    FARMS ||--o{ CARE_TASKS : "has tasks"
    TREES ||--o{ CARE_TASKS : "may target tree"
    PROFILES ||--o{ CARE_TASKS : "assigned worker"

    CARE_TASKS ||--o| CARE_ACTIVITIES : "realized by"
    TREES ||--o{ CARE_ACTIVITIES : "has care activity history"
    PROFILES ||--o{ CARE_ACTIVITIES : "reports activity"

    TREES ||--o{ GROWTH_PHASE_RECORDS : "has growth phases"
    PROFILES ||--o{ GROWTH_PHASE_RECORDS : "records phase"

    TREES ||--o{ HARVEST_RECORDS : "has harvest records"
    PROFILES ||--o{ HARVEST_RECORDS : "records harvest"

    TREES ||--o{ TREE_HISTORY_EVENTS : "shown as timeline view"
    PROFILES ||--o{ TREE_HISTORY_EVENTS : "actor"
```

---

## 3. Penjelasan Relasi Utama

## 3.1 Auth dan Membership

- `profiles.id` memakai ID dari `auth.users.id`.
- `farm_members` menentukan role user terhadap kebun.
- Role valid hanya ketika `farm_members.status = active`.
- Worker yang baru join memakai status `pending` sampai owner menyetujui.
- Worker yang ditolak memakai status `rejected` dan tidak boleh membaca data kebun.

## 3.2 Farm sebagai Boundary Data

- `farms.id` disimpan di hampir semua tabel operasional.
- RLS memakai `farm_id` untuk membatasi data per kebun.
- Ini membuat query dashboard, pohon, jadwal, dan laporan lebih gampang dikunci.

## 3.3 Tree sebagai Pusat Budidaya

- `trees` menjadi pusat data budidaya.
- `tree_condition_records`, `care_activities`, `growth_phase_records`, dan `harvest_records` dapat dikaitkan ke `trees`.
- `trees.current_condition` dan `trees.current_growth_phase` menyimpan snapshot terbaru agar dashboard cepat dihitung.
- Riwayat lengkap tetap diambil dari record historis, bukan menimpa data lama.

## 3.4 SOP, Schedule, Task, dan Activity

- `care_sops` adalah template instruksi.
- `care_schedules` adalah rencana perawatan.
- `care_tasks` adalah tugas aktual yang dilihat worker.
- `care_activities` adalah laporan realisasi dari worker/owner.
- Pemisahan ini membuat MVP tetap sederhana, tetapi masih siap jika nanti perlu recurring schedule.

## 3.5 Tree History

`tree_history_events` adalah view, bukan tabel fisik. View ini menggabungkan:

1. data awal pohon dari `trees`,
2. catatan kondisi dari `tree_condition_records`,
3. realisasi perawatan dari `care_activities`,
4. fase pertumbuhan dari `growth_phase_records`,
5. estimasi/realisasi panen dari `harvest_records`.

Dengan cara ini, riwayat pohon bisa tampil kronologis tanpa membuat tabel duplikat yang rawan tidak sinkron. Database sudah cukup rumit tanpa kita menambahkan jebakan buatan sendiri.

---

## 4. Relasi Cardinality

| Relasi | Kardinalitas | Makna |
|---|---|---|
| `profiles` ke `farm_members` | 1:N | Satu user dapat memiliki relasi farm. MVP dibatasi satu relasi pending/active. |
| `farms` ke `farm_members` | 1:N | Satu kebun punya owner dan worker. |
| `farms` ke `trees` | 1:N | Satu kebun punya banyak pohon. |
| `trees` ke `tree_condition_records` | 1:N | Satu pohon punya banyak laporan kondisi. |
| `care_sops` ke `care_schedules` | 1:N | Satu SOP bisa dipakai banyak jadwal. |
| `care_schedules` ke `care_tasks` | 1:N | Satu jadwal bisa menghasilkan banyak tugas. |
| `care_tasks` ke `care_activities` | 1:0..1 pada MVP | Satu tugas idealnya punya satu laporan realisasi aktif. |
| `trees` ke `care_activities` | 1:N | Satu pohon bisa punya banyak aktivitas perawatan. |
| `trees` ke `growth_phase_records` | 1:N | Satu pohon punya banyak catatan fase. |
| `trees` ke `harvest_records` | 1:N | Satu pohon punya estimasi/realisasi panen. |
| `trees` ke `tree_history_events` | 1:N | Satu pohon punya banyak item timeline. |

---

## 5. Catatan Implementasi ERD

1. Gunakan `farm_members` untuk seluruh logic role, bukan field role langsung di `profiles`.
2. Jangan menghapus pohon secara hard delete jika sudah punya riwayat. Gunakan `deleted_at` atau `is_archived`.
3. `current_condition` pada `trees` boleh menjadi snapshot untuk dashboard, tetapi record historis tetap ada di `tree_condition_records`.
4. `current_growth_phase` pada `trees` adalah snapshot; riwayat fase tetap dari `growth_phase_records`.
5. `tree_history_events` sebaiknya dibaca sebagai timeline, bukan diedit langsung.
6. Untuk worker dashboard, query utama berasal dari `care_tasks`, bukan langsung dari `care_schedules`.
7. Untuk laporan aktivitas, insert ke `care_activities`; trigger akan memperbarui status `care_tasks`.

---

## 6. Query Contoh Riwayat Pohon

```sql
select
  event_type,
  event_at,
  title,
  description,
  actor_id,
  source_table,
  source_id
from public.tree_history_events
where tree_id = '<TREE_ID>'
order by event_at desc;
```

---

## 7. Query Contoh Dashboard Owner

```sql
select
  count(*) as total_trees,
  count(*) filter (where current_condition = 'sehat') as healthy_trees,
  count(*) filter (where current_condition <> 'sehat') as attention_trees
from public.trees
where farm_id = '<FARM_ID>'
  and deleted_at is null
  and is_archived = false;
```

```sql
select count(*) as pending_worker_requests
from public.farm_members
where farm_id = '<FARM_ID>'
  and role = 'worker'
  and status = 'pending';
```

```sql
select
  count(*) as today_tasks,
  count(*) filter (where status = 'selesai') as completed_tasks,
  count(*) filter (where status = 'belum_dikerjakan') as pending_tasks
from public.care_tasks
where farm_id = '<FARM_ID>'
  and task_date = current_date
  and deleted_at is null;
```
