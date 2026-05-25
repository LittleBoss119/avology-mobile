# P1 Decision Log - Avology

## Keputusan terbaru modul pohon, fase, dan panen

1. Riwayat pohon tidak lagi memakai headline "Timeline Pohon".
2. Gunakan judul "Riwayat Pohon".
3. Riwayat pohon dipisah dengan switch/tab:
   - Laporan: laporan kondisi dan realisasi perawatan.
   - Fase: catatan fase pertumbuhan.
4. Tab Laporan hanya menampilkan:
   - tree_condition_records
   - care_activities
5. Tab Fase hanya menampilkan:
   - growth_phase_records
6. Jangan tampilkan data awal pohon dibuat di Riwayat Pohon.
7. Jangan tampilkan estimasi panen di Riwayat Pohon.
8. Estimasi panen adalah data monitoring/prediksi, bukan event riwayat.
9. Estimasi panen hanya tampil di:
   - Detail Pohon
   - Dashboard Owner
   - Halaman Panen
10. growth_phase_records.phase_date adalah date-only.
11. Fase pertumbuhan di UI hanya menampilkan tanggal, bukan jam.
12. Hindari new Date("YYYY-MM-DD") untuk date-only string karena dapat menyebabkan bug timezone jam 07.00.
13. Sorting tab Fase:
   - phase_date desc
   - created_at desc sebagai secondary sort jika tanggal sama
14. Catatan panen realisasi masuk ke harvest_records dengan record_type = "realisasi".
15. Saat catat panen, owner boleh mencentang opsi "Tandai fase menjadi selesai panen".
16. Jika opsi itu aktif, app insert growth_phase_records phase = "selesai_panen", phase_date = harvest_date.
17. Jangan update trees.current_growth_phase langsung dari form panen. Biarkan trigger growth_phase_records yang mengupdate current_growth_phase.
18. Jangan ubah schema database kecuali benar-benar wajib.
19. Jangan refactor besar-besaran.
20. Jangan duplikasi logic estimasi panen di frontend.