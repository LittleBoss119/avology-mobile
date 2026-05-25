import { supabase } from "@/src/lib/supabase";
import type {
  CreateGrowthPhaseRecordPayload,
  GrowthPhaseFormValues,
  GrowthPhaseRecord,
} from "./growthPhase.types";

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Terjadi kesalahan pada Supabase.";
}

async function getCurrentUserId() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  if (!user) {
    throw new Error("Session tidak ditemukan. Silakan login ulang.");
  }

  return user.id;
}

function isValidDateInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime());
}

function validateGrowthPhase(values: GrowthPhaseFormValues & { tree_id?: string }) {
  if (!values.tree_id) {
    throw new Error("Pohon wajib valid sebelum mencatat fase.");
  }

  if (!values.phase) {
    throw new Error("Fase pertumbuhan wajib dipilih.");
  }

  if (!values.phase_date.trim()) {
    throw new Error("Tanggal fase wajib diisi.");
  }

  if (!isValidDateInput(values.phase_date.trim())) {
    throw new Error("Tanggal fase harus memakai format YYYY-MM-DD.");
  }
}

function normalizeGrowthPhase(values: GrowthPhaseFormValues) {
  return {
    phase: values.phase,
    phase_date: values.phase_date.trim(),
    notes: values.notes.trim() || null,
  };
}

export async function getGrowthPhaseRecordsByTree(params: {
  farmId: string;
  treeId: string;
  limit?: number;
}): Promise<GrowthPhaseRecord[]> {
  const { farmId, treeId, limit = 25 } = params;

  const { data, error } = await supabase
    .from("growth_phase_records")
    .select("*")
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .order("phase_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as GrowthPhaseRecord[];
}

export async function getLatestGrowthPhaseRecord(params: {
  farmId: string;
  treeId: string;
}): Promise<GrowthPhaseRecord | null> {
  const records = await getGrowthPhaseRecordsByTree({
    farmId: params.farmId,
    treeId: params.treeId,
    limit: 1,
  });

  return records[0] ?? null;
}

export async function createGrowthPhaseRecord(
  payload: CreateGrowthPhaseRecordPayload
): Promise<GrowthPhaseRecord> {
  validateGrowthPhase(payload);

  const userId = await getCurrentUserId();
  const normalized = normalizeGrowthPhase(payload);

  const { data, error } = await supabase
    .from("growth_phase_records")
    .insert({
      farm_id: payload.farm_id,
      tree_id: payload.tree_id,
      ...normalized,
      recorded_by: userId,
    })
    .select("*")
    .single<GrowthPhaseRecord>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export {
  getHarvestRecordsByTree,
  getLatestHarvestEstimateByTree,
} from "@/src/features/harvest/harvestRecords.api";
