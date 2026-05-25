import { useCallback } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { HarvestEstimateSection } from "@/src/components/harvest/HarvestEstimateSection";
import { AppButton } from "@/src/components/ui/AppButton";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TreeDetailCard } from "@/src/components/trees/TreeDetailCard";
import { TreeMedicalActivityTimeline } from "@/src/components/trees/TreeMedicalActivityTimeline";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { useTreeDetail } from "@/src/features/trees/useTreeDetail";

export default function WorkerTreeLimitedDetailScreen() {
  const params = useLocalSearchParams<{ treeId: string }>();
  const treeId = params.treeId;

  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const {
    tree,
    loading,
    refreshing,
    error,
    refetch,
    refetchSilently,
  } = useTreeDetail({ farmId, treeId, includeArchived: false });

  useFocusEffect(
    useCallback(() => {
      if (farmId && treeId) {
        refetchSilently();
      }
    }, [farmId, treeId, refetchSilently])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat detail pohon..." />;
  }

  if (error || !tree) {
    return (
      <ErrorState
        title="Detail pohon tidak ditemukan"
        message={error ?? "Pohon tidak ditemukan."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <ScreenContainer scroll={false}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refetch} />
        }
      >
        <TreeDetailCard tree={tree} mode="worker" />

        {farmId ? <HarvestEstimateSection farmId={farmId} treeId={tree.id} mode="worker" /> : null}

        {farmId ? <TreeMedicalActivityTimeline farmId={farmId} treeId={tree.id} /> : null}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Akses Pekerja</Text>
          <Text style={styles.infoText}>
            Kamu hanya dapat melihat data pohon aktif. Edit, hapus, arsip, dan
            restore tetap milik owner. Akses terbatas itu menyebalkan, tapi
            kebocoran data lebih menyebalkan.
          </Text>
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Lihat Riwayat"
            variant="secondary"
            onPress={() =>
              router.push({
                pathname: "/(worker)/trees/[treeId]/history",
                params: { treeId: tree.id },
              })
            }
          />

          <AppButton
            title="Laporkan Kondisi"
            onPress={() =>
              router.push({
                pathname: "/(worker)/trees/[treeId]/condition-report",
                params: { treeId: tree.id },
              })
            }
          />

          <AppButton
            title="Kembali"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: "#F9FAFB",
  },
  infoBox: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  infoTitle: {
    fontWeight: "900",
    color: "#1E3A8A",
  },
  infoText: {
    marginTop: 4,
    color: "#1E40AF",
    lineHeight: 20,
  },
  actions: {
    marginTop: 18,
    gap: 10,
  },
});
