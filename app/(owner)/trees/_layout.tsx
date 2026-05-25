import { Stack } from "expo-router";

export default function OwnerTreesLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: "Data Pohon", headerShown: false }}
      />
      <Stack.Screen
        name="new"
        options={{ title: "Tambah Pohon", presentation: "card" }}
      />
      <Stack.Screen
        name="[treeId]"
        options={{ title: "Detail Pohon", headerShown: false }}
      />
      <Stack.Screen
        name="[treeId]/edit"
        options={{ title: "Edit Pohon", presentation: "card" }}
      />

      <Stack.Screen
        name="[treeId]/condition-report"
        options={{ title: "Laporan Kondisi", presentation: "card" }}
      />

      <Stack.Screen
        name="[treeId]/growth-phase"
        options={{ title: "Catat Fase", presentation: "card" }}
      />

      <Stack.Screen
        name="[treeId]/history"
        options={{ title: "Riwayat Pohon" }}
      />
    </Stack>
  );
}
