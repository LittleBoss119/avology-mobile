import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { ActivityListScreen } from "@/src/components/activities/ActivityListScreen";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getCareActivitiesByFarm } from "@/src/features/activities/activities.api";
import type { CareActivity } from "@/src/features/activities/activities.types";

export default function OwnerActivityListScreen() {
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [activities, setActivities] = useState<CareActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadActivities = useCallback(async (mode: "initial" | "refresh" = "initial") => {
    if (!farmId) {
      setActivities([]);
      setLoading(false);
      return;
    }

    try {
      if (mode === "initial") setLoading(true);
      if (mode === "refresh") setRefreshing(true);
      setError("");
      const result = await getCareActivitiesByFarm(farmId);
      setActivities(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat laporan realisasi.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [farmId]);

  useFocusEffect(
    useCallback(() => {
      loadActivities("initial");
    }, [loadActivities])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat laporan realisasi..." />;
  }

  if (errorMessage || error) {
    return (
      <ErrorState
        title="Gagal memuat laporan"
        message={errorMessage || error}
        actionLabel="Coba Lagi"
        onAction={errorMessage ? refresh : () => loadActivities("refresh")}
      />
    );
  }

  return (
    <ScreenContainer scroll={false} contentStyle={{ padding: 0, backgroundColor: "#F8FAFC" }}>
      <ActivityListScreen
        activities={activities}
        farmName={membership?.farm_name}
        refreshing={refreshing}
        onRefresh={() => loadActivities("refresh")}
        onActivityPress={(activity) => router.push({ pathname: "/(owner)/activities/[activityId]", params: { activityId: activity.id } })}
        emptyTitle="Belum ada realisasi"
        emptyDescription="Laporan worker akan muncul di sini setelah mereka mencatat tugas selesai atau tertunda. Minimal lebih rapi daripada mencari kabar pekerjaan lewat ingatan manusia yang terkenal rapuh itu."
      />
    </ScreenContainer>
  );
}
