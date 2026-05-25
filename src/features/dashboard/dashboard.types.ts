import type { AttentionTree } from "@/src/features/trees/treeCondition.api";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import type { HarvestEstimateRecord } from "@/src/features/harvest/harvestRecords.types";

export type OwnerDashboardMetrics = {
  totalTrees: number;
  healthyTrees: number;
  problemTrees: number;
  todayTasks: number;
  completedTodayTasks: number;
  unfinishedTodayTasks: number;
  pendingWorkerRequests: number;
  activeWorkers: number;
};

export type OwnerDashboardData = {
  metrics: OwnerDashboardMetrics;
  todayTasks: CareTask[];
  attentionTrees: AttentionTree[];
  upcomingHarvestEstimates: HarvestEstimateRecord[];
};

export type WorkerDashboardMetrics = {
  todayTasks: number;
  unfinishedTasks: number;
  completedTasks: number;
  delayedTasks: number;
};

export type WorkerDashboardData = {
  metrics: WorkerDashboardMetrics;
  todayTasks: CareTask[];
  nextUnfinishedTask: CareTask | null;
};
