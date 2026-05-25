import type { GrowthPhase } from "@/src/features/trees/trees.types";

export type GrowthPhaseRecord = {
  id: string;
  farm_id: string;
  tree_id: string;
  phase: GrowthPhase;
  phase_date: string;
  notes: string | null;
  recorded_by: string;
  created_at: string;
};

export type { HarvestRecord, HarvestRecordType } from "@/src/features/harvest/harvestRecords.types";

export type GrowthPhaseFormValues = {
  phase: GrowthPhase;
  phase_date: string;
  notes: string;
};

export type CreateGrowthPhaseRecordPayload = GrowthPhaseFormValues & {
  farm_id: string;
  tree_id: string;
};

export const DEFAULT_GROWTH_PHASE_FORM_VALUES: GrowthPhaseFormValues = {
  phase: "vegetatif",
  phase_date: "",
  notes: "",
};
