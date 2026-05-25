import { router, useLocalSearchParams } from "expo-router";
import { ConditionReportForm } from "@/src/components/trees/ConditionReportForm";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

function getParamValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function WorkerTreeConditionReportScreen() {
  const params = useLocalSearchParams();
  const treeId = getParamValue(params.treeId);
  const { membership, loading, errorMessage } = useActiveMembership();

  if (loading) {
    return <LoadingState message="Memuat akses kebun..." />;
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

  if (!treeId) {
    return (
      <ErrorState
        title="Pohon tidak ditemukan"
        message="ID pohon tidak tersedia pada route."
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  if (membership.role !== "worker" || membership.status !== "active") {
    return (
      <ErrorState
        title="Akses ditolak"
        message="Halaman laporan kondisi worker hanya untuk worker aktif."
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <ScreenContainer scroll={false}>
      <ConditionReportForm
        farmId={membership.farm_id}
        initialTreeId={treeId}
        role="worker"
        onCancel={() => router.back()}
        onSuccess={(reportedTreeId) =>
          router.replace({
            pathname: "/(worker)/trees/[treeId]",
            params: { treeId: reportedTreeId },
          })
        }
      />
    </ScreenContainer>
  );
}
