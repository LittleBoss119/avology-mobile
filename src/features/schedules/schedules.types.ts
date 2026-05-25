export type CareActivityType =
  | "penyiraman"
  | "pemupukan"
  | "pemangkasan"
  | "sanitasi_lahan"
  | "pengendalian_hama"
  | "pengendalian_penyakit"
  | "lainnya";

export type CareTargetType = "farm" | "block" | "tree";
export type ScheduleStatus = "active" | "cancelled";
export type TaskStatus = "belum_dikerjakan" | "selesai" | "tertunda" | "dibatalkan";
export type ActivityRealizationStatus = "selesai" | "tertunda";

export type CareSchedule = {
  id: string;
  farm_id: string;
  sop_id: string | null;
  title: string;
  activity_type: CareActivityType;
  target_type: CareTargetType;
  target_tree_id: string | null;
  target_block_name: string | null;
  scheduled_date: string;
  due_time: string | null;
  is_recurring: boolean;
  frequency_rule: string | null;
  instructions: string;
  assigned_to: string | null;
  status: ScheduleStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type CareTask = {
  id: string;
  farm_id: string;
  schedule_id: string | null;
  title: string;
  activity_type: CareActivityType;
  target_type: CareTargetType;
  target_tree_id: string | null;
  target_block_name: string | null;
  task_date: string;
  due_time: string | null;
  assigned_to: string | null;
  status: TaskStatus;
  instructions: string | null;
  created_by: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  trees?: {
    id: string;
    code: string;
    row_label: string;
    column_number: number;
    variety: string;
  } | null;
};

export type ScheduleFormValues = {
  sop_id: string;
  title: string;
  activity_type: CareActivityType;
  target_type: CareTargetType;
  target_tree_id: string;
  target_block_name: string;
  scheduled_date: string;
  instructions: string;
};

export type CreateCareSchedulePayload = ScheduleFormValues & {
  farm_id: string;
};

export const CARE_ACTIVITY_TYPE_OPTIONS: Array<{
  label: string;
  value: CareActivityType;
}> = [
  { label: "Penyiraman", value: "penyiraman" },
  { label: "Pemupukan", value: "pemupukan" },
  { label: "Pemangkasan", value: "pemangkasan" },
  { label: "Sanitasi Lahan", value: "sanitasi_lahan" },
  { label: "Pengendalian Hama", value: "pengendalian_hama" },
  { label: "Pengendalian Penyakit", value: "pengendalian_penyakit" },
  { label: "Lainnya", value: "lainnya" },
];

export const CARE_TARGET_TYPE_OPTIONS: Array<{
  label: string;
  value: CareTargetType;
}> = [
  { label: "Seluruh Kebun", value: "farm" },
  { label: "Blok", value: "block" },
  { label: "Pohon", value: "tree" },
];

export const TASK_STATUS_OPTIONS: Array<{
  label: string;
  value: TaskStatus;
}> = [
  { label: "Belum Dikerjakan", value: "belum_dikerjakan" },
  { label: "Selesai", value: "selesai" },
  { label: "Tertunda", value: "tertunda" },
  { label: "Dibatalkan", value: "dibatalkan" },
];

export const REALIZATION_STATUS_OPTIONS: Array<{
  label: string;
  value: ActivityRealizationStatus;
}> = [
  { label: "Selesai", value: "selesai" },
  { label: "Tertunda", value: "tertunda" },
];

export const DEFAULT_SCHEDULE_FORM_VALUES: ScheduleFormValues = {
  sop_id: "",
  title: "",
  activity_type: "pemupukan",
  target_type: "tree",
  target_tree_id: "",
  target_block_name: "",
  scheduled_date: "",
  instructions: "",
};
