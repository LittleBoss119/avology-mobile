import { supabase } from "@/src/lib/supabase";
import type { TreeConditionStatus } from "./trees.types";
import { TREE_CONDITION_OPTIONS } from "./trees.types";

export type SelectableTree = {
  id: string;
  farm_id: string;
  code: string;
  row_label: string;
  column_number: number;
  variety: string;
  current_condition: TreeConditionStatus;
  last_note: string | null;
};

export type AttentionTree = SelectableTree & {
  updated_at: string | null;
};

export const TREE_CONDITION_FORM_OPTIONS: Array<{
  value: TreeConditionStatus;
  label: string;
  description: string;
}> = TREE_CONDITION_OPTIONS.map((option) => {
  const descriptions: Record<TreeConditionStatus, string> = {
    sehat: "Tidak ada gejala masalah.",
    perlu_perhatian: "Ada tanda awal yang perlu dipantau.",
    terserang_hama: "Ada indikasi serangan hama.",
    terindikasi_penyakit: "Ada gejala penyakit tanaman.",
    rusak: "Ada kerusakan fisik pada pohon.",
    mati: "Pohon mati atau tidak produktif.",
  };

  return {
    value: option.value,
    label: option.label,
    description: descriptions[option.value],
  };
});

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Terjadi kesalahan pada Supabase.";
}

export function formatConditionLabel(value: TreeConditionStatus) {
  return (
    TREE_CONDITION_OPTIONS.find((option) => option.value === value)?.label ??
    value
  );
}

export async function getSelectableTrees(farmId: string): Promise<SelectableTree[]> {
  const { data, error } = await supabase
    .from("trees")
    .select("id, farm_id, code, row_label, column_number, variety, current_condition, last_note")
    .eq("farm_id", farmId)
    .eq("is_archived", false)
    .is("deleted_at", null)
    .order("row_label", { ascending: true })
    .order("column_number", { ascending: true });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as SelectableTree[];
}

export async function getTreeForConditionReport(params: {
  farmId: string;
  treeId: string;
}): Promise<SelectableTree> {
  const { farmId, treeId } = params;

  const { data, error } = await supabase
    .from("trees")
    .select("id, farm_id, code, row_label, column_number, variety, current_condition, last_note")
    .eq("farm_id", farmId)
    .eq("id", treeId)
    .eq("is_archived", false)
    .is("deleted_at", null)
    .single();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data as SelectableTree;
}

export async function submitTreeConditionReport(params: {
  farmId: string;
  treeId: string;
  conditionStatus: TreeConditionStatus;
  symptoms: string;
  notes: string;
}) {
  const { farmId, treeId, conditionStatus, symptoms, notes } = params;

  const cleanSymptoms = symptoms.trim();
  const cleanNotes = notes.trim();

  if (!farmId) {
    throw new Error("Farm aktif tidak ditemukan. Silakan login ulang.");
  }

  if (!treeId) {
    throw new Error("Pohon wajib dipilih.");
  }

  if (!conditionStatus) {
    throw new Error("Status kondisi wajib dipilih.");
  }

  if (conditionStatus !== "sehat" && !cleanSymptoms && !cleanNotes) {
    throw new Error(
      "Gejala atau catatan wajib diisi untuk kondisi yang tidak sehat."
    );
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(getErrorMessage(userError));
  }

  if (!user) {
    throw new Error("Session pengguna tidak ditemukan. Silakan login ulang.");
  }

  const tree = await getTreeForConditionReport({ farmId, treeId });

  const { data, error } = await supabase
    .from("tree_condition_records")
    .insert({
      farm_id: farmId,
      tree_id: tree.id,
      condition_status: conditionStatus,
      symptoms: cleanSymptoms || null,
      notes: cleanNotes || null,
      reported_by: user.id,
      reported_at: new Date().toISOString(),
    })
    .select("id, farm_id, tree_id, condition_status, reported_at")
    .single();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export type TreeConditionRecord = {
  id: string;
  farm_id: string;
  tree_id: string;
  condition_status: TreeConditionStatus;
  symptoms: string | null;
  notes: string | null;
  reported_by: string;
  reported_at: string;
  created_at: string;
};

export async function getTreeConditionHistory(params: {
  farmId: string;
  treeId: string;
  limit?: number;
}): Promise<TreeConditionRecord[]> {
  const { farmId, treeId, limit = 20 } = params;

  const { data, error } = await supabase
    .from("tree_condition_records")
    .select(
      "id, farm_id, tree_id, condition_status, symptoms, notes, reported_by, reported_at, created_at"
    )
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .order("reported_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as TreeConditionRecord[];
}

export async function getAttentionTrees(farmId: string): Promise<AttentionTree[]> {
  const { data, error } = await supabase
    .from("trees")
    .select(
      "id, farm_id, code, row_label, column_number, variety, current_condition, last_note, updated_at"
    )
    .eq("farm_id", farmId)
    .eq("is_archived", false)
    .is("deleted_at", null)
    .neq("current_condition", "sehat")
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as AttentionTree[];
}
