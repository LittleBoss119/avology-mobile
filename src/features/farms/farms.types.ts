export type AppRole = "owner" | "worker";
export type MembershipStatus = "pending" | "active" | "rejected";

export type ActiveMembership = {
  id: string;
  farm_id: string;
  farm_name: string;
  farm_location: string;
  land_area_m2: number | null;
  main_commodity: string;
  join_code: string;
  role: AppRole;
  status: MembershipStatus;
  requested_at: string;
  approved_at: string | null;
  rejected_at: string | null;
};

export type CreateFarmInput = {
  name: string;
  location: string;
  landAreaM2: number | null;
  mainCommodity: string;
};

export type CreatedFarm = {
  farm_id: string;
  name: string;
  location: string;
  land_area_m2: number | null;
  main_commodity: string;
  join_code: string;
};

export type JoinFarmResult = {
  member_id: string;
  farm_id: string;
  farm_name: string;
  status: MembershipStatus;
};

export type WorkerRequest = {
  member_id: string;
  user_id: string;
  full_name: string;
  email: string;
  farm_id: string;
  farm_name: string;
  status: MembershipStatus;
  requested_at: string;
};