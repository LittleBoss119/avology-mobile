import { supabase } from "@/src/lib/supabase";
import type {
  CareSchedule,
  CareTask,
  CreateCareSchedulePayload,
  ScheduleFormValues,
} from "./schedules.types";

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Terjadi kesalahan pada Supabase.";
}

function validateScheduleForm(values: ScheduleFormValues) {
  const title = values.title.trim();
  const instructions = values.instructions.trim();
  const targetBlockName = values.target_block_name.trim();

  if (!title) {
    throw new Error("Judul jadwal wajib diisi.");
  }

  if (!values.scheduled_date) {
    throw new Error("Tanggal jadwal wajib dipilih.");
  }

  if (!instructions) {
    throw new Error("Instruksi perawatan wajib diisi.");
  }

  if (values.target_type === "tree" && !values.target_tree_id) {
    throw new Error("Target pohon wajib dipilih.");
  }

  if (values.target_type === "block" && !targetBlockName) {
    throw new Error("Nama blok wajib diisi untuk target blok.");
  }
}

function normalizeScheduleValues(values: ScheduleFormValues) {
  const cleanSopId = values.sop_id.trim();
  const cleanTitle = values.title.trim();
  const cleanInstructions = values.instructions.trim();
  const cleanBlock = values.target_block_name.trim();

  return {
    sop_id: cleanSopId || null,
    title: cleanTitle,
    instructions: cleanInstructions,
    activity_type: values.activity_type,
    target_type: values.target_type,
    target_tree_id: values.target_type === "tree" ? values.target_tree_id : null,
    target_block_name: values.target_type === "block" ? cleanBlock : null,
    scheduled_date: values.scheduled_date,
  };
}

function isRealizedStatus(status: CareTask["status"]) {
  return status === "selesai" || status === "tertunda";
}

function dedupeTasksBySchedule(tasks: CareTask[]) {
  const map = new Map<string, CareTask>();

  for (const task of tasks) {
    const key = task.schedule_id ?? task.id;
    const existing = map.get(key);

    if (!existing) {
      map.set(key, task);
      continue;
    }

    // Prefer the non-cancelled task, then the newest updated task. This guards the UI
    // from duplicate task rows caused by accidental double insert or database trigger overlap.
    if (existing.status === "dibatalkan" && task.status !== "dibatalkan") {
      map.set(key, task);
      continue;
    }

    const existingTime = new Date(existing.updated_at ?? existing.created_at).getTime();
    const taskTime = new Date(task.updated_at ?? task.created_at).getTime();
    if (taskTime > existingTime) {
      map.set(key, task);
    }
  }

  return Array.from(map.values());
}

const TASK_SELECT = `
  id,
  farm_id,
  schedule_id,
  title,
  activity_type,
  target_type,
  target_tree_id,
  target_block_name,
  task_date,
  due_time,
  assigned_to,
  status,
  instructions,
  created_by,
  completed_at,
  created_at,
  updated_at,
  deleted_at,
  trees (
    id,
    code,
    row_label,
    column_number,
    variety
  )
`;

async function getCurrentUserId() {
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

  return user.id;
}

async function getExistingTaskBySchedule(params: {
  farmId: string;
  scheduleId: string;
}): Promise<CareTask | null> {
  const { data, error } = await supabase
    .from("care_tasks")
    .select(TASK_SELECT)
    .eq("farm_id", params.farmId)
    .eq("schedule_id", params.scheduleId)
    .is("deleted_at", null)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle<CareTask>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data ?? null;
}

export async function getCareScheduleSopId(params: {
  farmId: string;
  scheduleId: string;
}): Promise<string | null> {
  const { data, error } = await supabase
    .from("care_schedules")
    .select("sop_id")
    .eq("farm_id", params.farmId)
    .eq("id", params.scheduleId)
    .is("deleted_at", null)
    .maybeSingle<{ sop_id: string | null }>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data?.sop_id ?? null;
}

async function assertTaskEditable(task: CareTask) {
  if (isRealizedStatus(task.status)) {
    throw new Error("Jadwal yang sudah direalisasikan tidak bisa diedit atau dihapus.");
  }

  const { count, error } = await supabase
    .from("care_activities")
    .select("id", { count: "exact", head: true })
    .eq("farm_id", task.farm_id)
    .eq("task_id", task.id)
    .is("deleted_at", null);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  if ((count ?? 0) > 0) {
    throw new Error("Jadwal ini sudah punya laporan realisasi, jadi tidak aman untuk diedit atau dihapus.");
  }
}

export async function createCareScheduleWithTask(
  payload: CreateCareSchedulePayload
): Promise<CareTask> {
  validateScheduleForm(payload);

  const userId = await getCurrentUserId();
  const normalized = normalizeScheduleValues(payload);

  const { data: schedule, error: scheduleError } = await supabase
    .from("care_schedules")
    .insert({
      farm_id: payload.farm_id,
      ...normalized,
      due_time: null,
      is_recurring: false,
      frequency_rule: null,
      assigned_to: null,
      status: "active",
      created_by: userId,
    })
    .select("*")
    .single<CareSchedule>();

  if (scheduleError) {
    throw new Error(getErrorMessage(scheduleError));
  }

  // Some database setups may already have a trigger that creates care_tasks from
  // care_schedules. If it exists, reuse that task instead of creating twins.
  const existingTask = await getExistingTaskBySchedule({
    farmId: payload.farm_id,
    scheduleId: schedule.id,
  });

  if (existingTask) {
    return existingTask;
  }

  const { data: task, error: taskError } = await supabase
    .from("care_tasks")
    .insert({
      farm_id: payload.farm_id,
      schedule_id: schedule.id,
      title: normalized.title,
      activity_type: normalized.activity_type,
      target_type: normalized.target_type,
      target_tree_id: normalized.target_tree_id,
      target_block_name: normalized.target_block_name,
      task_date: normalized.scheduled_date,
      due_time: null,
      assigned_to: null,
      status: "belum_dikerjakan",
      instructions: normalized.instructions,
      created_by: userId,
    })
    .select(TASK_SELECT)
    .single<CareTask>();

  if (taskError) {
    await supabase.from("care_schedules").delete().eq("id", schedule.id);
    throw new Error(getErrorMessage(taskError));
  }

  return task;
}

export async function updateCareScheduleTask(params: {
  farmId: string;
  taskId: string;
  values: ScheduleFormValues;
}): Promise<CareTask> {
  const { farmId, taskId, values } = params;
  validateScheduleForm(values);

  const task = await getCareTaskById({ farmId, taskId });
  await assertTaskEditable(task);

  const normalized = normalizeScheduleValues(values);
  const now = new Date().toISOString();

  if (task.schedule_id) {
    const { error: scheduleError } = await supabase
      .from("care_schedules")
      .update({
        sop_id: normalized.sop_id,
        title: normalized.title,
        activity_type: normalized.activity_type,
        target_type: normalized.target_type,
        target_tree_id: normalized.target_tree_id,
        target_block_name: normalized.target_block_name,
        scheduled_date: normalized.scheduled_date,
        instructions: normalized.instructions,
        updated_at: now,
      })
      .eq("farm_id", farmId)
      .eq("id", task.schedule_id)
      .is("deleted_at", null);

    if (scheduleError) {
      throw new Error(getErrorMessage(scheduleError));
    }
  }

  const { data: updatedTask, error: taskError } = await supabase
    .from("care_tasks")
    .update({
      title: normalized.title,
      activity_type: normalized.activity_type,
      target_type: normalized.target_type,
      target_tree_id: normalized.target_tree_id,
      target_block_name: normalized.target_block_name,
      task_date: normalized.scheduled_date,
      instructions: normalized.instructions,
      updated_at: now,
    })
    .eq("farm_id", farmId)
    .eq("id", taskId)
    .is("deleted_at", null)
    .select(TASK_SELECT)
    .single<CareTask>();

  if (taskError) {
    throw new Error(getErrorMessage(taskError));
  }

  return updatedTask;
}

export async function getOwnerCareTasks(farmId: string): Promise<CareTask[]> {
  const { data, error } = await supabase
    .from("care_tasks")
    .select(TASK_SELECT)
    .eq("farm_id", farmId)
    .is("deleted_at", null)
    .neq("status", "dibatalkan")
    .order("task_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return dedupeTasksBySchedule((data ?? []) as CareTask[]);
}

export async function getCareTaskById(params: {
  farmId: string;
  taskId: string;
}): Promise<CareTask> {
  const { farmId, taskId } = params;

  const { data, error } = await supabase
    .from("care_tasks")
    .select(TASK_SELECT)
    .eq("farm_id", farmId)
    .eq("id", taskId)
    .is("deleted_at", null)
    .single<CareTask>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function getWorkerCareTasks(params: {
  farmId: string;
  onlyToday?: boolean;
}): Promise<CareTask[]> {
  const { farmId, onlyToday = false } = params;
  const userId = await getCurrentUserId();

  let query = supabase
    .from("care_tasks")
    .select(TASK_SELECT)
    .eq("farm_id", farmId)
    .is("deleted_at", null)
    .neq("status", "dibatalkan")
    .or(`assigned_to.is.null,assigned_to.eq.${userId}`)
    .order("task_date", { ascending: true })
    .order("created_at", { ascending: false });

  if (onlyToday) {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    query = query.eq("task_date", `${year}-${month}-${day}`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return dedupeTasksBySchedule((data ?? []) as CareTask[]);
}

export async function getTodayCareTasks(farmId: string): Promise<CareTask[]> {
  return getWorkerCareTasks({ farmId, onlyToday: true });
}

export async function cancelCareTask(params: {
  farmId: string;
  taskId: string;
}): Promise<void> {
  const { farmId, taskId } = params;
  const task = await getCareTaskById({ farmId, taskId });
  await assertTaskEditable(task);

  const now = new Date().toISOString();

  const { error: taskError } = await supabase
    .from("care_tasks")
    .update({
      status: "dibatalkan",
      deleted_at: now,
      updated_at: now,
    })
    .eq("farm_id", farmId)
    .eq("id", taskId);

  if (taskError) {
    throw new Error(getErrorMessage(taskError));
  }

  if (task.schedule_id) {
    const { error: scheduleError } = await supabase
      .from("care_schedules")
      .update({
        status: "cancelled",
        deleted_at: now,
        updated_at: now,
      })
      .eq("farm_id", farmId)
      .eq("id", task.schedule_id);

    if (scheduleError) {
      throw new Error(getErrorMessage(scheduleError));
    }
  }
}
