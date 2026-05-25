import { useState } from "react";
import { router } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TreeListScreen } from "@/src/components/trees/TreeListScreen";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { useTrees } from "@/src/features/trees/useTrees";
import type { TreeListMode } from "@/src/features/trees/trees.api";

export default function OwnerTreeListScreen() {
  const [mode, setMode] = useState<TreeListMode>("active");
  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const {
    trees,
    loading,
    refreshing,
    error,
    refetch,
  } = useTrees(farmId, mode);

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat data pohon..." />;
  }

  if (error) {
    return (
      <ErrorState
        title="Gagal memuat pohon"
        message={error}
        actionLabel="Coba Lagi"
        onAction={refetch}
      />
    );
  }

  return (
    <ScreenContainer scroll={false} contentStyle={{ padding: 0, backgroundColor: "#F8FAFC" }}>
      <TreeListScreen
        trees={trees}
        mode={mode}
        role="owner"
        farmName={membership?.farm_name}
        refreshing={refreshing}
        allowArchiveTab
        onRefresh={refetch}
        onModeChange={setMode}
        onAddPress={() => router.push("/(owner)/trees/new")}
        onTreePress={(tree) =>
          router.push({
            pathname: "/(owner)/trees/[treeId]",
            params: { treeId: tree.id },
          })
        }
      />
    </ScreenContainer>
  );
}
