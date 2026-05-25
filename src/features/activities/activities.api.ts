import { supabase } from "@/src/lib/supabase";
import { getCareTaskById } from "@/src/features/schedules/schedules.api";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import type {
  CareActivity,
  SubmitCareRealizationPayload,
  UpdateCareRealizationPayload,
} from "./activities.types";

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Terjadi kesalahan pada Supabase.";
}

const ACTIVITY_SELECT = `
  id,
  farm_id,
  task_id,
  tree_id,
  target_type,
  target_block_name,
  activity_type,
  realization_status,
  notes,
  reported_by,
  reported_at,
  created_at,
  updated_at,
  deleted_at,
  edited_at,
  edited_by,
  edit_reason,
  edit_count,
  care_tasks (
    id,
    title,
    task_date,
    status
  ),
  trees (
    id,
    code,
    row_label,
    column_number,
    variety
  )
`;

export async function submitCareRealization(
  payload: SubmitCareRealizationPayload
): Promise<CareActivity> {
  const cleanNotes = payload.notes.trim();

  if (!payload.farmId) {
    throw new Error("Farm aktif tidak ditemukan. Silakan login ulang.");
  }

  if (!payload.taskId) {
    throw new Error("Tugas wajib dipilih.");
  }

  if (!cleanNotes) {
    throw new Error("Catatan realisasi wajib diisi.");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(getErrorMessage(userError));
  }

  if (!user) {
    throw new Error("Session tidak ditemukan. Silakan login ulang.");
  }

  const task: CareTask = await getCareTaskById({
    farmId: payload.farmId,
    taskId: payload.taskId,
  });

  if (task.status === "selesai" || task.status === "tertunda") {
    throw new Error("Tugas ini sudah memiliki realisasi. Gunakan edit laporan jika ada koreksi.");
  }

  const reportedAt = new Date().toISOString();

  const { data, error } = await supabase
    .from("care_activities")
    .insert({
      farm_id: payload.farmId,
      task_id: task.id,
      tree_id: task.target_type === "tree" ? task.target_tree_id : null,
      target_type: task.target_type,
      target_block_name: task.target_block_name,
      activity_type: task.activity_type,
      realization_status: payload.realizationStatus,
      notes: cleanNotes,
      reported_by: user.id,
      reported_at: reportedAt,
    })
    .select(ACTIVITY_SELECT)
    .single<CareActivity>();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Tugas ini sudah punya laporan realisasi.");
    }

    throw new Error(getErrorMessage(error));
  }

  // Database schema already has a security-definer trigger that syncs care_tasks
  // after a care_activities insert. This client-side update is only a fallback.
  // Worker accounts may not have direct update permission on care_tasks, so do not
  // fail the realization after the activity insert has succeeded.
  await supabase
    .from("care_tasks")
    .update({
      status: payload.realizationStatus,
      completed_at: payload.realizationStatus === "selesai" ? reportedAt : null,
      updated_at: reportedAt,
    })
    .eq("farm_id", payload.farmId)
    .eq("id", task.id);

  return data;
}

export async function updateCareRealization(
  payload: UpdateCareRealizationPayload
): Promise<CareActivity> {
  const cleanNotes = payload.notes.trim();
  const cleanEditReason = payload.editReason.trim();

  if (!payload.farmId) {
    throw new Error("Farm aktif tidak ditemukan. Silakan login ulang.");
  }

  if (!payload.activityId) {
    throw new Error("Laporan realisasi tidak ditemukan.");
  }

  if (!cleanNotes) {
    throw new Error("Catatan realisasi wajib diisi.");
  }

  if (!cleanEditReason) {
    throw new Error("Alasan perubahan wajib diisi.");
  }

  const { error } = await supabase.rpc("update_care_activity_safely", {
    p_activity_id: payload.activityId,
    p_realization_status: payload.realizationStatus,
    p_notes: cleanNotes,
    p_edit_reason: cleanEditReason,
  });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return getCareActivityById({
    farmId: payload.farmId,
    activityId: payload.activityId,
  });
}

export async function getCareActivitiesByFarm(farmId: string): Promise<CareActivity[]> {
  const { data, error } = await supabase
    .from("care_activities")
    .select(ACTIVITY_SELECT)
    .eq("farm_id", farmId)
    .is("deleted_at", null)
    .order("reported_at", { ascending: false });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as CareActivity[];
}

export async function getCareActivityById(params: {
  farmId: string;
  activityId: string;
}): Promise<CareActivity> {
  const { farmId, activityId } = params;

  const { data, error } = await supabase
    .from("care_activities")
    .select(ACTIVITY_SELECT)
    .eq("farm_id", farmId)
    .eq("id", activityId)
    .is("deleted_at", null)
    .single<CareActivity>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function getCareActivityByTask(params: {
  farmId: string;
  taskId: string;
}): Promise<CareActivity | null> {
  const { farmId, taskId } = params;

  const { data, error } = await supabase
    .from("care_activities")
    .select(ACTIVITY_SELECT)
    .eq("farm_id", farmId)
    .eq("task_id", taskId)
    .is("deleted_at", null)
    .maybeSingle<CareActivity>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data ?? null;
}

export async function getCareActivitiesByTree(params: {
  farmId: string;
  treeId: string;
  limit?: number;
}): Promise<CareActivity[]> {
  const { farmId, treeId, limit = 10 } = params;

  const { data, error } = await supabase
    .from("care_activities")
    .select(ACTIVITY_SELECT)
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .is("deleted_at", null)
    .order("reported_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as CareActivity[];
}
