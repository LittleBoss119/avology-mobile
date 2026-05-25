export type AppRole = "owner" | "worker";
export type MembershipStatus = "pending" | "active" | "rejected";
export type TreeConditionStatus =
  | "sehat"
  | "perlu_perhatian"
  | "terserang_hama"
  | "terindikasi_penyakit"
  | "rusak"
  | "mati";
export type GrowthPhase =
  | "awal_tanam"
  | "vegetatif"
  | "berbunga"
  | "berbuah"
  | "siap_panen"
  | "selesai_panen";
export type CareActivityType =
  | "penyiraman"
  | "pemupukan"
  | "pemangkasan"
  | "sanitasi_lahan"
  | "pengendalian_hama"
  | "pengendalian_penyakit"
  | "lainnya";
export type CareTargetType = "farm" | "block" | "tree";
export type ScheduleStatus = "active" | "cancelled";
export type TaskStatus = "belum_dikerjakan" | "selesai" | "tertunda" | "dibatalkan";
export type ActivityRealizationStatus = "selesai" | "tertunda";
export type HarvestRecordType = "estimasi" | "realisasi";


export type CareSopRow = {
  id: string;
  farm_id: string;
  name: string;
  activity_type: CareActivityType;
  target_type: CareTargetType;
  recommended_frequency: string | null;
  instructions: string;
  notes: string | null;
  created_by: string;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export type CareActivityRow = {
  id: string;
  farm_id: string;
  task_id: string | null;
  tree_id: string | null;
  target_type: CareTargetType;
  target_block_name: string | null;
  activity_type: CareActivityType;
  realization_status: ActivityRealizationStatus;
  notes: string | null;
  reported_by: string;
  reported_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  edited_at: string | null;
  edited_by: string | null;
  edit_reason: string | null;
  edit_count: number;
};

export type GrowthPhaseRecordRow = {
  id: string;
  farm_id: string;
  tree_id: string;
  phase: GrowthPhase;
  phase_date: string;
  notes: string | null;
  recorded_by: string;
  created_at: string;
};

export type HarvestRecordRow = {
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

export type FarmRow = {
  id: string;
  owner_id: string;
  name: string;
  location: string;
  land_area_m2: number | null;
  main_commodity: string;
  join_code: string;
  join_code_active: boolean;
  created_at: string;
  updated_at: string;
};

export type FarmMemberRow = {
  id: string;
  farm_id: string;
  user_id: string;
  role: AppRole;
  status: MembershipStatus;
  requested_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ActiveMembership = FarmMemberRow & {
  farm: Pick<FarmRow, "id" | "name" | "join_code"> | null;
};

export type TreeRow = {
  id: string;
  farm_id: string;
  code: string;
  row_label: string;
  column_number: number;
  variety: string;
  planted_at: string | null;
  block_name: string | null;
  location_note: string | null;
  current_growth_phase: GrowthPhase;
  current_condition: TreeConditionStatus;
  last_note: string | null;
  is_archived: boolean;
  archived_at: string | null;
  archived_by: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  deleted_by: string | null;
};

export type TreeHistoryEventRow = {
  event_id: string;
  farm_id: string;
  tree_id: string;
  event_type: string;
  event_at: string;
  title: string;
  description: string | null;
  actor_id: string | null;
  source_table: string;
  source_id: string | null;
};

export type Database = {
  public: {
    Tables: {
      farm_members: {
        Row: FarmMemberRow;
        Insert: Partial<FarmMemberRow>;
        Update: Partial<FarmMemberRow>;
        Relationships: [];
      };
      farms: {
        Row: FarmRow;
        Insert: Partial<FarmRow>;
        Update: Partial<FarmRow>;
        Relationships: [];
      };
      trees: {
        Row: TreeRow;
        Insert: Partial<TreeRow>;
        Update: Partial<TreeRow>;
        Relationships: [];
      };
      care_sops: {
        Row: CareSopRow;
        Insert: Partial<CareSopRow>;
        Update: Partial<CareSopRow>;
        Relationships: [];
      };
      care_schedules: {
        Row: Record<string, unknown>;
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
        Relationships: [];
      };
      care_tasks: {
        Row: Record<string, unknown>;
        Insert: Record<string, unknown>;
        Update: Record<string, unknown>;
        Relationships: [];
      };
      care_activities: {
        Row: CareActivityRow;
        Insert: Partial<CareActivityRow>;
        Update: Partial<CareActivityRow>;
        Relationships: [];
      };
      growth_phase_records: {
        Row: GrowthPhaseRecordRow;
        Insert: Partial<GrowthPhaseRecordRow>;
        Update: Partial<GrowthPhaseRecordRow>;
        Relationships: [];
      };
      harvest_records: {
        Row: HarvestRecordRow;
        Insert: Partial<HarvestRecordRow>;
        Update: Partial<HarvestRecordRow>;
        Relationships: [];
      };
    };
    Views: {
      tree_history_events: {
        Row: TreeHistoryEventRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Functions: {
      delete_tree_safely: {
        Args: { p_tree_id: string };
        Returns: Array<{
          action: "hard_deleted" | "soft_deleted";
          has_related_records: boolean;
        }>;
      };
      update_care_activity_safely: {
        Args: {
          p_activity_id: string;
          p_realization_status: ActivityRealizationStatus;
          p_notes: string;
          p_edit_reason: string;
        };
        Returns: CareActivityRow;
      };
      tree_has_related_records: {
        Args: { p_tree_id: string };
        Returns: boolean;
      };
      user_is_active_owner_for_farm: {
        Args: { p_farm_id: string };
        Returns: boolean;
      };
      user_is_active_member_for_farm: {
        Args: { p_farm_id: string };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: AppRole;
      membership_status: MembershipStatus;
      tree_condition_status: TreeConditionStatus;
      growth_phase: GrowthPhase;
      care_activity_type: CareActivityType;
      care_target_type: CareTargetType;
      schedule_status: ScheduleStatus;
      task_status: TaskStatus;
      activity_realization_status: ActivityRealizationStatus;
      harvest_record_type: HarvestRecordType;
    };
    CompositeTypes: Record<string, never>;
  };
};
