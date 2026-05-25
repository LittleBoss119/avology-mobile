import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { ScheduleListScreen } from "@/src/components/schedules/ScheduleListScreen";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getOwnerCareTasks } from "@/src/features/schedules/schedules.api";
import type { CareTask } from "@/src/features/schedules/schedules.types";

export default function OwnerScheduleListScreen() {
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [tasks, setTasks] = useState<CareTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async (mode: "initial" | "refresh" = "initial") => {
    if (!farmId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      if (mode === "initial") setLoading(true);
      if (mode === "refresh") setRefreshing(true);
      setError("");
      const result = await getOwnerCareTasks(farmId);
      setTasks(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat jadwal.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [farmId]);

  useFocusEffect(
    useCallback(() => {
      loadTasks("initial");
    }, [loadTasks])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat jadwal perawatan..." />;
  }

  if (errorMessage || error) {
    return (
      <ErrorState
        title="Gagal memuat jadwal"
        message={errorMessage || error}
        actionLabel="Coba Lagi"
        onAction={errorMessage ? refresh : () => loadTasks("refresh")}
      />
    );
  }

  return (
    <ScreenContainer scroll={false} contentStyle={{ padding: 0, backgroundColor: "#F8FAFC" }}>
      <ScheduleListScreen
        tasks={tasks}
        role="owner"
        farmName={membership?.farm_name}
        refreshing={refreshing}
        onRefresh={() => loadTasks("refresh")}
        onAddPress={() => router.push("/(owner)/schedules/new")}
        onSopPress={() => router.push("/(owner)/sops" as never)}
        onTaskPress={(task) => router.push(`/(owner)/schedules/${task.id}` as never)}
        emptyTitle="Belum ada jadwal"
        emptyDescription="Buat jadwal perawatan pertama agar pekerjaan lapangan punya catatan yang jelas, bukan sekadar instruksi lisan yang menguap bersama angin kebun."
      />
    </ScreenContainer>
  );
}
