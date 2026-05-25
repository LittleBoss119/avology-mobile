import type {
  CareActivityType,
  CareTargetType,
  CareTask,
  TaskStatus,
} from "./schedules.types";
import {
  CARE_ACTIVITY_TYPE_OPTIONS,
  CARE_TARGET_TYPE_OPTIONS,
  TASK_STATUS_OPTIONS,
} from "./schedules.types";
import { formatTreeDisplayCode } from "@/src/features/trees/tree.utils";

export function formatCareActivityType(value: CareActivityType) {
  return CARE_ACTIVITY_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function formatCareTargetType(value: CareTargetType) {
  return CARE_TARGET_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function formatTaskStatus(value: TaskStatus) {
  return TASK_STATUS_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

export function formatTaskStatusShort(value: TaskStatus) {
  const map: Record<TaskStatus, string> = {
    belum_dikerjakan: "Belum",
    selesai: "Selesai",
    tertunda: "Tertunda",
    dibatalkan: "Dibatalkan",
  };

  return map[value];
}

export function formatDate(value?: string | null) {
  if (!value) return "-";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value?: string | null) {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getTodayInputDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatTaskTarget(task: Pick<CareTask, "target_type" | "target_block_name" | "trees">) {
  if (task.target_type === "farm") return "Semua";
  if (task.target_type === "block") return task.target_block_name || "Target belum diisi";
  if (task.trees?.code) return formatTreeDisplayCode(task.trees);

  return "Target pohon";
}

export function isTaskDone(status: TaskStatus) {
  return status === "selesai" || status === "tertunda" || status === "dibatalkan";
}
