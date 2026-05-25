import { Stack } from "expo-router";

export default function WorkerSchedulesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Jadwal Hari Ini", headerShown: false }} />
      <Stack.Screen name="today" options={{ title: "Jadwal Hari Ini", headerShown: false }} />
      <Stack.Screen name="[taskId]/index" options={{ title: "Detail Jadwal" }} />
      <Stack.Screen name="[taskId]/realization" options={{ title: "Catat Realisasi", presentation: "card" }} />
    </Stack>
  );
}
