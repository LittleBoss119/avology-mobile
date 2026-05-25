import { supabase } from "@/src/lib/supabase";
import { getPendingWorkerRequests } from "@/src/features/farms/farms.api";
import { getUpcomingHarvestEstimatesByFarm } from "@/src/features/harvest/harvestRecords.api";
import { getTodayInputDate } from "@/src/features/schedules/schedule.utils";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import type { AttentionTree } from "@/src/features/trees/treeCondition.api";
import type { OwnerDashboardData } from "./dashboard.types";

const TASK_DASHBOARD_SELECT = `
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

const ATTENTION_TREE_SELECT = `
  id,
  farm_id,
  code,
  variety,
  row_label,
  column_number,
  current_condition,
  last_note,
  updated_at
`;

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Gagal memuat dashboard owner.";
}

async function getCount(query: PromiseLike<{ count: number | null; error: unknown }>) {
  const { count, error } = await query;

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return count ?? 0;
}

export async function getOwnerDashboardData(farmId: string): Promise<OwnerDashboardData> {
  if (!farmId) {
    throw new Error("Farm aktif tidak ditemukan. Silakan login ulang.");
  }

  const today = getTodayInputDate();

  const [
    totalTrees,
    healthyTrees,
    problemTrees,
    todayTasksResult,
    pendingRequests,
    activeWorkers,
    attentionTreesResult,
    upcomingHarvestEstimates,
  ] = await Promise.all([
    getCount(
      supabase
        .from("trees")
        .select("id", { count: "exact", head: true })
        .eq("farm_id", farmId)
        .eq("is_archived", false)
        .is("deleted_at", null)
    ),
    getCount(
      supabase
        .from("trees")
        .select("id", { count: "exact", head: true })
        .eq("farm_id", farmId)
        .eq("is_archived", false)
        .is("deleted_at", null)
        .eq("current_condition", "sehat")
    ),
    getCount(
      supabase
        .from("trees")
        .select("id", { count: "exact", head: true })
        .eq("farm_id", farmId)
        .eq("is_archived", false)
        .is("deleted_at", null)
        .neq("current_condition", "sehat")
    ),
    supabase
      .from("care_tasks")
      .select(TASK_DASHBOARD_SELECT)
      .eq("farm_id", farmId)
      .eq("task_date", today)
      .is("deleted_at", null)
      .neq("status", "dibatalkan")
      .order("created_at", { ascending: false }),
    getPendingWorkerRequests(farmId),
    getCount(
      supabase
        .from("farm_members")
        .select("id", { count: "exact", head: true })
        .eq("farm_id", farmId)
        .eq("role", "worker")
        .eq("status", "active")
    ),
    supabase
      .from("trees")
      .select(ATTENTION_TREE_SELECT)
      .eq("farm_id", farmId)
      .eq("is_archived", false)
      .is("deleted_at", null)
      .neq("current_condition", "sehat")
      .order("updated_at", { ascending: false })
      .limit(5),
    getUpcomingHarvestEstimatesByFarm({ farmId, limit: 3 }),
  ]);

  if (todayTasksResult.error) {
    throw new Error(getErrorMessage(todayTasksResult.error));
  }

  if (attentionTreesResult.error) {
    throw new Error(getErrorMessage(attentionTreesResult.error));
  }

  const todayTasks = (todayTasksResult.data ?? []) as CareTask[];
  const attentionTrees = (attentionTreesResult.data ?? []) as AttentionTree[];

  return {
    metrics: {
      totalTrees,
      healthyTrees,
      problemTrees,
      todayTasks: todayTasks.length,
      completedTodayTasks: todayTasks.filter((task) => task.status === "selesai").length,
      unfinishedTodayTasks: todayTasks.filter((task) => task.status === "belum_dikerjakan").length,
      pendingWorkerRequests: pendingRequests.length,
      activeWorkers,
    },
    todayTasks,
    attentionTrees,
    upcomingHarvestEstimates,
  };
}
