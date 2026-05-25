import { supabase } from "@/src/lib/supabase";
import type {
  CareSop,
  CareSopFormValues,
  CreateCareSopPayload,
  UpdateCareSopPayload,
} from "./careSops.types";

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

function validateCareSop(values: CareSopFormValues) {
  if (!values.name.trim()) {
    throw new Error("Nama SOP wajib diisi.");
  }

  if (!values.instructions.trim()) {
    throw new Error("Instruksi SOP wajib diisi.");
  }
}

function normalizeCareSop(values: CareSopFormValues) {
  return {
    name: values.name.trim(),
    activity_type: values.activity_type,
    target_type: values.target_type,
    recommended_frequency: values.recommended_frequency.trim() || null,
    instructions: values.instructions.trim(),
    notes: values.notes.trim() || null,
  };
}

export async function getCareSops(farmId: string): Promise<CareSop[]> {
  const { data, error } = await supabase
    .from("care_sops")
    .select("*")
    .eq("farm_id", farmId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as CareSop[];
}

export async function getCareSopById(params: {
  farmId: string;
  sopId: string;
}): Promise<CareSop> {
  const { farmId, sopId } = params;

  const { data, error } = await supabase
    .from("care_sops")
    .select("*")
    .eq("farm_id", farmId)
    .eq("id", sopId)
    .is("deleted_at", null)
    .single<CareSop>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function createCareSop(payload: CreateCareSopPayload): Promise<CareSop> {
  validateCareSop(payload);

  const userId = await getCurrentUserId();
  const normalized = normalizeCareSop(payload);

  const { data, error } = await supabase
    .from("care_sops")
    .insert({
      farm_id: payload.farm_id,
      ...normalized,
      created_by: userId,
      updated_by: userId,
    })
    .select("*")
    .single<CareSop>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function updateCareSop(payload: UpdateCareSopPayload): Promise<CareSop> {
  validateCareSop(payload);

  const userId = await getCurrentUserId();
  const normalized = normalizeCareSop(payload);

  const { data, error } = await supabase
    .from("care_sops")
    .update({
      ...normalized,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq("farm_id", payload.farm_id)
    .eq("id", payload.sop_id)
    .is("deleted_at", null)
    .select("*")
    .single<CareSop>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function deleteCareSop(params: {
  farmId: string;
  sopId: string;
}): Promise<void> {
  const userId = await getCurrentUserId();
  const now = new Date().toISOString();

  const { error } = await supabase
    .from("care_sops")
    .update({
      deleted_at: now,
      updated_at: now,
      updated_by: userId,
    })
    .eq("farm_id", params.farmId)
    .eq("id", params.sopId)
    .is("deleted_at", null);

  if (error) {
    throw new Error(getErrorMessage(error));
  }
}
