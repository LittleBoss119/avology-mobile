import { router } from "expo-router";
import { CareSopForm } from "@/src/components/sops/CareSopForm";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function AddCareSopRoute() {
  const { membership, loading, errorMessage, refresh } = useActiveMembership();

  if (loading) {
    return <LoadingState message="Memuat data kebun..." />;
  }

  if (errorMessage) {
    return <ErrorState title="Gagal memuat membership" message={errorMessage} onAction={refresh} />;
  }

  if (!membership) {
    return <LoadingState message="Mengalihkan..." />;
  }

  return (
    <ScreenContainer>
      <CareSopForm
        farmId={membership.farm_id}
        onCancel={() => router.back()}
        onSuccess={() => router.replace("/(owner)/sops" as never)}
      />
    </ScreenContainer>
  );
}
