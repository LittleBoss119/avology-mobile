import { useState } from "react";
import { Alert } from "react-native";
import { router } from "expo-router";
import {
  Button,
  Card,
  Field,
  Screen,
  Subtitle,
  Title,
} from "@/src/components/ui/Basic";
import {
  createFarmWithOwner,
  getHomeRouteByMembership,
  getMyMembership,
} from "@/src/features/farms/farms.api";

export default function CreateFarmScreen() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [landArea, setLandArea] = useState("");
  const [mainCommodity, setMainCommodity] = useState("Alpukat");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!name.trim() || !location.trim()) {
      Alert.alert("Data belum lengkap", "Nama kebun dan lokasi wajib diisi.");
      return;
    }

    const parsedLandArea = landArea.trim() ? Number(landArea) : null;

    if (parsedLandArea !== null && Number.isNaN(parsedLandArea)) {
      Alert.alert("Luas lahan tidak valid", "Isi luas lahan dengan angka.");
      return;
    }

    try {
      setLoading(true);

      const existingMembership = await getMyMembership();

      if (existingMembership?.status === "active" || existingMembership?.status === "pending") {
        router.replace(getHomeRouteByMembership(existingMembership) as never);
        return;
      }

      await createFarmWithOwner({
        name,
        location,
        landAreaM2: parsedLandArea,
        mainCommodity,
      });

      router.replace("/(onboarding)/farm-join-code" as never);
    } catch (error) {
      Alert.alert(
        "Gagal membuat kebun",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Title>Buat Kebun</Title>
      <Subtitle>Isi data dasar kebun. Jangan bikin rumit dulu, ini MVP.</Subtitle>

      <Card>
        <Field
          label="Nama Kebun"
          value={name}
          onChangeText={setName}
          placeholder="Contoh: M.S Farm"
        />

        <Field
          label="Lokasi"
          value={location}
          onChangeText={setLocation}
          placeholder="Contoh: Cangkring, Talang"
        />

        <Field
          label="Luas Lahan (m²)"
          value={landArea}
          onChangeText={setLandArea}
          placeholder="Contoh: 6500"
          keyboardType="numeric"
        />

        <Field
          label="Komoditas Utama"
          value={mainCommodity}
          onChangeText={setMainCommodity}
          placeholder="Alpukat"
        />

        <Button
          title={loading ? "Menyimpan..." : "Simpan Kebun"}
          onPress={handleSubmit}
          disabled={loading}
        />

        <Button
          title="Batal"
          variant="secondary"
          onPress={() => router.back()}
          disabled={loading}
        />
      </Card>
    </Screen>
  );
}