export const ROUTES = {
  ROOT: "/",

  AUTH: {
    LOGIN: "/(auth)/login",
    REGISTER: "/(auth)/register",
  },

  ONBOARDING: {
    CHOOSE_FARM_ACTION: "/(onboarding)/choose-farm-action",
    CREATE_FARM: "/(onboarding)/create-farm",
    FARM_JOIN_CODE: "/(onboarding)/farm-join-code",
    JOIN_FARM: "/(onboarding)/join-farm",
    JOIN_REQUEST_STATUS: "/(onboarding)/join-request-status",
    REJECTED_STATUS: "/(onboarding)/rejected-status",
    PROFILE: "/(onboarding)/profile",
  },

  OWNER: {
    DASHBOARD: "/(owner)/dashboard",
    FARM_PROFILE: "/(owner)/farm-profile",
    PROFILE: "/(owner)/profile",

    WORKER_REQUESTS: "/(owner)/worker-requests",
    WORKER_REQUEST_DETAIL: (memberId: string) =>
      `/(owner)/worker-requests/${memberId}` as const,

    TREES: "/(owner)/trees",
    TREE_NEW: "/(owner)/trees/new",
    TREE_DETAIL: (treeId: string) => `/(owner)/trees/${treeId}` as const,
    TREE_EDIT: (treeId: string) =>
      `/(owner)/trees/${treeId}/edit` as const,
    TREE_HISTORY: (treeId: string) =>
      `/(owner)/trees/${treeId}/history` as const,
    TREE_GROWTH_PHASE: (treeId: string) =>
      `/(owner)/trees/${treeId}/growth-phase` as const,
    TREE_CONDITION_REPORT: (treeId: string) =>
      `/(owner)/trees/${treeId}/condition-report` as const,

    ATTENTION_TREES: "/(owner)/attention-trees",
    HARVEST_ESTIMATES: "/(owner)/harvests",

    SCHEDULES: "/(owner)/schedules",
    SCHEDULE_NEW: "/(owner)/schedules/new",
    SCHEDULE_DETAIL: (taskId: string) =>
      `/(owner)/schedules/${taskId}` as const,

    CARE_SOPS: "/(owner)/sops",
    CARE_SOP_NEW: "/(owner)/sops/new",
    CARE_SOP_EDIT: (sopId: string) =>
      `/(owner)/sops/${sopId}/edit` as const,

    ACTIVITIES: "/(owner)/activities",
    ACTIVITY_DETAIL: (activityId: string) =>
      `/(owner)/activities/${activityId}` as const,
  },

  WORKER: {
    DASHBOARD: "/(worker)/dashboard",
    PROFILE: "/(worker)/profile",

    TODAY_SCHEDULE: "/(worker)/schedules/today",
    SCHEDULE_DETAIL: (taskId: string) =>
      `/(worker)/schedules/${taskId}` as const,
    SCHEDULE_REALIZATION: (taskId: string) =>
      `/(worker)/schedules/${taskId}/realization` as const,

    TREES: "/(worker)/trees",
    TREE_DETAIL: (treeId: string) => `/(worker)/trees/${treeId}` as const,
    TREE_CONDITION_REPORT: (treeId: string) =>
      `/(worker)/trees/${treeId}/condition-report` as const,
  },
} as const;