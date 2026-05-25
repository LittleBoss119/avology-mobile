import { useCallback, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { AppButton } from "@/src/components/ui/AppButton";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TaskDetailCard } from "@/src/components/schedules/TaskDetailCard";
import { ActivityCard } from "@/src/components/activities/ActivityCard";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { cancelCareTask, getCareTaskById } from "@/src/features/schedules/schedules.api";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import { getCareActivityByTask } from "@/src/features/activities/activities.api";
import { isTaskDone } from "@/src/features/schedules/schedule.utils";
import type { CareActivity } from "@/src/features/activities/activities.types";

export default function OwnerScheduleDetailScreen() {
  const params = useLocalSearchParams<{ taskId: string }>();
  const taskId = params.taskId;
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


  function handleDeleteSchedule() {
    if (!farmId || !task) return;

    if (activity || isTaskDone(task.status)) {
      Alert.alert(
        "Tidak bisa dihapus",
        "Jadwal yang sudah direalisasikan tidak bisa dihapus. Data realisasi harus tetap menjadi jejak aktivitas, bukan korban tombol panik."
      );
      return;
    }

    Alert.alert(
      "Hapus Jadwal?",
      "Jadwal dan task worker terkait akan dibatalkan dan disembunyikan dari daftar.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelCareTask({ farmId, taskId: task.id });
              Alert.alert("Berhasil", "Jadwal berhasil dihapus.");
              router.replace("/(owner)/schedules" as never);
            } catch (err) {
              Alert.alert("Gagal", err instanceof Error ? err.message : "Gagal menghapus jadwal.");
            }
          },
        },
      ]
    );
  }

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat detail jadwal..." />;
  }

  if (error || !task) {
    return <ErrorState title="Jadwal tidak ditemukan" message={error || "Data tidak ditemukan."} actionLabel="Kembali" onAction={() => router.back()} />;
  }

  return (
    <ScreenContainer contentStyle={styles.container}>
      <TaskDetailCard task={task} />

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Laporan Realisasi</Text>
        {activity ? (
          <ActivityCard
            activity={activity}
            onPress={() => router.push(`/(owner)/activities/${activity.id}` as never)}
          />
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>Belum ada realisasi</Text>
            <Text style={styles.emptyText}>Worker belum mencatat pelaksanaan untuk task ini.</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {!activity && !isTaskDone(task.status) ? (
          <>
            <AppButton
              title="Edit Jadwal"
              onPress={() => router.push(`/(owner)/schedules/${task.id}/edit` as never)}
            />
            <AppButton
              title="Hapus Jadwal"
              variant="secondary"
              onPress={handleDeleteSchedule}
            />
          </>
        ) : null}

        {task.target_tree_id ? (
          <AppButton
            title="Buka Detail Pohon"
            variant="secondary"
            onPress={() => router.push(`/(owner)/trees/${task.target_tree_id}` as never)}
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
  emptyBox: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
  },
  emptyTitle: {
    fontWeight: "900",
    color: "#111827",
  },
  emptyText: {
    marginTop: 6,
    color: "#6B7280",
    lineHeight: 20,
  },
  actions: {
    gap: 10,
  },
});
