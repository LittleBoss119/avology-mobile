import type {
  ActivityRealizationStatus,
  CareActivityType,
  CareTargetType,
} from "@/src/features/schedules/schedules.types";

export const CARE_ACTIVITY_EDIT_WINDOW_HOURS = 24;
export const CARE_ACTIVITY_EDIT_WINDOW_MS = CARE_ACTIVITY_EDIT_WINDOW_HOURS * 60 * 60 * 1000;

export type CareActivity = {
  id: string;
  farm_id: string;
  task_id: string | null;
  tree_id: string | null;
  target_type: CareTargetType;
  target_block_name: string | null;
  activity_type: CareActivityType;
  realization_status: ActivityRealizationStatus;
  notes: string | null;
  reported_by: string;
  reported_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  edited_at: string | null;
  edited_by: string | null;
  edit_reason: string | null;
  edit_count: number;
  care_tasks?: {
    id: string;
    title: string;
    task_date: string;
    status: string;
  } | null;
  trees?: {
    id: string;
    code: string;
    row_label: string;
    column_number: number;
    variety: string;
  } | null;
};

export type SubmitCareRealizationPayload = {
  farmId: string;
  taskId: string;
  realizationStatus: ActivityRealizationStatus;
  notes: string;
};

export type UpdateCareRealizationPayload = {
  farmId: string;
  activityId: string;
  realizationStatus: ActivityRealizationStatus;
  notes: string;
  editReason: string;
};

export function wasCareActivityEdited(activity: CareActivity) {
  return Boolean(activity.edited_at) || activity.edit_count > 0;
}

export function getCareActivityEditBlockedReason(
  activity: CareActivity,
  userId?: string | null,
  now = new Date()
): string | null {
  if (!userId) {
    return "Session user tidak ditemukan.";
  }

  if (activity.deleted_at) {
    return "Laporan ini sudah dihapus.";
  }

  if (activity.reported_by !== userId) {
    return "Worker hanya bisa mengedit laporan yang dibuat sendiri.";
  }

  const reportedAt = new Date(activity.reported_at).getTime();
  const currentTime = now.getTime();

  if (Number.isNaN(reportedAt)) {
    return "Tanggal laporan tidak valid.";
  }

  if (currentTime - reportedAt > CARE_ACTIVITY_EDIT_WINDOW_MS) {
    return `Laporan hanya bisa diedit maksimal ${CARE_ACTIVITY_EDIT_WINDOW_HOURS} jam setelah dibuat.`;
  }

  return null;
}

export function canEditCareActivity(
  activity: CareActivity,
  userId?: string | null,
  now = new Date()
) {
  return getCareActivityEditBlockedReason(activity, userId, now) === null;
}
