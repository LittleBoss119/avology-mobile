import { useCallback, useState } from "react";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { CareSopForm } from "@/src/components/sops/CareSopForm";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getCareSopById } from "@/src/features/sops/careSops.api";
import type { CareSop, CareSopFormValues } from "@/src/features/sops/careSops.types";

function mapSopToFormValues(sop: CareSop): CareSopFormValues {
  return {
    name: sop.name,
    activity_type: sop.activity_type,
    target_type: sop.target_type,
    recommended_frequency: sop.recommended_frequency ?? "",
    instructions: sop.instructions,
    notes: sop.notes ?? "",
  };
}

export default function EditCareSopRoute() {
  const params = useLocalSearchParams<{ sopId: string }>();
  const sopId = params.sopId;
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [sop, setSop] = useState<CareSop | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSop = useCallback(async () => {
    if (!farmId || !sopId) return;

    try {
      setLoading(true);
      setError("");
      const result = await getCareSopById({ farmId, sopId });
      setSop(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat SOP.");
    } finally {
      setLoading(false);
    }
  }, [farmId, sopId]);

  useFocusEffect(
    useCallback(() => {
      loadSop();
    }, [loadSop])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat form edit SOP..." />;
  }

  if (errorMessage) {
    return <ErrorState title="Gagal memuat membership" message={errorMessage} onAction={refresh} />;
  }

  if (error || !membership || !farmId || !sop) {
    return (
      <ErrorState
        title="SOP tidak ditemukan"
        message={error || "Data SOP tidak ditemukan."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <ScreenContainer>
      <CareSopForm
        mode="edit"
        farmId={farmId}
        sopId={sop.id}
        initialValues={mapSopToFormValues(sop)}
        onCancel={() => router.back()}
        onSuccess={() => router.replace("/(owner)/sops" as never)}
      />
    </ScreenContainer>
  );
}
