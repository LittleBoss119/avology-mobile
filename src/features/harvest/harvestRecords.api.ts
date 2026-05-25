import { supabase } from "@/src/lib/supabase";
import type { GrowthPhase } from "@/src/features/trees/trees.types";
import {
  getHarvestEstimateTreePhase,
  isActiveHarvestGrowthPhase,
} from "./harvestRecords.utils";
import type {
  FloweringPhaseSource,
  HarvestEstimateContext,
  HarvestEstimateRecord,
  HarvestRecord,
} from "./harvestRecords.types";

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Gagal memuat data estimasi panen.";
}

function getTodayInputDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function getHarvestRecordsByTree(params: {
  farmId: string;
  treeId: string;
  limit?: number;
}): Promise<HarvestRecord[]> {
  const { farmId, treeId, limit = 25 } = params;

  const { data, error } = await supabase
    .from("harvest_records")
    .select("*")
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .order("estimated_harvest_date", { ascending: false, nullsFirst: false })
    .order("harvest_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as HarvestRecord[];
}

export async function getLatestHarvestEstimateByTree(params: {
  farmId: string;
  treeId: string;
}): Promise<HarvestRecord | null> {
  const { farmId, treeId } = params;

  const { data, error } = await supabase
    .from("harvest_records")
    .select("*")
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .eq("record_type", "estimasi")
    .not("estimated_harvest_date", "is", null)
    .order("estimated_harvest_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return ((data ?? []) as HarvestRecord[])[0] ?? null;
}

export async function getLatestFloweringPhaseByTree(params: {
  farmId: string;
  treeId: string;
}): Promise<FloweringPhaseSource | null> {
  const { farmId, treeId } = params;

  const { data, error } = await supabase
    .from("growth_phase_records")
    .select("id, farm_id, tree_id, phase, phase_date, notes, recorded_by, created_at")
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .eq("phase", "berbunga")
    .order("phase_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return ((data ?? []) as FloweringPhaseSource[])[0] ?? null;
}

async function getCurrentGrowthPhaseByTree(params: {
  farmId: string;
  treeId: string;
}): Promise<GrowthPhase | null> {
  const { farmId, treeId } = params;

  const { data, error } = await supabase
    .from("trees")
    .select("current_growth_phase")
    .eq("farm_id", farmId)
    .eq("id", treeId)
    .maybeSingle();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data?.current_growth_phase ?? null) as GrowthPhase | null;
}

export async function getHarvestEstimateContextByTree(params: {
  farmId: string;
  treeId: string;
}): Promise<HarvestEstimateContext> {
  const [estimate, floweringPhase, currentGrowthPhase] = await Promise.all([
    getLatestHarvestEstimateByTree(params),
    getLatestFloweringPhaseByTree(params),
    getCurrentGrowthPhaseByTree(params),
  ]);

  return {
    estimate,
    floweringPhase,
    currentGrowthPhase,
    isActiveEstimate: Boolean(estimate?.estimated_harvest_date) && isActiveHarvestGrowthPhase(currentGrowthPhase),
  };
}

export async function getUpcomingHarvestEstimatesByFarm(params: {
  farmId: string;
  limit?: number;
  includePast?: boolean;
}): Promise<HarvestEstimateRecord[]> {
  const { farmId, limit = 3, includePast = false } = params;
  const today = getTodayInputDate();
  const queryLimit = Math.min(Math.max(limit * 5, 50), 200);

  let query = supabase
    .from("harvest_records")
    .select(
      `
        id,
        farm_id,
        tree_id,
        record_type,
        estimated_harvest_date,
        harvest_date,
        fruit_count,
        yield_estimate_kg,
        quality_note,
        notes,
        recorded_by,
        created_at,
        updated_at,
        trees (
          id,
          code,
          row_label,
          column_number,
          variety,
          current_growth_phase
        )
      `
    )
    .eq("farm_id", farmId)
    .eq("record_type", "estimasi")
    .not("estimated_harvest_date", "is", null)
    .order("estimated_harvest_date", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(queryLimit);

  if (!includePast) {
    query = query.gte("estimated_harvest_date", today);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return ((data ?? []) as HarvestEstimateRecord[])
    .filter((record) => isActiveHarvestGrowthPhase(getHarvestEstimateTreePhase(record)))
    .slice(0, limit);
}

export async function getNearestHarvestEstimate(params: {
  farmId: string;
}): Promise<HarvestEstimateRecord | null> {
  const records = await getUpcomingHarvestEstimatesByFarm({
    farmId: params.farmId,
    limit: 1,
  });

  return records[0] ?? null;
}
