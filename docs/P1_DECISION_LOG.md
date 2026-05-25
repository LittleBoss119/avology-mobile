# P1 Decision Log - Avology

## Status
- P0 sudah lulus testing dasar.
- P1 Care SOP sudah ada.
- P1 Growth Phase Tracking sudah ada.
- P1 Harvest Estimate sedang distabilkan.

## Keputusan terbaru Growth Phase dan History

1. `growth_phase_records.phase_date` adalah tanggal fase, bukan waktu lengkap.
2. UI catat fase dan riwayat fase hanya boleh menampilkan tanggal, bukan jam.
3. Bug jam 07.00 kemungkinan berasal dari konversi date-only ke Date object UTC lalu diformat ke timezone Asia/Jakarta.
4. Jangan mengubah tipe database `phase_date`.
5. Jangan mengubah schema database.
6. Jangan membuat fallback yang mengubah `phase_date` menjadi timestamp.
7. Riwayat pohon dipisah dengan switch/tab:
   - Laporan: laporan kondisi dan realisasi perawatan.
   - Fase: catatan fase pertumbuhan.
8. Data awal pohon tidak tampil di riwayat.
9. Estimasi panen tidak tampil di riwayat.
10. Estimasi panen tetap tampil di detail pohon, dashboard owner, dan harvest list.
11. Frontend tidak boleh membuat estimasi panen. Estimasi tetap dari trigger Supabase saat fase `berbunga`.
12. Jangan refactor besar-besaran.