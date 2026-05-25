import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { ActivityDetailCard } from "@/src/components/activities/ActivityDetailCard";
import { AppButton } from "@/src/components/ui/AppButton";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getCareActivityById } from "@/src/features/activities/activities.api";
import type { CareActivity } from "@/src/features/activities/activities.types";

export default function OwnerActivityDetailScreen() {
  const params = useLocalSearchParams<{ activityId: string }>();
  const activityId = params.activityId;
  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [activity, setActivity] = useState<CareActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActivity = useCallback(async () => {
    if (!farmId || !activityId) return;

    try {
      setLoading(true);
      setError("");
      const result = await getCareActivityById({ farmId, activityId });
      setActivity(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail realisasi.");
    } finally {
      setLoading(false);
    }
  }, [farmId, activityId]);

  useFocusEffect(
    useCallback(() => {
      loadActivity();
    }, [loadActivity])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat detail realisasi..." />;
  }

  if (error || !activity) {
    return <ErrorState title="Realisasi tidak ditemukan" message={error || "Data tidak ditemukan."} actionLabel="Kembali" onAction={() => router.back()} />;
  }

  return (
    <ScreenContainer contentStyle={styles.container}>
      <ActivityDetailCard activity={activity} />

      <View style={styles.actions}>
        {activity.tree_id ? (
          <AppButton
            title="Buka Detail Pohon"
            variant="secondary"
            onPress={() => router.push({ pathname: "/(owner)/trees/[treeId]", params: { treeId: activity.tree_id } })}
          />
        ) : null}
        {activity.task_id ? (
          <AppButton
            title="Buka Detail Jadwal"
            variant="secondary"
            onPress={() => router.push(`/(owner)/schedules/${activity.task_id}` as never)}
          />
        ) : null}
        <AppButton title="Kembali" variant="secondary" onPress={() => router.back()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  actions: {
    gap: 10,
  },
});
