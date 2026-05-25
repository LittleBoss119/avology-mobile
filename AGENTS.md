# AGENTS.md - Avology Mobile

## Project
Avology Mobile adalah aplikasi React Native + Expo + TypeScript + Expo Router + Supabase untuk manajemen kebun alpukat.

## Prioritas Scope
- P0: Auth, role, farm, worker approval, tree management, condition report, care schedule, care activity, dashboard, basic history.
- P1: Care SOP, Growth Phase Tracking, Harvest Estimate, Harvest Record sederhana, Search/Filter, dashboard enhancement.
- P2: Foto, calendar view, push notification, export, analytics.

## Instruksi Utama
1. Jangan merusak fitur P0 yang sudah lulus testing.
2. Jangan refactor besar-besaran jika task hanya meminta bug fix atau fitur kecil.
3. Jangan ubah schema database kecuali task secara eksplisit meminta migration.
4. Jangan duplikasi logic database trigger di frontend.
5. Untuk estimasi panen, frontend hanya membaca harvest_records.
6. Untuk Growth Phase, insert ke growth_phase_records dan biarkan trigger Supabase mengupdate trees.current_growth_phase.
7. Worker tidak boleh punya akses edit/delete tree atau CRUD harvest.
8. Owner boleh monitoring semua data dalam farm.
9. Selalu pertahankan role-based access.
10. Semua dashboard harus memakai data aktual, bukan hardcoded.

## Dokumen Acuan
Baca dokumen berikut sebelum patch besar:
- docs/avology_mvp_scope_lock.md
- docs/DATABASE_SCHEMA.md
- docs/ERD.md
- docs/USER_FLOW.md
- docs/FEATURE_BACKLOG.md
- docs/SCREEN_INVENTORY.md
- docs/WIREFRAME_SPEC.md
- docs/P1_DECISION_LOG.md

## Commands
Gunakan command berikut jika tersedia:
- npm install
- npm run typecheck
- npm run lint
- npx expo start -c

Jika script tidak tersedia, audit package.json dulu dan jelaskan command alternatif.

## Style
- Ikuti gaya UI yang sudah ada.
- Jangan membuat tampilan terlalu ramai.
- Pakai komponen reusable yang sudah tersedia jika ada.
- Utamakan perubahan kecil, aman, dan mudah dites.