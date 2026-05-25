import { Stack } from "expo-router";

export default function OwnerActivitiesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Laporan Realisasi", headerShown: false }} />
      <Stack.Screen name="[activityId]" options={{ title: "Detail Realisasi" }} />
    </Stack>
  );
}
