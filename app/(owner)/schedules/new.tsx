import { useCallback } from "react";
import { BackHandler } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { ScheduleForm } from "@/src/components/schedules/ScheduleForm";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function AddCareScheduleScreen() {
  const params = useLocalSearchParams<{ treeId?: string; blockName?: string }>();
  const { membership, loading, errorMessage, refresh } = useActiveMembership();

  const initialTreeId = typeof params.treeId === "string" ? params.treeId : undefined;
  const initialBlockName = typeof params.blockName === "string" ? params.blockName : undefined;

  const goBackToSource = useCallback(() => {
    if (initialTreeId) {
      router.replace({
        pathname: "/(owner)/trees/[treeId]",
        params: { treeId: initialTreeId },
      } as never);
      return;
    }

    router.replace("/(owner)/schedules" as never);
  }, [initialTreeId]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        goBackToSource();
        return true;
      });

      return () => subscription.remove();
    }, [goBackToSource])
  );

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
      <ScheduleForm
        farmId={membership.farm_id}
        initialTreeId={initialTreeId}
        initialBlockName={initialBlockName}
        onCancel={goBackToSource}
        onSuccess={(taskId) => router.replace(`/(owner)/schedules/${taskId}` as never)}
      />
    </ScreenContainer>
  );
}
