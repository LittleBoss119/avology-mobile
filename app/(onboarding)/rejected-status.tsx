import { useEffect, useState } from "react";
import { Alert } from "react-native";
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
import { requestJoinFarm } from "@/src/features/farms/farms.api";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function RejectedStatusScreen() {
  const { membership, loading, errorMessage, refresh } = useActiveMembership();
  const [submitting, setSubmitting] = useState(false);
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

    if (membership.role === "worker" && membership.status === "pending") {
      router.replace("/(onboarding)/join-request-status" as never);
      return;
    }

    if (membership.role !== "worker" || membership.status !== "rejected") {
      router.replace("/" as never);
    }
  }, [membership, loading, errorMessage, isLoggingOut]);

  async function handleRetrySameFarm() {
    if (!membership?.join_code) {
      Alert.alert("Kode tidak tersedia", "Kode kebun tidak ditemukan.");
      return;
    }

    try {
      setSubmitting(true);

      await requestJoinFarm(membership.join_code);

      Alert.alert("Pengajuan dikirim", "Pengajuan ulang berhasil dikirim.");
      router.replace("/(onboarding)/join-request-status" as never);
    } catch (error) {
      Alert.alert(
        "Gagal mengajukan ulang",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    router.replace("/(auth)/login" as never);
  }

  if (loading || isLoggingOut) {
    return (
      <LoadingState
        text={isLoggingOut ? "Keluar akun..." : "Memuat status..."}
      />
    );
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  if (
    !membership ||
    membership.role !== "worker" ||
    membership.status !== "rejected"
  ) {
    return <LoadingState text="Mengalihkan..." />;
  }

  return (
    <Screen>
      <Title>Pengajuan Ditolak</Title>
      <Subtitle>Kamu belum mendapat akses ke kebun ini.</Subtitle>

      <Card>
        <Title>Status Ditolak</Title>
        <Body>Kebun: {membership.farm_name}</Body>
        <Body>
          Owner menolak pengajuan ini. Kamu bisa mengajukan ulang, mencoba kode
          kebun lain, atau membuat kebun sendiri.
        </Body>

        <Button
          title={submitting ? "Mengajukan ulang..." : "Ajukan Ulang ke Kebun Ini"}
          onPress={handleRetrySameFarm}
          disabled={submitting}
        />

        <Button
          title="Gabung Kebun Lain"
          variant="secondary"
          onPress={() => router.push("/(onboarding)/join-farm" as never)}
          disabled={submitting}
        />

        <Button
          title="Buat Kebun Sendiri"
          variant="secondary"
          onPress={() => router.push("/(onboarding)/create-farm" as never)}
          disabled={submitting}
        />

        <Button
          title="Logout"
          variant="secondary"
          onPress={handleLogout}
          disabled={submitting}
        />
      </Card>
    </Screen>
  );
}