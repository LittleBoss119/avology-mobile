import { useEffect } from "react";
import { Alert, Share } from "react-native";
import * as Clipboard from "expo-clipboard";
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
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function FarmJoinCodeScreen() {
  const { membership, loading, errorMessage, refresh } = useActiveMembership();

  useEffect(() => {
    if (loading || errorMessage) return;

    if (!membership || membership.role !== "owner" || membership.status !== "active") {
      router.replace("/" as never);
    }
  }, [membership, loading, errorMessage]);

  if (loading) {
    return <LoadingState text="Memuat kode kebun..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  if (!membership || membership.role !== "owner" || membership.status !== "active") {
    return <LoadingState text="Mengalihkan..." />;
  }

  async function handleCopy() {
    await Clipboard.setStringAsync(membership.join_code);
    Alert.alert("Kode disalin", membership.join_code);
  }

  async function handleShare() {
    await Share.share({
      message: `Kode kebun Avology untuk ${membership.farm_name}: ${membership.join_code}`,
    });
  }

  return (
    <Screen>
      <Title>Kode Kebun</Title>
      <Subtitle>
        Bagikan kode ini ke pekerja agar mereka bisa mengajukan akses.
      </Subtitle>

      <Card>
        <Body>Kebun</Body>
        <Title>{membership.farm_name}</Title>

        <Body>Kode Join</Body>
        <Title>{membership.join_code}</Title>

        <Button title="Salin Kode" onPress={handleCopy} />
        <Button title="Bagikan" variant="secondary" onPress={handleShare} />
        <Button
          title="Ke Dashboard"
          variant="secondary"
          onPress={() => router.replace("/(owner)/dashboard" as never)}
        />
      </Card>
    </Screen>
  );
}