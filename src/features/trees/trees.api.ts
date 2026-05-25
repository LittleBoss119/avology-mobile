import { supabase } from "@/src/lib/supabase";
import type {
  CreateTreePayload,
  DeleteTreeResult,
  Tree,
  UpdateTreePayload,
} from "./trees.types";
import {
  buildTreeDisplayCode,
  getInitialGrowthPhaseFromPlantedAt,
  normalizeTreeColumnNumber,
  normalizeTreeRowLabel,
} from "./tree.utils";

export type TreeListMode = "active" | "archived";

function parseSupabaseError(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: string }).message);
  }

  return "Terjadi kesalahan pada Supabase.";
}

function normalizePosition(payload: { row_label: string; column_number: string }) {
  const rowLabel = normalizeTreeRowLabel(payload.row_label);
  const columnNumber = normalizeTreeColumnNumber(payload.column_number);

  if (!rowLabel || !/^[A-Z]{1,4}$/.test(rowLabel)) {
    throw new Error("Baris pohon hanya boleh huruf A-Z, maksimal 4 karakter.");
  }

  if (Number.isNaN(columnNumber) || columnNumber <= 0) {
    throw new Error("Kolom pohon harus berupa angka positif.");
  }

  return {
    row_label: rowLabel,
    column_number: columnNumber,
    code: buildTreeDisplayCode(rowLabel, columnNumber),
  };
}

export async function getTreesByFarm(params: {
  farmId: string;
  mode?: TreeListMode;
}): Promise<Tree[]> {
  const { farmId, mode = "active" } = params;

  let query = supabase
    .from("trees")
    .select("*")
    .eq("farm_id", farmId)
    .order("row_label", { ascending: true })
    .order("column_number", { ascending: true });

  if (mode === "active") {
    query = query.eq("is_archived", false).is("deleted_at", null);
  }

  if (mode === "archived") {
    query = query.eq("is_archived", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(parseSupabaseError(error));
  }

  return (data ?? []) as Tree[];
}

export async function getTreeById(params: {
  farmId: string;
  treeId: string;
  includeArchived?: boolean;
}): Promise<Tree> {
  const { farmId, treeId, includeArchived = false } = params;

  let query = supabase
    .from("trees")
    .select("*")
    .eq("farm_id", farmId)
    .eq("id", treeId);

  if (!includeArchived) {
    query = query.eq("is_archived", false).is("deleted_at", null);
  }

  const { data, error } = await query.single();

  if (error) {
    throw new Error(parseSupabaseError(error));
  }

  return data as Tree;
}

export async function checkTreePositionExists(params: {
  farmId: string;
  rowLabel: string;
  columnNumber: string | number;
  ignoredTreeId?: string;
}) {
  const { farmId, rowLabel, columnNumber, ignoredTreeId } = params;
  const normalizedRow = normalizeTreeRowLabel(rowLabel);
  const normalizedColumn = normalizeTreeColumnNumber(columnNumber);

  let query = supabase
    .from("trees")
    .select("id")
    .eq("farm_id", farmId)
    .eq("row_label", normalizedRow)
    .eq("column_number", normalizedColumn)
    .is("deleted_at", null)
    .limit(1);

  if (ignoredTreeId) {
    query = query.neq("id", ignoredTreeId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(parseSupabaseError(error));
  }

  return (data ?? []).length > 0;
}

export async function createTree(payload: CreateTreePayload): Promise<Tree> {
  const position = normalizePosition(payload);

  const positionExists = await checkTreePositionExists({
    farmId: payload.farm_id,
    rowLabel: position.row_label,
    columnNumber: position.column_number,
  });

  if (positionExists) {
    throw new Error(`Posisi pohon ${position.code} sudah digunakan di kebun ini.`);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(parseSupabaseError(userError));
  }

  if (!user) {
    throw new Error("Session tidak ditemukan. Silakan login ulang.");
  }

  const { data, error } = await supabase
    .from("trees")
    .insert({
      farm_id: payload.farm_id,
      code: position.code,
      row_label: position.row_label,
      column_number: position.column_number,
      variety: payload.variety.trim(),
      planted_at: payload.planted_at.trim() || null,
      block_name: null,
      current_growth_phase: getInitialGrowthPhaseFromPlantedAt(payload.planted_at),
      current_condition: payload.current_condition,
      last_note: payload.last_note.trim() || null,
      is_archived: false,
      archived_at: null,
      archived_by: null,
      deleted_at: null,
      deleted_by: null,
      created_by: user.id,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error(`Posisi pohon ${position.code} sudah digunakan di kebun ini.`);
    }

    throw new Error(parseSupabaseError(error));
  }

  return data as Tree;
}

export async function updateTree(payload: UpdateTreePayload): Promise<Tree> {
  const position = normalizePosition(payload);

  const positionExists = await checkTreePositionExists({
    farmId: payload.farm_id,
    rowLabel: position.row_label,
    columnNumber: position.column_number,
    ignoredTreeId: payload.tree_id,
  });

  if (positionExists) {
    throw new Error(`Posisi pohon ${position.code} sudah digunakan oleh pohon lain.`);
  }

  const { data, error } = await supabase
    .from("trees")
    .update({
      code: position.code,
      row_label: position.row_label,
      column_number: position.column_number,
      variety: payload.variety.trim(),
      planted_at: payload.planted_at.trim() || null,
      block_name: null,
      current_condition: payload.current_condition,
      last_note: payload.last_note.trim() || null,
    })
    .eq("id", payload.tree_id)
    .eq("farm_id", payload.farm_id)
    .eq("is_archived", false)
    .is("deleted_at", null)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error(`Posisi pohon ${position.code} sudah digunakan oleh pohon lain.`);
    }

    throw new Error(parseSupabaseError(error));
  }

  return data as Tree;
}

export async function archiveTree(params: {
  farmId: string;
  treeId: string;
}): Promise<void> {
  const { farmId, treeId } = params;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(parseSupabaseError(userError));
  }

  if (!user) {
    throw new Error("Session tidak ditemukan. Silakan login ulang.");
  }

  const { error } = await supabase
    .from("trees")
    .update({
      is_archived: true,
      archived_at: new Date().toISOString(),
      archived_by: user.id,
      deleted_at: null,
      deleted_by: null,
    })
    .eq("farm_id", farmId)
    .eq("id", treeId)
    .is("deleted_at", null);

  if (error) {
    throw new Error(parseSupabaseError(error));
  }
}

export async function restoreTree(params: {
  farmId: string;
  treeId: string;
}): Promise<void> {
  const { farmId, treeId } = params;

  const { error } = await supabase
    .from("trees")
    .update({
      is_archived: false,
      archived_at: null,
      archived_by: null,
      deleted_at: null,
      deleted_by: null,
    })
    .eq("farm_id", farmId)
    .eq("id", treeId);

  if (error) {
    if (error.code === "23505") {
      throw new Error(
        "Pohon tidak bisa dipulihkan karena posisi baris/kolomnya sedang dipakai pohon aktif lain."
      );
    }

    throw new Error(parseSupabaseError(error));
  }
}

export async function deleteTreeSafely(params: {
  treeId: string;
}): Promise<DeleteTreeResult> {
  const { treeId } = params;

  const { data, error } = await supabase.rpc("delete_tree_safely", {
    p_tree_id: treeId,
  });

  if (error) {
    throw new Error(parseSupabaseError(error));
  }

  const result = Array.isArray(data) ? data[0] : data;

  if (!result) {
    return { action: "soft_deleted", has_related_records: true };
  }

  return result as DeleteTreeResult;
}
