import { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { AttentionTreeCard } from "@/src/components/trees/AttentionTreeCard";
import { AppButton } from "@/src/components/ui/AppButton";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import {
  AttentionTree,
  getAttentionTrees,
} from "@/src/features/trees/treeCondition.api";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function OwnerAttentionTreesScreen() {
  const { membership, loading: membershipLoading, errorMessage } =
    useActiveMembership();
  const [trees, setTrees] = useState<AttentionTree[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [listError, setListError] = useState("");

  const loadAttentionTrees = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (!membership?.farm_id) {
        setLoading(false);
        return;
      }

      try {
        setListError("");

        if (mode === "initial") {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const result = await getAttentionTrees(membership.farm_id);
        setTrees(result);
      } catch (error) {
        setListError(
          error instanceof Error
            ? error.message
            : "Gagal memuat pohon butuh perhatian."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [membership?.farm_id]
  );

  useFocusEffect(
    useCallback(() => {
      loadAttentionTrees("initial");
    }, [loadAttentionTrees])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat pohon butuh perhatian..." />;
  }

  if (errorMessage || !membership) {
    return (
      <ErrorState
        title="Akses tidak ditemukan"
        message={errorMessage || "Membership aktif tidak ditemukan."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  if (membership.role !== "owner" || membership.status !== "active") {
    return (
      <ErrorState
        title="Akses ditolak"
        message="Halaman pohon butuh perhatian hanya untuk owner aktif."
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  if (listError) {
    return (
      <ErrorState
        title="Gagal memuat pohon"
        message={listError}
        actionLabel="Coba Lagi"
        onAction={() => loadAttentionTrees("initial")}
      />
    );
  }

  return (
    <ScreenContainer scroll={false}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Pohon Butuh Perhatian</Text>
          <Text style={styles.subtitle}>
            Pohon dengan status terakhir selain sehat.
          </Text>
        </View>

        <AppButton
          title="+ Lapor"
          onPress={() => router.push("/(owner)/condition-report")}
        />
      </View>

      <FlatList
        data={trees}
        keyExtractor={(item) => item.id}
        contentContainerStyle={trees.length === 0 ? styles.emptyList : styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadAttentionTrees("refresh")}
          />
        }
        renderItem={({ item }) => (
          <AttentionTreeCard
            tree={item}
            onPressDetail={(treeId) =>
              router.push({
                pathname: "/(owner)/trees/[treeId]",
                params: { treeId },
              })
            }
            onPressCreateSchedule={(treeId) =>
              router.push({
                pathname: "/(owner)/schedules/new",
                params: { treeId },
              })
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="Semua pohon sehat"
            description="Belum ada pohon yang membutuhkan perhatian. Ini kabar baik, bukan bug. Untuk sekali ini database tidak membawa kabar buruk."
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: 4,
    color: "#6B7280",
    lineHeight: 20,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  emptyList: {
    flexGrow: 1,
    padding: 20,
    justifyContent: "center",
  },
});
