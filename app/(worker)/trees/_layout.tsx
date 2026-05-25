import { Stack } from "expo-router";

export default function WorkerTreesLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: "Data Pohon", headerShown: false }}
      />
      <Stack.Screen
        name="[treeId]"
        options={{ title: "Detail Pohon" }}
      />

      <Stack.Screen
        name="[treeId]/condition-report"
        options={{ title: "Laporan Kondisi", presentation: "card" }}
      />

      <Stack.Screen
        name="[treeId]/history"
        options={{ title: "Riwayat Pohon" }}
      />
    </Stack>
  );
}
