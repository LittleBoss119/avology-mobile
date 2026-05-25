import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppDatePicker } from "@/src/components/ui/AppDatePicker";
import { AppSelect } from "@/src/components/ui/AppSelect";
import {
  DEFAULT_TREE_FORM_VALUES,
  TREE_CONDITION_OPTIONS,
  type TreeFormValues,
} from "@/src/features/trees/trees.types";
import {
  TREE_COLUMN_OPTIONS,
  TREE_ROW_OPTIONS,
  TREE_VARIETY_OPTIONS,
} from "@/src/features/trees/tree.constants";
import {
  buildTreeDisplayCode,
  calculatePlantAge,
  formatGrowthPhase,
  getInitialGrowthPhaseFromPlantedAt,
  normalizeTreeRowLabel,
  validateTreeForm,
} from "@/src/features/trees/tree.utils";

type TreeFormProps = {
  mode: "create" | "edit";
  initialValues?: TreeFormValues;
  loading?: boolean;
  submitLabel?: string;
  onCancel: () => void;
  onSubmit: (values: TreeFormValues) => Promise<void> | void;
};

export function TreeForm({
  mode,
  initialValues = DEFAULT_TREE_FORM_VALUES,
  loading = false,
  submitLabel,
  onCancel,
  onSubmit,
}: TreeFormProps) {
  const [values, setValues] = useState<TreeFormValues>(initialValues);
  const [submitted, setSubmitted] = useState(false);

  const errors = useMemo(() => validateTreeForm(values), [values]);
  const plantAge = calculatePlantAge(values.planted_at);
  const automaticInitialPhase = getInitialGrowthPhaseFromPlantedAt(values.planted_at);
  const displayCode = buildTreeDisplayCode(values.row_label, values.column_number);

  function setValue<K extends keyof TreeFormValues>(
    key: K,
    value: TreeFormValues[K]
  ) {
    setValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSubmit() {
    setSubmitted(true);

    const currentErrors = validateTreeForm(values);
    if (Object.keys(currentErrors).length > 0) return;

    await onSubmit({
      ...values,
      current_growth_phase:
        mode === "create"
          ? getInitialGrowthPhaseFromPlantedAt(values.planted_at)
          : values.current_growth_phase,
      row_label: normalizeTreeRowLabel(values.row_label),
      column_number: values.column_number.trim(),
    });
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>
          {mode === "create" ? "Tambah Pohon" : "Edit Pohon"}
        </Text>
        <Text style={styles.description}>
          Posisi pohon memakai baris dan kolom kebun. Kode pohon digenerate
          otomatis seperti P-02 agar data tetap konsisten.
        </Text>

        <View style={styles.positionRow}>
          <View style={styles.positionField}>
            <AppSelect
              label="Baris *"
              value={values.row_label}
              options={TREE_ROW_OPTIONS}
              onChange={(value) => setValue("row_label", value)}
              error={submitted ? errors.row_label : undefined}
            />
          </View>

          <View style={styles.positionField}>
            <AppSelect
              label="Kolom *"
              value={values.column_number}
              options={TREE_COLUMN_OPTIONS}
              onChange={(value) => setValue("column_number", value)}
              error={submitted ? errors.column_number : undefined}
            />
          </View>
        </View>

        <View style={styles.codePreviewBox}>
          <Text style={styles.codePreviewLabel}>Kode pohon otomatis</Text>
          <Text style={styles.codePreviewValue}>{displayCode || "-"}</Text>
          <Text style={styles.codePreviewHelp}>
            Kode ini tidak diinput manual. Sistem membentuknya dari baris dan kolom.
          </Text>
        </View>

        <AppSelect
          label="Varietas *"
          value={values.variety}
          options={TREE_VARIETY_OPTIONS}
          onChange={(value) => setValue("variety", value)}
          placeholder="Pilih varietas"
          error={submitted ? errors.variety : undefined}
        />

        <AppDatePicker
          label="Tanggal Tanam"
          value={values.planted_at}
          placeholder="Pilih tanggal tanam"
          maximumDate={new Date()}
          onChange={(dateValue) => setValue("planted_at", dateValue)}
          error={submitted ? errors.planted_at : undefined}
        />

        <View style={styles.ageBox}>
          <Text style={styles.ageLabel}>Umur otomatis</Text>
          <Text style={styles.ageValue}>{plantAge}</Text>
        </View>

        <View style={styles.readOnlyBox}>
          <Text style={styles.readOnlyLabel}>
            {mode === "create" ? "Fase awal otomatis" : "Fase saat ini"}
          </Text>
          <Text style={styles.readOnlyValue}>
            {formatGrowthPhase(mode === "create" ? automaticInitialPhase : values.current_growth_phase)}
          </Text>
          <Text style={styles.readOnlyHelp}>
            {mode === "create"
              ? "Fase awal tidak dipilih manual. Sistem mengunci Awal Tanam untuk pohon kurang dari 3 bulan dan Vegetatif untuk pohon 3 bulan ke atas berdasarkan tanggal tanam."
              : "Perubahan fase berjalan dicatat lewat tombol Catat fase di detail pohon agar masuk timeline riwayat. Form edit ini hanya untuk koreksi data dasar pohon."}
          </Text>
        </View>

        <AppSelect
          label="Status Kondisi"
          value={values.current_condition}
          options={TREE_CONDITION_OPTIONS}
          onChange={(value) => setValue("current_condition", value)}
        />

        <Field
          label="Catatan"
          value={values.last_note}
          placeholder="Catatan awal atau kondisi terakhir"
          multiline
          numberOfLines={4}
          onChangeText={(text) => setValue("last_note", text)}
        />

        <View style={styles.actions}>
          <AppButton
            title={submitLabel ?? (mode === "create" ? "Simpan Pohon" : "Simpan Perubahan")}
            onPress={handleSubmit}
            loading={loading}
            disabled={loading}
          />
          <AppButton
            title="Batal"
            variant="secondary"
            onPress={onCancel}
            disabled={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

type FieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: "default" | "numbers-and-punctuation" | "number-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  onChangeText: (text: string) => void;
};

function Field({
  label,
  value,
  placeholder,
  error,
  multiline,
  numberOfLines,
  keyboardType = "default",
  autoCapitalize = "sentences",
  onChangeText,
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        placeholder={placeholder}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={numberOfLines}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={[styles.input, multiline && styles.textarea, error && styles.inputError]}
        placeholderTextColor="#9CA3AF"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: "#F9FAFB",
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  description: {
    marginTop: 6,
    marginBottom: 18,
    color: "#6B7280",
    lineHeight: 20,
  },
  positionRow: {
    flexDirection: "row",
    gap: 12,
  },
  positionField: {
    flex: 1,
  },
  field: {
    marginBottom: 14,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#111827",
  },
  textarea: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  inputError: {
    borderColor: "#DC2626",
  },
  error: {
    fontSize: 12,
    color: "#DC2626",
  },
  codePreviewBox: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  codePreviewLabel: {
    fontSize: 12,
    color: "#166534",
    fontWeight: "800",
  },
  codePreviewValue: {
    marginTop: 4,
    fontSize: 24,
    color: "#111827",
    fontWeight: "900",
  },
  codePreviewHelp: {
    marginTop: 4,
    color: "#166534",
    lineHeight: 18,
  },
  ageBox: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  ageLabel: {
    fontSize: 12,
    color: "#166534",
    fontWeight: "700",
  },
  ageValue: {
    marginTop: 4,
    fontSize: 15,
    color: "#14532D",
    fontWeight: "800",
  },
  readOnlyBox: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  readOnlyLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "800",
  },
  readOnlyValue: {
    marginTop: 5,
    fontSize: 16,
    color: "#0F172A",
    fontWeight: "900",
  },
  readOnlyHelp: {
    marginTop: 6,
    color: "#64748B",
    lineHeight: 19,
    fontSize: 13,
  },
  actions: {
    marginTop: 10,
    gap: 10,
  },
});
