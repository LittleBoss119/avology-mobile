import { Stack, router } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { ChevronLeft } from "lucide-react-native";

function HeaderBackButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Kembali"
      hitSlop={12}
      onPress={() => router.back()}
      style={styles.headerBackButton}
    >
      <ChevronLeft size={20} color="#14532D" strokeWidth={2.7} />
      <Text style={styles.headerBackText}>Kembali</Text>
    </Pressable>
  );
}

export default function OwnerSchedulesLayout() {
  return (
    <Stack initialRouteName="index">
      <Stack.Screen name="index" options={{ title: "Jadwal Perawatan", headerShown: false }} />
      <Stack.Screen
        name="new"
        options={{
          title: "Buat Jadwal",
          presentation: "card",
          headerLeft: () => <HeaderBackButton />,
        }}
      />
      <Stack.Screen name="[taskId]/index" options={{ title: "Detail Jadwal" }} />
      <Stack.Screen name="[taskId]/edit" options={{ title: "Edit Jadwal", presentation: "card" }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerBackButton: {
    paddingRight: 12,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  headerBackText: {
    color: "#14532d",
    fontSize: 16,
    fontWeight: "800",
  },
});
