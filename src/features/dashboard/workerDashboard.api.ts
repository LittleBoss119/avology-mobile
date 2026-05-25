import { getWorkerCareTasks } from "@/src/features/schedules/schedules.api";
import type { WorkerDashboardData } from "./dashboard.types";

export async function getWorkerDashboardData(farmId: string): Promise<WorkerDashboardData> {
  if (!farmId) {
    throw new Error("Farm aktif tidak ditemukan. Silakan login ulang.");
  }

  const todayTasks = await getWorkerCareTasks({ farmId, onlyToday: true });
  const unfinishedTasks = todayTasks.filter((task) => task.status === "belum_dikerjakan");

  return {
    metrics: {
      todayTasks: todayTasks.length,
      unfinishedTasks: unfinishedTasks.length,
      completedTasks: todayTasks.filter((task) => task.status === "selesai").length,
      delayedTasks: todayTasks.filter((task) => task.status === "tertunda").length,
    },
    todayTasks,
    nextUnfinishedTask: unfinishedTasks[0] ?? null,
  };
}
