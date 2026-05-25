import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import {
  Button,
  Card,
  Field,
  LoadingState,
  Screen,
  Subtitle,
  Title,
} from "@/src/components/ui/Basic";
import {
  getHomeRouteByMembership,
  requestJoinFarm,
} from "@/src/features/farms/farms.api";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function JoinFarmScreen() {
  const [joinCode, setJoinCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { membership, loading } = useActiveMembership();

  useEffect(() => {
    if (loading) return;

    if (
      membership &&
      (membership.status === "active" || membership.status === "pending")
    ) {
      router.replace(getHomeRouteByMembership(membership) as never);
    }
  }, [membership, loading]);

  if (loading) {
    return <LoadingState text="Memeriksa status membership..." />;
  }

  async function handleSubmit() {
    if (!joinCode.trim()) {
      Alert.alert("Kode kosong", "Masukkan kode kebun dari pemilik.");
      return;
    }

    try {
      setSubmitting(true);

      await requestJoinFarm(joinCode);

      router.replace("/(onboarding)/join-request-status" as never);
    } catch (error) {
      Alert.alert(
        "Gagal mengajukan gabung",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <Title>Gabung Kebun</Title>
      <Subtitle>Masukkan kode kebun dari pemilik.</Subtitle>

      <Card>
        <Field
          label="Kode Kebun"
          value={joinCode}
          onChangeText={(value) => setJoinCode(value.toUpperCase())}
          placeholder="Contoh: AVOL-ABC123"
          autoCapitalize="characters"
        />

        <Button
          title={submitting ? "Mengajukan..." : "Ajukan Gabung"}
          onPress={handleSubmit}
          disabled={submitting}
        />

        <Button
          title="Batal"
          variant="secondary"
          onPress={() => router.back()}
          disabled={submitting}
        />
      </Card>
    </Screen>
  );
}