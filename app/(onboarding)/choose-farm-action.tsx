import { router } from "expo-router";
import { Alert } from "react-native";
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
import { GuardedScreen } from "@/src/components/layout/GuardedScreen";

export default function ChooseFarmActionScreen() {
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert("Logout gagal", error.message);
      return;
    }

    router.replace("/(auth)/login" as never);
  }

  return (
    <GuardedScreen mode="unlinked">
      <Screen>
        <Title>Selamat Datang</Title>
        <Subtitle>
          Akun kamu belum terhubung ke kebun. Pilih salah satu aksi di bawah.
        </Subtitle>

        <Card>
          <Title>Buat Kebun Baru</Title>
          <Body>Untuk pemilik kebun yang ingin membuat data kebun pertama.</Body>
          <Button
            title="Buat Kebun"
            onPress={() => router.push("/(onboarding)/create-farm" as never)}
          />
        </Card>

        <Card>
          <Title>Gabung Kebun</Title>
          <Body>
            Untuk pekerja lapangan yang menerima kode kebun dari pemilik.
          </Body>
          <Button
            title="Gabung dengan Kode"
            variant="secondary"
            onPress={() => router.push("/(onboarding)/join-farm" as never)}
          />
        </Card>

        <Button title="Logout" variant="secondary" onPress={handleLogout} />
      </Screen>
    </GuardedScreen>
  );
}