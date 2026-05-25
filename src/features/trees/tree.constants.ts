import type { GrowthPhase, TreeConditionStatus } from "./trees.types";

export const TREE_ROW_OPTIONS = Array.from({ length: 26 }, (_, index) => {
  const value = String.fromCharCode(65 + index);
  return {
    label: `Baris ${value}`,
    value,
  };
});

export const TREE_COLUMN_OPTIONS = Array.from({ length: 50 }, (_, index) => {
  const value = String(index + 1);
  return {
    label: `Kolom ${value.padStart(2, "0")}`,
    value,
  };
});

export const TREE_VARIETY_OPTIONS = [
  { label: "Pilih varietas", value: "" },
  { label: "Miki", value: "Miki" },
  { label: "Aligator", value: "Aligator" },
  { label: "Campuran / Lainnya", value: "Lainnya" },
];

export const TREE_STATUS_FILTER_OPTIONS: Array<{
  label: string;
  value: TreeConditionStatus | "all";
}> = [
  { label: "Semua status", value: "all" },
  { label: "Sehat", value: "sehat" },
  { label: "Perlu Perhatian", value: "perlu_perhatian" },
  { label: "Terserang Hama", value: "terserang_hama" },
  { label: "Terindikasi Penyakit", value: "terindikasi_penyakit" },
  { label: "Rusak", value: "rusak" },
  { label: "Mati", value: "mati" },
];

export const TREE_GROWTH_PHASE_FILTER_OPTIONS: Array<{
  label: string;
  value: GrowthPhase | "all";
}> = [
  { label: "Semua fase", value: "all" },
  { label: "Awal Tanam", value: "awal_tanam" },
  { label: "Vegetatif", value: "vegetatif" },
  { label: "Berbunga", value: "berbunga" },
  { label: "Berbuah", value: "berbuah" },
  { label: "Siap Panen", value: "siap_panen" },
  { label: "Selesai Panen", value: "selesai_panen" },
];
