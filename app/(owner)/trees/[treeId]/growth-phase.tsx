import { router, useLocalSearchParams } from "expo-router";
import { GrowthPhaseForm } from "@/src/components/growth/GrowthPhaseForm";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { useTreeDetail } from "@/src/features/trees/useTreeDetail";

export default function OwnerGrowthPhaseFormScreen() {
  const params = useLocalSearchParams<{ treeId: string }>();
  const treeId = params.treeId;

  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;
  const isOwner = membership?.role === "owner" && membership?.status === "active";

  const { tree, loading: treeLoading, error: treeError } = useTreeDetail({
    farmId,
    treeId,
    includeArchived: false,
  });

  if (membershipLoading || treeLoading) {
    return <LoadingState message="Memuat form fase pohon..." />;
  }

  if (errorMessage) {
    return <ErrorState title="Gagal memuat akses" message={errorMessage} onAction={refresh} />;
  }

  if (!isOwner) {
    return (
      <ErrorState
        title="Akses owner diperlukan"
        message="Hanya owner yang boleh mencatat fase pertumbuhan pada tahap P1 ini. Worker tetap hanya dapat melihat data pohon terbatas."
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  if (!farmId || treeError || !tree) {
    return (
      <ErrorState
        title="Pohon tidak ditemukan"
        message={treeError ?? "Data pohon tidak tersedia atau sudah tidak aktif."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <ScreenContainer>
      <GrowthPhaseForm
        farmId={farmId}
        tree={tree}
        onCancel={() => router.back()}
        onSuccess={() =>
          router.replace({
            pathname: "/(owner)/trees/[treeId]",
            params: { treeId: tree.id },
          })
        }
      />
    </ScreenContainer>
  );
}
