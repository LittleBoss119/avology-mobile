import { supabase } from "@/src/lib/supabase";
import type {
  ActiveMembership,
  CreateFarmInput,
  CreatedFarm,
  JoinFarmResult,
  WorkerRequest,
} from "./farms.types";

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: string }).message);

    if (message.includes("farm_members_unique_user_per_farm")) {
      return "Akun ini sudah memiliki relasi ke kebun tersebut. Refresh aplikasi atau login ulang untuk mengecek status membership terbaru.";
    }

    if (message.includes("farm_members_one_open_membership_per_user")) {
      return "Akun ini masih memiliki pengajuan atau akses kebun aktif. Selesaikan status tersebut dulu sebelum membuat atau bergabung ke kebun lain.";
    }

    return message;
  }

  return "Terjadi kesalahan. Coba lagi.";
}

export function getHomeRouteByMembership(membership: ActiveMembership | null) {
  if (!membership) return "/(onboarding)/choose-farm-action";

  if (membership.role === "owner" && membership.status === "active") {
    return "/(owner)/dashboard";
  }

  if (membership.role === "worker" && membership.status === "pending") {
    return "/(onboarding)/join-request-status";
  }

  if (membership.role === "worker" && membership.status === "active") {
    return "/(worker)/dashboard";
  }

  if (membership.role === "worker" && membership.status === "rejected") {
    return "/(onboarding)/rejected-status";
  }

  return "/(onboarding)/choose-farm-action";
}

export async function getMyMembership(): Promise<ActiveMembership | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) return null;

  const { data, error } = await supabase
    .rpc("get_my_membership")
    .maybeSingle<ActiveMembership>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data ?? null;
}

export async function createFarmWithOwner(
  input: CreateFarmInput
): Promise<CreatedFarm> {
  const { data, error } = await supabase
    .rpc("create_farm_with_owner", {
      p_name: input.name.trim(),
      p_location: input.location.trim(),
      p_land_area_m2: input.landAreaM2,
      p_main_commodity: input.mainCommodity.trim() || "Alpukat",
    })
    .single<CreatedFarm>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function requestJoinFarm(
  joinCode: string
): Promise<JoinFarmResult> {
  const { data, error } = await supabase
    .rpc("request_join_farm", {
      p_join_code: joinCode.trim().toUpperCase(),
    })
    .single<JoinFarmResult>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data;
}

export async function getPendingWorkerRequests(
  farmId: string
): Promise<WorkerRequest[]> {
  const { data, error } = await supabase.rpc("get_pending_worker_requests", {
    p_farm_id: farmId,
  });

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return (data ?? []) as WorkerRequest[];
}

export async function getWorkerRequestDetail(
  memberId: string
): Promise<WorkerRequest | null> {
  const { data, error } = await supabase
    .rpc("get_worker_request_detail", {
      p_member_id: memberId,
    })
    .maybeSingle<WorkerRequest>();

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  return data ?? null;
}

export async function approveWorker(memberId: string) {
  const { error } = await supabase.rpc("approve_worker", {
    p_member_id: memberId,
  });

  if (error) {
    throw new Error(getErrorMessage(error));
  }
}

export async function rejectWorker(memberId: string) {
  const { error } = await supabase.rpc("reject_worker", {
    p_member_id: memberId,
  });

  if (error) {
    throw new Error(getErrorMessage(error));
  }
}