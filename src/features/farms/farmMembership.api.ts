import { supabase } from "../../lib/supabase";
import type { ActiveMembership } from "../../types/database";

type MembershipQueryRow = Omit<ActiveMembership, "farm"> & {
  farms?: ActiveMembership["farm"] | ActiveMembership["farm"][];
};

export async function getUserLatestMembership(
  userId: string
): Promise<ActiveMembership | null> {
  const { data, error } = await supabase
    .from("farm_members")
    .select(
      `
      id,
      farm_id,
      user_id,
      role,
      status,
      requested_at,
      approved_at,
      rejected_at,
      created_at,
      updated_at,
      farms (
        id,
        name,
        join_code
      )
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  const row = data as MembershipQueryRow;
  const farm = Array.isArray(row.farms) ? row.farms[0] ?? null : row.farms ?? null;

  return {
    id: row.id,
    farm_id: row.farm_id,
    user_id: row.user_id,
    role: row.role,
    status: row.status,
    requested_at: row.requested_at,
    approved_at: row.approved_at,
    rejected_at: row.rejected_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    farm,
  };
}
