import { useEffect, useState } from "react";
import { router } from "expo-router";
import {
  Body,
  Button,
  Card,
  ErrorState,
  LoadingState,
  Screen,
  Subtitle,
  Title,
} from "@/src/components/ui/Basic";
import { supabase } from "@/src/lib/supabase";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function JoinRequestStatusScreen() {
  const { membership, loading, errorMessage, refresh } = useActiveMembership();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (loading || errorMessage || isLoggingOut) return;

    if (!membership) {
      router.replace("/(onboarding)/choose-farm-action" as never);
      return;
    }

    if (membership.role === "worker" && membership.status === "active") {
      router.replace("/(worker)/dashboard" as never);
      return;
    }

    if (membership.role === "worker" && membership.status === "rejected") {
      router.replace("/(onboarding)/rejected-status" as never);
      return;
    }

    if (membership.role !== "worker" || membership.status !== "pending") {
      router.replace("/" as never);
    }
  }, [membership, loading, errorMessage, isLoggingOut]);

  async function handleLogout() {
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    router.replace("/(auth)/login" as never);
  }

  if (loading || isLoggingOut) {
    return <LoadingState text={isLoggingOut ? "Keluar akun..." : "Memuat status pengajuan..."} />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  if (!membership || membership.role !== "worker" || membership.status !== "pending") {
    return <LoadingState text="Mengalihkan..." />;
  }

  return (
    <Screen>
      <Title>Status Pengajuan</Title>
      <Subtitle>Pengajuan kamu sedang menunggu persetujuan owner.</Subtitle>

      <Card>
        <Title>Pengajuan Terkirim</Title>
        <Body>Kebun: {membership.farm_name}</Body>
        <Body>Status: Menunggu persetujuan</Body>
        <Body>
          Refresh status setelah owner menyetujui atau menolak request kamu.
        </Body>

        <Button title="Refresh Status" onPress={refresh} />
        <Button title="Logout" variant="secondary" onPress={handleLogout} />
      </Card>
    </Screen>
  );
}