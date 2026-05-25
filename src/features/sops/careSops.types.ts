import type { CareActivityType, CareTargetType } from "@/src/features/schedules/schedules.types";

export type CareSop = {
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

export type CareSopFormValues = {
  name: string;
  activity_type: CareActivityType;
  target_type: CareTargetType;
  recommended_frequency: string;
  instructions: string;
  notes: string;
};

export type CreateCareSopPayload = CareSopFormValues & {
  farm_id: string;
};

export type UpdateCareSopPayload = CareSopFormValues & {
  farm_id: string;
  sop_id: string;
};

export const DEFAULT_CARE_SOP_FORM_VALUES: CareSopFormValues = {
  name: "",
  activity_type: "pemupukan",
  target_type: "tree",
  recommended_frequency: "",
  instructions: "",
  notes: "",
};
