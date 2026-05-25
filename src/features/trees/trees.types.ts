export type TreeConditionStatus =
  | "sehat"
  | "perlu_perhatian"
  | "terserang_hama"
  | "terindikasi_penyakit"
  | "rusak"
  | "mati";

export type GrowthPhase =
  | "awal_tanam"
  | "vegetatif"
  | "berbunga"
  | "berbuah"
  | "siap_panen"
  | "selesai_panen";

export type Tree = {
  id: string;
  farm_id: string;
  /**
   * Display code hasil generate dari row_label + column_number.
   * Contoh: A-13. Tidak diinput manual lagi.
   */
  code: string;
  row_label: string;
  column_number: number;
  variety: string;
  planted_at: string | null;
  /** Legacy/deprecated. Jangan dipakai untuk input lokasi pohon baru. */
  block_name: string | null;
  /** Legacy/deprecated. Tidak dipakai di UI P0.5. */
  location_note?: string | null;
  current_growth_phase: GrowthPhase;
  current_condition: TreeConditionStatus;
  last_note: string | null;
  is_archived: boolean;
  archived_at: string | null;
  archived_by: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  deleted_by: string | null;
};

export type DeleteTreeResult = {
  action: "hard_deleted" | "soft_deleted";
  has_related_records: boolean;
};

export type TreeFormValues = {
  row_label: string;
  column_number: string;
  variety: string;
  planted_at: string;
  current_growth_phase: GrowthPhase;
  current_condition: TreeConditionStatus;
  last_note: string;
};

export type CreateTreePayload = TreeFormValues & {
  farm_id: string;
};

export type UpdateTreePayload = TreeFormValues & {
  tree_id: string;
  farm_id: string;
};

export const GROWTH_PHASE_OPTIONS: Array<{
  label: string;
  value: GrowthPhase;
}> = [
  { label: "Awal Tanam", value: "awal_tanam" },
  { label: "Vegetatif", value: "vegetatif" },
  { label: "Berbunga", value: "berbunga" },
  { label: "Berbuah", value: "berbuah" },
  { label: "Siap Panen", value: "siap_panen" },
  { label: "Selesai Panen", value: "selesai_panen" },
];

export const TREE_CONDITION_OPTIONS: Array<{
  label: string;
  value: TreeConditionStatus;
}> = [
  { label: "Sehat", value: "sehat" },
  { label: "Perlu Perhatian", value: "perlu_perhatian" },
  { label: "Terserang Hama", value: "terserang_hama" },
  { label: "Terindikasi Penyakit", value: "terindikasi_penyakit" },
  { label: "Rusak", value: "rusak" },
  { label: "Mati", value: "mati" },
];

export const DEFAULT_TREE_FORM_VALUES: TreeFormValues = {
  row_label: "A",
  column_number: "1",
  variety: "",
  planted_at: "",
  current_growth_phase: "awal_tanam",
  current_condition: "sehat",
  last_note: "",
};
