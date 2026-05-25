import type { GrowthPhase } from "@/src/features/trees/trees.types";
import type { HarvestEstimateRecord, HarvestRecord } from "./harvestRecords.types";

export const ACTIVE_HARVEST_GROWTH_PHASES: GrowthPhase[] = [
  "berbunga",
  "berbuah",
  "siap_panen",
];

export function isActiveHarvestGrowthPhase(phase?: string | null) {
  return ACTIVE_HARVEST_GROWTH_PHASES.includes(phase as GrowthPhase);
}

export function formatHarvestDate(value?: string | null) {
  if (!value) return "-";

  const normalized = value.includes("T") ? value : `${value}T00:00:00`;
  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getHarvestEstimateStatusLabel(record?: Pick<HarvestRecord, "estimated_harvest_date"> | null) {
  if (!record?.estimated_harvest_date) return "Belum tersedia";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const estimateDate = new Date(`${record.estimated_harvest_date}T00:00:00`);
  if (Number.isNaN(estimateDate.getTime())) return "Tanggal tidak valid";

  const dayDiff = Math.round((estimateDate.getTime() - today.getTime()) / 86_400_000);

  if (dayDiff < 0) return "Lewat estimasi";
  if (dayDiff === 0) return "Estimasi hari ini";
  if (dayDiff <= 30) return `${dayDiff} hari lagi`;

  const monthDiff = Math.max(1, Math.round(dayDiff / 30));
  return `${monthDiff} bulan lagi`;
}

export function getHarvestEstimateTree(record: HarvestEstimateRecord) {
  const tree = record.trees;

  if (Array.isArray(tree)) {
    return tree[0] ?? null;
  }

  return tree ?? null;
}

export function getHarvestEstimateTreeCode(record: HarvestEstimateRecord) {
  const tree = getHarvestEstimateTree(record);
  if (!tree) return "-";

  if (tree.row_label && tree.column_number) {
    return `${tree.row_label}-${String(tree.column_number).padStart(2, "0")}`;
  }

  return tree.code || "-";
}

export function getHarvestEstimateTreeVariety(record: HarvestEstimateRecord) {
  return getHarvestEstimateTree(record)?.variety || "-";
}

export function getHarvestEstimateTreePhase(record: HarvestEstimateRecord) {
  return getHarvestEstimateTree(record)?.current_growth_phase ?? null;
}
