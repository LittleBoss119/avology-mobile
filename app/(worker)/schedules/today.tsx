import { useCallback, useMemo, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { ScheduleListScreen } from "@/src/components/schedules/ScheduleListScreen";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getWorkerCareTasks } from "@/src/features/schedules/schedules.api";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import { getTodayInputDate } from "@/src/features/schedules/schedule.utils";

export default function WorkerTodayScheduleScreen() {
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
      const result = await getWorkerCareTasks({ farmId, onlyToday: false });
      setTasks(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat tugas.");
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

  const today = getTodayInputDate();
  const todayTasks = useMemo(() => tasks.filter((task) => task.task_date === today), [tasks, today]);
  const visibleTasks = todayTasks.length > 0 ? todayTasks : tasks;

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat jadwal worker..." />;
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
        tasks={visibleTasks}
        role="worker"
        farmName={membership?.farm_name}
        refreshing={refreshing}
        onRefresh={() => loadTasks("refresh")}
        onTaskPress={(task) => router.push(`/(worker)/schedules/${task.id}` as never)}
        emptyTitle="Tidak ada jadwal"
        emptyDescription="Belum ada tugas perawatan dari owner. Hari tanpa tugas, makhluk langka yang biasanya langsung disalahgunakan untuk scrolling."
      />
    </ScreenContainer>
  );
}
