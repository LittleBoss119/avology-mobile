import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppDatePicker } from "@/src/components/ui/AppDatePicker";
import { AppPicker } from "@/src/components/ui/AppPicker";
import { getTodayInputDate } from "@/src/features/schedules/schedule.utils";
import { GROWTH_PHASE_OPTIONS, type Tree } from "@/src/features/trees/trees.types";
import { formatGrowthPhase, formatTreeDisplayCode } from "@/src/features/trees/tree.utils";
import { createGrowthPhaseRecord } from "@/src/features/growth/growthPhase.api";
import {
  DEFAULT_GROWTH_PHASE_FORM_VALUES,
  type GrowthPhaseFormValues,
} from "@/src/features/growth/growthPhase.types";

type GrowthPhaseFormProps = {
  farmId: string;
  tree: Tree;
  onCancel: () => void;
  onSuccess: () => void;
};

function validateForm(values: GrowthPhaseFormValues) {
  const errors: Partial<Record<keyof GrowthPhaseFormValues, string>> = {};

  if (!values.phase) {
    errors.phase = "Fase pertumbuhan wajib dipilih.";
  }

  if (!values.phase_date.trim()) {
    errors.phase_date = "Tanggal fase wajib diisi.";
  }

  return errors;
}

export function GrowthPhaseForm({ farmId, tree, onCancel, onSuccess }: GrowthPhaseFormProps) {
  const [values, setValues] = useState<GrowthPhaseFormValues>(() => ({
    ...DEFAULT_GROWTH_PHASE_FORM_VALUES,
    phase: tree.current_growth_phase || DEFAULT_GROWTH_PHASE_FORM_VALUES.phase,
    phase_date: getTodayInputDate(),
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof GrowthPhaseFormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function updateField<TKey extends keyof GrowthPhaseFormValues>(
    key: TKey,
    value: GrowthPhaseFormValues[TKey]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit() {
    if (submitting) return;

    const nextErrors = validateForm(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setErrorMessage("Periksa lagi data fase. Form belum lengkap.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage("");

      await createGrowthPhaseRecord({
        farm_id: farmId,
        tree_id: tree.id,
        ...values,
      });

      Alert.alert(
        "Fase berhasil dicatat",
        "Data fase masuk ke riwayat pohon. Jika fase Berbunga dipilih, estimasi panen dibuat oleh trigger database."
      );
      onSuccess();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Gagal menyimpan fase pertumbuhan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <Text style={styles.kicker}>Growth Phase Tracking</Text>
        <Text style={styles.title}>Catat Fase Pohon</Text>
        <Text style={styles.subtitle}>
          Pohon {formatTreeDisplayCode(tree)} saat ini berada pada fase {formatGrowthPhase(tree.current_growth_phase)}.
        </Text>
      </View>

      {errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.formCard}>
        <AppPicker
          label="Fase Pertumbuhan"
          value={values.phase}
          options={GROWTH_PHASE_OPTIONS}
          onChange={(value) => updateField("phase", value)}
          error={errors.phase}
        />

        <AppDatePicker
          label="Tanggal Fase"
          value={values.phase_date}
          maximumDate={new Date()}
          onChange={(value) => updateField("phase_date", value)}
          error={errors.phase_date}
        />

        <View style={styles.section}>
          <Text style={styles.label}>Catatan Opsional</Text>
          <TextInput
            value={values.notes}
            onChangeText={(text) => updateField("notes", text)}
            placeholder="Contoh: mulai terlihat bunga di beberapa cabang utama."
            placeholderTextColor="#9CA3AF"
            style={styles.textArea}
            multiline
            textAlignVertical="top"
          />
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Catatan sistem</Text>
        <Text style={styles.infoText}>
          Penyimpanan hanya insert ke growth_phase_records. Update fase terbaru pohon dan estimasi panen berbunga dikerjakan oleh trigger Supabase.
        </Text>
      </View>

      <View style={styles.actions}>
        <AppButton
          title={submitting ? "Menyimpan..." : "Simpan Fase"}
          loading={submitting}
          disabled={submitting}
          onPress={handleSubmit}
        />
        <AppButton title="Batal" variant="secondary" disabled={submitting} onPress={onCancel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  headerCard: {
    borderRadius: 22,
    backgroundColor: "#0F3D2E",
    padding: 18,
  },
  kicker: {
    color: "#86EFAC",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  title: {
    marginTop: 6,
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "900",
  },
  subtitle: {
    marginTop: 8,
    color: "#D1FAE5",
    fontSize: 14,
    lineHeight: 20,
  },
  formCard: {
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
    gap: 4,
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
    minHeight: 116,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  infoBox: {
    borderRadius: 16,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    padding: 14,
  },
  infoTitle: {
    color: "#14532D",
    fontSize: 14,
    fontWeight: "900",
  },
  infoText: {
    marginTop: 5,
    color: "#166534",
    fontSize: 13,
    lineHeight: 19,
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
    marginTop: 2,
  },
});
