import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppPicker } from "@/src/components/ui/AppPicker";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TaskDetailCard } from "@/src/components/schedules/TaskDetailCard";
import { ActivityCard } from "@/src/components/activities/ActivityCard";
import { useAuth } from "@/src/features/auth/useAuth";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getCareTaskById } from "@/src/features/schedules/schedules.api";
import type { ActivityRealizationStatus, CareTask } from "@/src/features/schedules/schedules.types";
import { REALIZATION_STATUS_OPTIONS } from "@/src/features/schedules/schedules.types";
import {
  getCareActivityByTask,
  submitCareRealization,
  updateCareRealization,
} from "@/src/features/activities/activities.api";
import {
  CARE_ACTIVITY_EDIT_WINDOW_HOURS,
  getCareActivityEditBlockedReason,
  type CareActivity,
} from "@/src/features/activities/activities.types";

export default function CareRealizationFormScreen() {
  const params = useLocalSearchParams<{ taskId: string }>();
  const taskId = params.taskId;
  const { user } = useAuth();
  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [task, setTask] = useState<CareTask | null>(null);
  const [existingActivity, setExistingActivity] = useState<CareActivity | null>(null);
  const [status, setStatus] = useState<ActivityRealizationStatus>("selesai");
  const [notes, setNotes] = useState("");
  const [editReason, setEditReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditMode = Boolean(existingActivity);

  const loadTask = useCallback(async () => {
    if (!farmId || !taskId) return;

    try {
      setLoading(true);
      setError("");
      const [taskResult, activityResult] = await Promise.all([
        getCareTaskById({ farmId, taskId }),
        getCareActivityByTask({ farmId, taskId }),
      ]);
      setTask(taskResult);
      setExistingActivity(activityResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat tugas.");
    } finally {
      setLoading(false);
    }
  }, [farmId, taskId]);

  useFocusEffect(
    useCallback(() => {
      loadTask();
    }, [loadTask])
  );

  useEffect(() => {
    if (!existingActivity) return;

    setStatus(existingActivity.realization_status);
    setNotes(existingActivity.notes ?? "");
  }, [existingActivity]);

  const editBlockedReason = useMemo(() => {
    if (!existingActivity) return null;
    return getCareActivityEditBlockedReason(existingActivity, user?.id);
  }, [existingActivity, user?.id]);

  async function handleSubmit() {
    if (!farmId || !taskId) return;

    try {
      setSubmitting(true);
      setError("");

      if (existingActivity) {
        await updateCareRealization({
          farmId,
          activityId: existingActivity.id,
          realizationStatus: status,
          notes,
          editReason,
        });

        Alert.alert("Berhasil", "Laporan realisasi berhasil diperbarui.");
      } else {
        await submitCareRealization({
          farmId,
          taskId,
          realizationStatus: status,
          notes,
        });

        Alert.alert("Berhasil", "Realisasi perawatan berhasil disimpan.");
      }

      router.replace(`/(worker)/schedules/${taskId}` as never);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan realisasi.");
    } finally {
      setSubmitting(false);
    }
  }

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat form realisasi..." />;
  }

  if (error && !task) {
    return <ErrorState title="Tugas tidak ditemukan" message={error} actionLabel="Kembali" onAction={() => router.back()} />;
  }

  if (!task) {
    return <ErrorState title="Tugas tidak ditemukan" message="Data tugas tidak tersedia." actionLabel="Kembali" onAction={() => router.back()} />;
  }

  const submitTitle = isEditMode ? "Simpan Perubahan" : "Simpan Realisasi";

  return (
    <ScreenContainer contentStyle={styles.container}>
      <Text style={styles.title}>{isEditMode ? "Edit Laporan Realisasi" : "Catat Realisasi"}</Text>
      <Text style={styles.subtitle}>
        {isEditMode
          ? `Laporan hanya bisa diedit maksimal ${CARE_ACTIVITY_EDIT_WINDOW_HOURS} jam setelah dibuat dan harus menyertakan alasan perubahan.`
          : "Isi hasil pelaksanaan tugas. Status task akan berubah setelah laporan disimpan."}
      </Text>

      <TaskDetailCard task={task} />

      {existingActivity ? (
        <View style={styles.section}>
          <Text style={styles.label}>Laporan Saat Ini</Text>
          <ActivityCard activity={existingActivity} />
        </View>
      ) : null}

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {editBlockedReason ? (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>{editBlockedReason}</Text>
        </View>
      ) : null}

      <AppPicker
        label="Status Realisasi"
        value={status}
        options={REALIZATION_STATUS_OPTIONS}
        onChange={setStatus}
      />

      <View style={styles.section}>
        <Text style={styles.label}>Catatan Aktivitas</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Contoh: Pemupukan selesai dilakukan pada 5 pohon, kondisi tanah lembap."
          placeholderTextColor="#9CA3AF"
          style={styles.textArea}
          multiline
          textAlignVertical="top"
          editable={!submitting && !editBlockedReason}
        />
      </View>

      {isEditMode ? (
        <View style={styles.section}>
          <Text style={styles.label}>Alasan Perubahan</Text>
          <TextInput
            value={editReason}
            onChangeText={setEditReason}
            placeholder="Contoh: Salah memilih status, seharusnya tertunda karena pupuk belum tersedia."
            placeholderTextColor="#9CA3AF"
            style={styles.textAreaSmall}
            multiline
            textAlignVertical="top"
            editable={!submitting && !editBlockedReason}
          />
        </View>
      ) : null}

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Kalau target task adalah pohon, laporan ini otomatis masuk histori realisasi perawatan pohon tersebut melalui data care_activities.
        </Text>
      </View>

      <View style={styles.actions}>
        <AppButton
          title={submitting ? "Menyimpan..." : submitTitle}
          loading={submitting}
          disabled={submitting || Boolean(editBlockedReason)}
          onPress={handleSubmit}
        />
        <AppButton
          title="Batal"
          variant="secondary"
          disabled={submitting}
          onPress={() => router.back()}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: -8,
    color: "#6B7280",
    lineHeight: 20,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111827",
  },
  textArea: {
    minHeight: 120,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  textAreaSmall: {
    minHeight: 88,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  infoBox: {
    borderRadius: 14,
    backgroundColor: "#EFF6FF",
    padding: 12,
  },
  infoText: {
    color: "#1E40AF",
    fontSize: 13,
    lineHeight: 18,
  },
  warningBox: {
    borderRadius: 14,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 12,
  },
  warningText: {
    color: "#92400E",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
  },
  errorBox: {
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
    padding: 12,
  },
  errorText: {
    color: "#991B1B",
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    gap: 12,
  },
});
