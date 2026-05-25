import type { Database } from "./database";

export type AppRole = Database["public"]["Enums"]["app_role"];
export type MembershipStatus =
  Database["public"]["Enums"]["membership_status"];

export type TreeConditionStatus =
  Database["public"]["Enums"]["tree_condition_status"];

export type GrowthPhase = Database["public"]["Enums"]["growth_phase"];

export type CareActivityType =
  Database["public"]["Enums"]["care_activity_type"];

export type CareTargetType =
  Database["public"]["Enums"]["care_target_type"];

export type TaskStatus = Database["public"]["Enums"]["task_status"];

export type ActivityRealizationStatus =
  Database["public"]["Enums"]["activity_realization_status"];

export type HarvestRecordType = Database["public"]["Enums"]["harvest_record_type"];

export type ID = string;

export type Profile = {
  id: ID;
  fullName: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
};

export type Farm = {
  id: ID;
  ownerId: ID;
  name: string;
  location: string;
  landAreaM2?: number | null;
  mainCommodity: string;
  joinCode: string;
  joinCodeActive: boolean;
};

export type FarmMember = {
  id: ID;
  farmId: ID;
  userId: ID;
  role: AppRole;
  status: MembershipStatus;
  requestedAt: string;
  approvedAt?: string | null;
  rejectedAt?: string | null;
};

export type ActiveMembership = {
  farmId: ID;
  farmName: string;
  userId: ID;
  role: AppRole;
  status: MembershipStatus;
};

export type Tree = {
  id: ID;
  farmId: ID;
  code: string;
  rowLabel: string;
  columnNumber: number;
  variety: string;
  plantedAt?: string | null;
  currentGrowthPhase: GrowthPhase;
  currentCondition: TreeConditionStatus;
  lastNote?: string | null;
  isArchived: boolean;
  archivedAt?: string | null;
  deletedAt?: string | null;
};

export type TreeConditionRecord = {
  id: ID;
  farmId: ID;
  treeId: ID;
  conditionStatus: TreeConditionStatus;
  symptoms?: string | null;
  notes?: string | null;
  reportedBy: ID;
  reportedAt: string;
};

export type CareTask = {
  id: ID;
  farmId: ID;
  scheduleId?: ID | null;
  title: string;
  activityType: CareActivityType;
  targetType: CareTargetType;
  targetTreeId?: ID | null;
  targetBlockName?: string | null;
  taskDate: string;
  dueTime?: string | null;
  assignedTo?: ID | null;
  status: TaskStatus;
  instructions?: string | null;
};

export type CareActivity = {
  id: ID;
  farmId: ID;
  taskId?: ID | null;
  treeId?: ID | null;
  targetType: CareTargetType;
  targetBlockName?: string | null;
  activityType: CareActivityType;
  realizationStatus: ActivityRealizationStatus;
  notes?: string | null;
  reportedBy: ID;
  reportedAt: string;
  editedAt?: string | null;
  editedBy?: ID | null;
  editReason?: string | null;
  editCount?: number;
};

export type TreeHistoryEvent = {
  eventId: string;
  farmId: ID;
  treeId: ID;
  eventType: string;
  eventAt: string;
  title: string;
  description?: string | null;
  actorId?: ID | null;
  sourceTable: string;
  sourceId: ID;
};

export type GrowthPhaseRecord = {
  id: ID;
  farmId: ID;
  treeId: ID;
  phase: GrowthPhase;
  phaseDate: string;
  notes?: string | null;
  recordedBy: ID;
  createdAt: string;
};

export type HarvestRecord = {
  id: ID;
  farmId: ID;
  treeId: ID;
  recordType: HarvestRecordType;
  estimatedHarvestDate?: string | null;
  harvestDate?: string | null;
  fruitCount?: number | null;
  yieldEstimateKg?: number | null;
  qualityNote?: string | null;
  notes?: string | null;
  recordedBy?: ID | null;
  createdAt: string;
  updatedAt: string;
};
