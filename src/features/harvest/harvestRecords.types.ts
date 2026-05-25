import type { GrowthPhase } from "@/src/features/trees/trees.types";

export type HarvestRecordType = "estimasi" | "realisasi";

export type HarvestRecord = {
  id: string;
  farm_id: string;
  tree_id: string;
  record_type: HarvestRecordType;
  estimated_harvest_date: string | null;
  harvest_date: string | null;
  fruit_count: number | null;
  yield_estimate_kg: number | null;
  quality_note: string | null;
  notes: string | null;
  recorded_by: string | null;
  created_at: string;
  updated_at: string;
};

export type HarvestEstimateTree = {
  id: string;
  code: string;
  row_label: string;
  column_number: number;
  variety: string;
  current_growth_phase?: GrowthPhase | null;
};

export type HarvestEstimateRecord = HarvestRecord & {
  trees?: HarvestEstimateTree | HarvestEstimateTree[] | null;
};

export type FloweringPhaseSource = {
  id: string;
  farm_id: string;
  tree_id: string;
  phase: "berbunga";
  phase_date: string;
  notes: string | null;
  recorded_by: string;
  created_at: string;
};

export type HarvestEstimateContext = {
  estimate: HarvestRecord | null;
  floweringPhase: FloweringPhaseSource | null;
  currentGrowthPhase: GrowthPhase | null;
  isActiveEstimate: boolean;
};
