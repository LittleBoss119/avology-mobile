import { router } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TreeListScreen } from "@/src/components/trees/TreeListScreen";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { useTrees } from "@/src/features/trees/useTrees";

export default function WorkerTreeLimitedListScreen() {
  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const {
    trees,
    loading,
    refreshing,
    error,
    refetch,
  } = useTrees(farmId, "active");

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
        mode="active"
        role="worker"
        farmName={membership?.farm_name}
        refreshing={refreshing}
        onRefresh={refetch}
        onTreePress={(tree) =>
          router.push({
            pathname: "/(worker)/trees/[treeId]",
            params: { treeId: tree.id },
          })
        }
      />
    </ScreenContainer>
  );
}
