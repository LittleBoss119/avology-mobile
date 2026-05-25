import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { ClipboardList, Plus } from "lucide-react-native";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { CareSopCard } from "@/src/components/sops/CareSopCard";
import type { CareSop } from "@/src/features/sops/careSops.types";

type CareSopListScreenProps = {
  sops: CareSop[];
  farmName?: string | null;
  refreshing: boolean;
  onRefresh: () => void;
  onAddPress: () => void;
  onEditPress: (sop: CareSop) => void;
  onDeletePress: (sop: CareSop) => void;
};

export function CareSopListScreen({
  sops,
  farmName,
  refreshing,
  onRefresh,
  onAddPress,
  onEditPress,
  onDeletePress,
}: CareSopListScreenProps) {
  const farmLabel = farmName ? `Kebun ${farmName}` : "Template perawatan";

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTextBox}>
            <Text style={styles.farmName} numberOfLines={1}>{farmLabel}</Text>
            <Text style={styles.title}>SOP Perawatan</Text>
            <Text style={styles.subtitle} numberOfLines={2}>
              {sops.length} template aktif untuk mempercepat pembuatan jadwal.
            </Text>
          </View>

          <Pressable
            onPress={onAddPress}
            accessibilityLabel="Tambah SOP"
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <Plus size={25} color="#064E3B" strokeWidth={3} />
          </Pressable>
        </View>
      </View>

      <FlatList
        data={sops}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={sops.length === 0 ? styles.emptyList : styles.listContent}
        ListHeaderComponent={
          sops.length > 0 ? (
            <View style={styles.resultHeader}>
              <View style={styles.resultIconWrap}>
                <ClipboardList size={18} color="#064E3B" strokeWidth={2.6} />
              </View>
              <Text style={styles.resultTitle}>Daftar SOP Aktif</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <CareSopCard
              sop={item}
              onEdit={() => onEditPress(item)}
              onDelete={() => onDeletePress(item)}
            />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Belum ada SOP"
              description="Buat SOP perawatan pertama agar jadwal bisa memakai template instruksi. Karena mengetik instruksi yang sama berulang-ulang jelas bukan puncak peradaban."
              actionLabel="Tambah SOP"
              onActionPress={onAddPress}
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: "#064E3B",
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
  },
  headerTextBox: {
    flex: 1,
  },
  farmName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#A7F3D0",
  },
  title: {
    marginTop: 3,
    fontSize: 31,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(209, 250, 229, 0.84)",
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingTop: 18,
    paddingBottom: 12,
  },
  resultIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#111827",
  },
  listItem: {
    paddingBottom: 12,
  },
  emptyList: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyWrap: {
    marginTop: 24,
  },
});
