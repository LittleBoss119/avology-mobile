import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppDatePicker } from "@/src/components/ui/AppDatePicker";
import { AppInput } from "@/src/components/ui/AppInput";
import { AppPicker } from "@/src/components/ui/AppPicker";
import { AppSelect } from "@/src/components/ui/AppSelect";
import { LoadingState } from "@/src/components/ui/LoadingState";
import {
  getSelectableTrees,
  type SelectableTree,
} from "@/src/features/trees/treeCondition.api";
import {
  createCareScheduleWithTask,
  updateCareScheduleTask,
} from "@/src/features/schedules/schedules.api";
import { formatTreeDisplayCode, formatTreePosition } from "@/src/features/trees/tree.utils";
import { getCareSops } from "@/src/features/sops/careSops.api";
import type { CareSop } from "@/src/features/sops/careSops.types";
import {
  CARE_ACTIVITY_TYPE_OPTIONS,
  CARE_TARGET_TYPE_OPTIONS,
  DEFAULT_SCHEDULE_FORM_VALUES,
  type CareTargetType,
  type ScheduleFormValues,
} from "@/src/features/schedules/schedules.types";
import {
  formatCareActivityType,
  formatCareTargetType,
} from "@/src/features/schedules/schedule.utils";

const farmTargetOptions = CARE_TARGET_TYPE_OPTIONS;

type ScheduleFormProps = {
  farmId: string;
  taskId?: string;
  mode?: "create" | "edit";
  initialTreeId?: string;
  initialBlockName?: string;
  initialValues?: ScheduleFormValues;
  onCancel: () => void;
  onSuccess: (taskId: string) => void;
};

export function ScheduleForm({
  farmId,
  taskId,
  mode = "create",
  initialTreeId,
  initialBlockName,
  initialValues,
  onCancel,
  onSuccess,
}: ScheduleFormProps) {
  const [values, setValues] = useState<ScheduleFormValues>(() => ({
    ...DEFAULT_SCHEDULE_FORM_VALUES,
    ...initialValues,
    target_type:
      initialValues?.target_type ??
      (initialTreeId ? "tree" : initialBlockName ? "block" : "tree"),
    target_tree_id: initialValues?.target_tree_id ?? initialTreeId ?? "",
    target_block_name: initialValues?.target_block_name ?? initialBlockName ?? "",
  }));
  const [trees, setTrees] = useState<SelectableTree[]>([]);
  const [sops, setSops] = useState<CareSop[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const selectedTree = useMemo(() => {
    return trees.find((tree) => tree.id === values.target_tree_id) ?? null;
  }, [trees, values.target_tree_id]);

  const selectedSop = useMemo(() => {
    return sops.find((sop) => sop.id === values.sop_id) ?? null;
  }, [sops, values.sop_id]);

  const sopOptions = useMemo(
    () => [
      { label: "Tanpa SOP", value: "" },
      ...sops.map((sop) => ({
        label: sop.name,
        value: sop.id,
      })),
    ],
    [sops]
  );

  useEffect(() => {
    async function loadInitialData() {
      try {
        setLoadingData(true);
        setErrorMessage("");
        const [treeResult, sopResult] = await Promise.all([
          getSelectableTrees(farmId),
          getCareSops(farmId),
        ]);
        setTrees(treeResult);
        setSops(sopResult);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Gagal memuat data form jadwal."
        );
      } finally {
        setLoadingData(false);
      }
    }

    loadInitialData();
  }, [farmId]);

  function updateField<TKey extends keyof ScheduleFormValues>(
    key: TKey,
    value: ScheduleFormValues[TKey]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSopChange(sopId: string) {
    if (!sopId) {
      setValues((current) => ({ ...current, sop_id: "" }));
      return;
    }

    const sop = sops.find((item) => item.id === sopId);
    if (!sop) return;

    setValues((current) => ({
      ...current,
      sop_id: sop.id,
      title: sop.name,
      activity_type: sop.activity_type,
      target_type: sop.target_type,
      target_tree_id: sop.target_type === "tree" ? current.target_tree_id : "",
      target_block_name: sop.target_type === "block" ? current.target_block_name : "",
      instructions: sop.instructions,
    }));
  }

  function handleTargetTypeChange(value: CareTargetType) {
    setValues((current) => ({
      ...current,
      target_type: value,
      target_tree_id: value === "tree" ? current.target_tree_id : "",
      target_block_name: value === "block" ? current.target_block_name : "",
    }));
  }

  async function handleSubmit() {
    if (submitting) return;

    try {
      setSubmitting(true);
      setErrorMessage("");

      if (mode === "edit") {
        if (!taskId) {
          throw new Error("Task jadwal tidak ditemukan untuk mode edit.");
        }

        const updatedTask = await updateCareScheduleTask({
          farmId,
          taskId,
          values,
        });

        Alert.alert("Berhasil", "Jadwal perawatan berhasil diperbarui.");
        onSuccess(updatedTask.id);
        return;
      }

      const createdTask = await createCareScheduleWithTask({
        ...values,
        farm_id: farmId,
      });

      Alert.alert("Berhasil", "Jadwal perawatan dan task worker berhasil dibuat.");
      onSuccess(createdTask.id);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menyimpan jadwal."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingData) {
    return <LoadingState message="Memuat data target dan SOP jadwal..." />;
  }

  const isEdit = mode === "edit";

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEdit ? "Edit Jadwal Perawatan" : "Buat Jadwal Perawatan"}</Text>
      <Text style={styles.subtitle}>
        {isEdit
          ? "Perubahan akan diterapkan ke jadwal dan task worker selama tugas belum direalisasikan."
          : "Jadwal bisa dibuat dari SOP atau manual. SOP hanya mempercepat isi form, bukan memaksa manusia berhenti berpikir."}
      </Text>

      {errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <AppSelect
        label="Template SOP"
        value={values.sop_id}
        options={sopOptions}
        onChange={handleSopChange}
        placeholder="Pilih SOP atau buat manual"
      />

      {selectedSop ? (
        <View style={styles.sopPreviewBox}>
          <Text style={styles.sopPreviewTitle}>{selectedSop.name}</Text>
          <Text style={styles.sopPreviewText}>
            {formatCareActivityType(selectedSop.activity_type)} · {formatCareTargetType(selectedSop.target_type)}
            {selectedSop.recommended_frequency ? ` · ${selectedSop.recommended_frequency}` : ""}
          </Text>
          {selectedSop.notes ? <Text style={styles.sopPreviewNote}>{selectedSop.notes}</Text> : null}
        </View>
      ) : (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Tanpa SOP tetap bisa. Jadwal manual sengaja dipertahankan supaya P0 tidak berubah jadi korban ambisi template.
          </Text>
        </View>
      )}

      <AppInput
        label="Judul Jadwal"
        value={values.title}
        onChangeText={(text) => updateField("title", text)}
        placeholder="Contoh: Pemupukan NPK Blok A"
      />

      <AppPicker
        label="Jenis Aktivitas"
        value={values.activity_type}
        options={CARE_ACTIVITY_TYPE_OPTIONS}
        onChange={(value) => updateField("activity_type", value)}
      />

      <AppPicker
        label="Target Perawatan"
        value={values.target_type}
        options={farmTargetOptions}
        onChange={handleTargetTypeChange}
      />

      {values.target_type === "tree" ? (
        <View style={styles.section}>
          <Text style={styles.label}>Pilih Pohon</Text>
          {trees.length === 0 ? (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                Belum ada pohon aktif. Tambahkan pohon dulu kalau targetnya pohon.
              </Text>
            </View>
          ) : (
            <View style={styles.optionList}>
              {trees.map((tree) => {
                const active = tree.id === values.target_tree_id;

                return (
                  <Pressable
                    key={tree.id}
                    style={[styles.optionCard, active && styles.optionCardActive]}
                    onPress={() => updateField("target_tree_id", tree.id)}
                  >
                    <Text style={[styles.optionTitle, active && styles.activeText]}>{formatTreeDisplayCode(tree)}</Text>
                    <Text style={[styles.optionMeta, active && styles.activeText]}>
                      {tree.variety} • {formatTreePosition(tree)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {selectedTree ? (
            <Text style={styles.helperText}>Target terpilih: {formatTreeDisplayCode(selectedTree)}</Text>
          ) : null}
        </View>
      ) : null}

      {values.target_type === "block" ? (
        <AppInput
          label="Nama Blok"
          value={values.target_block_name}
          onChangeText={(text) => updateField("target_block_name", text)}
          placeholder="Contoh: A / Blok Selatan"
        />
      ) : null}

      {values.target_type === "farm" ? (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Target seluruh kebun akan menjadi tugas umum. Semua worker active dapat melihatnya.
          </Text>
        </View>
      ) : null}

      <AppDatePicker
        label="Tanggal Jadwal"
        value={values.scheduled_date}
        onChange={(value) => updateField("scheduled_date", value)}
      />

      <View style={styles.section}>
        <Text style={styles.label}>Instruksi</Text>
        <TextInput
          value={values.instructions}
          onChangeText={(text) => updateField("instructions", text)}
          placeholder="Tulis instruksi lapangan yang jelas dan singkat."
          placeholderTextColor="#9CA3AF"
          style={styles.textArea}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          assigned_to sengaja dikosongkan dulu agar task menjadi tugas umum untuk worker active. Lebih sederhana, lebih sedikit lubang untuk jatuh.
        </Text>
      </View>

      <View style={styles.actions}>
        <AppButton
          title={submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Jadwal"}
          loading={submitting}
          disabled={submitting}
          onPress={handleSubmit}
        />
        <AppButton
          title="Batal"
          variant="secondary"
          disabled={submitting}
          onPress={onCancel}
        />
      </View>
    </View>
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
    fontSize: 14,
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
  optionList: {
    gap: 10,
  },
  optionCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    padding: 14,
  },
  optionCardActive: {
    borderColor: "#166534",
    backgroundColor: "#DCFCE7",
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
  },
  optionMeta: {
    marginTop: 4,
    color: "#6B7280",
  },
  activeText: {
    color: "#14532D",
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
  helperText: {
    fontSize: 12,
    color: "#6B7280",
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
  sopPreviewBox: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    backgroundColor: "#ECFDF5",
    padding: 13,
    gap: 4,
  },
  sopPreviewTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#14532D",
  },
  sopPreviewText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#166534",
  },
  sopPreviewNote: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: "#3F6212",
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
    marginTop: 8,
  },
});
