import { useCallback, useState } from "react";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { ScheduleForm } from "@/src/components/schedules/ScheduleForm";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getCareScheduleSopId, getCareTaskById } from "@/src/features/schedules/schedules.api";
import type { CareTask, ScheduleFormValues } from "@/src/features/schedules/schedules.types";
import { isTaskDone } from "@/src/features/schedules/schedule.utils";
import { getCareActivityByTask } from "@/src/features/activities/activities.api";

function mapTaskToFormValues(task: CareTask, sopId: string | null): ScheduleFormValues {
  return {
    sop_id: sopId ?? "",
    title: task.title,
    activity_type: task.activity_type,
    target_type: task.target_type,
    target_tree_id: task.target_tree_id ?? "",
    target_block_name: task.target_block_name ?? "",
    scheduled_date: task.task_date,
    instructions: task.instructions ?? "",
  };
}

export default function EditCareScheduleScreen() {
  const params = useLocalSearchParams<{ taskId: string }>();
  const taskId = params.taskId;
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [task, setTask] = useState<CareTask | null>(null);
  const [sopId, setSopId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTask = useCallback(async () => {
    if (!farmId || !taskId) return;

    try {
      setLoading(true);
      setError("");
      const [taskResult, activityResult] = await Promise.all([
        getCareTaskById({ farmId, taskId }),
        getCareActivityByTask({ farmId, taskId }),
      ]);

      if (activityResult || isTaskDone(taskResult.status)) {
        setError("Jadwal yang sudah direalisasikan tidak bisa diedit.");
        setTask(null);
        setSopId(null);
        return;
      }

      const scheduleSopId = taskResult.schedule_id
        ? await getCareScheduleSopId({ farmId, scheduleId: taskResult.schedule_id })
        : null;

      setTask(taskResult);
      setSopId(scheduleSopId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat jadwal.");
    } finally {
      setLoading(false);
    }
  }, [farmId, taskId]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat form edit jadwal..." />;
  }

  if (errorMessage) {
    return <ErrorState title="Gagal memuat membership" message={errorMessage} onAction={refresh} />;
  }

  if (error || !membership || !farmId || !task) {
    return (
      <ErrorState
        title="Jadwal tidak bisa diedit"
        message={error || "Data jadwal tidak ditemukan."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  return (
    <ScreenContainer>
      <ScheduleForm
        mode="edit"
        farmId={farmId}
        taskId={task.id}
        initialValues={mapTaskToFormValues(task, sopId)}
        onCancel={() => router.back()}
        onSuccess={(updatedTaskId) => router.replace(`/(owner)/schedules/${updatedTaskId}` as never)}
      />
    </ScreenContainer>
  );
}
