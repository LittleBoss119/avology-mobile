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

export default function FarmProfileScreen() {
  const { membership, loading, errorMessage, refresh } = useActiveMembership();

  if (loading) {
    return <LoadingState text="Memuat data kebun..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  if (!membership) {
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
      <Title>Data Kebun</Title>
      <Subtitle>Informasi dasar kebun dan kode join pekerja.</Subtitle>

      <Card>
        <Body>Nama Kebun</Body>
        <Title>{membership.farm_name}</Title>

        <Body>Lokasi: {membership.farm_location}</Body>
        <Body>Luas Lahan: {membership.land_area_m2 ?? "-"} m²</Body>
        <Body>Komoditas Utama: {membership.main_commodity}</Body>
      </Card>

      <Card>
        <Body>Kode Kebun</Body>
        <Title>{membership.join_code}</Title>

        <Button title="Salin Kode" onPress={handleCopy} />
        <Button title="Bagikan Kode" variant="secondary" onPress={handleShare} />
      </Card>

      <Button
        title="Permintaan Pekerja"
        onPress={() => router.push("/(owner)/worker-requests" as never)}
      />
    </Screen>
  );
}