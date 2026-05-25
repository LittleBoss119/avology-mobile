import React, { useEffect } from "react";
import { router } from "expo-router";
import { LoadingState, ErrorState } from "@/src/components/ui/Basic";
import { getHomeRouteByMembership } from "@/src/features/farms/farms.api";
import { useSession } from "@/src/features/auth/useSession";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

type GuardMode =
  | "owner"
  | "worker-active"
  | "worker-pending"
  | "worker-rejected"
  | "unlinked";

type Props = {
  mode: GuardMode;
  children: React.ReactNode;
};

function isAllowed(
  mode: GuardMode,
  membership: ReturnType<typeof useActiveMembership>["membership"]
) {
  if (mode === "unlinked") return !membership;

  if (!membership) return false;

  if (mode === "owner") {
    return membership.role === "owner" && membership.status === "active";
  }

  if (mode === "worker-active") {
    return membership.role === "worker" && membership.status === "active";
  }

  if (mode === "worker-pending") {
    return membership.role === "worker" && membership.status === "pending";
  }

  if (mode === "worker-rejected") {
    return membership.role === "worker" && membership.status === "rejected";
  }

  return false;
}

export function GuardedScreen({ mode, children }: Props) {
  const { session, loading: authLoading } = useSession();
  const { membership, loading, errorMessage, refresh } = useActiveMembership();

  useEffect(() => {
    if (authLoading || loading || errorMessage) return;

    // Penting: saat logout, session sudah null tetapi membership juga null.
    // Tanpa pengecekan ini, null membership dianggap sebagai user login tanpa kebun
    // lalu diarahkan ke onboarding. Ya, state management memang hobi bikin komedi.
    if (!session) {
      router.replace("/(auth)/login" as never);
      return;
    }

    if (!isAllowed(mode, membership)) {
      router.replace(getHomeRouteByMembership(membership) as never);
    }
  }, [mode, session, membership, authLoading, loading, errorMessage]);

  if (authLoading || loading) {
    return <LoadingState text="Memeriksa akses pengguna..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  if (!session) {
    return <LoadingState text="Keluar akun..." />;
  }

  if (!isAllowed(mode, membership)) {
    return <LoadingState text="Mengalihkan halaman..." />;
  }

  return <>{children}</>;
}
