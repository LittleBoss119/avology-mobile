import { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { AppButton } from "@/src/components/ui/AppButton";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TaskDetailCard } from "@/src/components/schedules/TaskDetailCard";
import { ActivityCard } from "@/src/components/activities/ActivityCard";
import { useAuth } from "@/src/features/auth/useAuth";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getCareTaskById } from "@/src/features/schedules/schedules.api";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import { isTaskDone } from "@/src/features/schedules/schedule.utils";
import { getCareActivityByTask } from "@/src/features/activities/activities.api";
import {
  getCareActivityEditBlockedReason,
  type CareActivity,
} from "@/src/features/activities/activities.types";

export default function WorkerScheduleDetailScreen() {
  const params = useLocalSearchParams<{ taskId: string }>();
  const taskId = params.taskId;
  const { user } = useAuth();
  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [task, setTask] = useState<CareTask | null>(null);
  const [activity, setActivity] = useState<CareActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetail = useCallback(async () => {
    if (!farmId || !taskId) return;

    try {
      setLoading(true);
      setError("");
      const [taskResult, activityResult] = await Promise.all([
        getCareTaskById({ farmId, taskId }),
        getCareActivityByTask({ farmId, taskId }),
      ]);
      setTask(taskResult);
      setActivity(activityResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat detail jadwal.");
    } finally {
      setLoading(false);
    }
  }, [farmId, taskId]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail])
  );

  const editBlockedReason = useMemo(() => {
    if (!activity) return null;
    return getCareActivityEditBlockedReason(activity, user?.id);
  }, [activity, user?.id]);

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat detail jadwal..." />;
  }

  if (error || !task) {
    return <ErrorState title="Jadwal tidak ditemukan" message={error || "Data tidak ditemukan."} actionLabel="Kembali" onAction={() => router.back()} />;
  }

  return (
    <ScreenContainer contentStyle={styles.container}>
      <TaskDetailCard task={task} />

      {activity ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Realisasi Tersimpan</Text>
          <ActivityCard activity={activity} />
        </View>
      ) : null}

      <View style={styles.actions}>
        {!isTaskDone(task.status) && !activity ? (
          <AppButton
            title="Catat Realisasi"
            onPress={() => router.push(`/(worker)/schedules/${task.id}/realization` as never)}
          />
        ) : null}

        {activity && !editBlockedReason ? (
          <AppButton
            title="Edit Laporan"
            onPress={() => router.push(`/(worker)/schedules/${task.id}/realization` as never)}
          />
        ) : null}

        {activity && editBlockedReason ? (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>{editBlockedReason}</Text>
          </View>
        ) : null}

        {isTaskDone(task.status) && !activity ? (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>Tugas ini sudah ditandai selesai/tertunda, tetapi laporan realisasi tidak ditemukan.</Text>
          </View>
        ) : null}

        {task.target_tree_id ? (
          <AppButton
            title="Buka Detail Pohon"
            variant="secondary"
            onPress={() => router.push(`/(worker)/trees/${task.target_tree_id}` as never)}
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
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  actions: {
    gap: 10,
  },
  infoBox: {
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    padding: 14,
  },
  infoText: {
    color: "#1E40AF",
    lineHeight: 20,
  },
});
