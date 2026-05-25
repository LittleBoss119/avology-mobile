import { router } from "expo-router";
import { ConditionReportForm } from "@/src/components/trees/ConditionReportForm";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function WorkerConditionReportScreen() {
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
        role="worker"
        onCancel={() => router.back()}
        onSuccess={(treeId) =>
          router.replace({
            pathname: "/(worker)/trees/[treeId]",
            params: { treeId },
          })
        }
      />
    </ScreenContainer>
  );
}
