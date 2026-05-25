import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="choose-farm-action"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="create-farm" options={{ title: "Buat Kebun" }} />
      <Stack.Screen name="farm-join-code" options={{ title: "Kode Kebun" }} />
      <Stack.Screen name="join-farm" options={{ title: "Gabung Kebun" }} />
      <Stack.Screen
        name="join-request-status"
        options={{ title: "Status Pengajuan", headerBackVisible: false }}
      />
      <Stack.Screen
        name="rejected-status"
        options={{ title: "Pengajuan Ditolak", headerBackVisible: false }}
      />
    </Stack>
  );
}