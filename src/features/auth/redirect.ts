import type { Session } from "@supabase/supabase-js";

import type { ActiveMembership } from "../../types/database";

export const ROUTES = {
  authLogin: "/(auth)/login",
  onboardingChooseFarm: "/(onboarding)/choose-farm-action",
  onboardingJoinRequestStatus: "/(onboarding)/join-request-status",
  onboardingRejectedStatus: "/(onboarding)/rejected-status",
  ownerDashboard: "/(owner)/dashboard",
  workerDashboard: "/(worker)/dashboard",
} as const;

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES];

export function resolveRedirectRoute(params: {
  session: Session | null;
  membership: ActiveMembership | null;
}): AppRoute {
  const { session, membership } = params;

  if (!session) {
    return ROUTES.authLogin;
  }

  if (!membership) {
    return ROUTES.onboardingChooseFarm;
  }

  if (membership.role === "owner" && membership.status === "active") {
    return ROUTES.ownerDashboard;
  }

  if (membership.role === "worker" && membership.status === "pending") {
    return ROUTES.onboardingJoinRequestStatus;
  }

  if (membership.role === "worker" && membership.status === "active") {
    return ROUTES.workerDashboard;
  }

  if (membership.role === "worker" && membership.status === "rejected") {
    return ROUTES.onboardingRejectedStatus;
  }

  return ROUTES.onboardingChooseFarm;
}
