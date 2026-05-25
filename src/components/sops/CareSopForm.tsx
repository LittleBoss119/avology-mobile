import { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppInput } from "@/src/components/ui/AppInput";
import { AppPicker } from "@/src/components/ui/AppPicker";
import {
  CARE_ACTIVITY_TYPE_OPTIONS,
  CARE_TARGET_TYPE_OPTIONS,
} from "@/src/features/schedules/schedules.types";
import {
  createCareSop,
  updateCareSop,
} from "@/src/features/sops/careSops.api";
import {
  DEFAULT_CARE_SOP_FORM_VALUES,
  type CareSopFormValues,
} from "@/src/features/sops/careSops.types";

type CareSopFormProps = {
  farmId: string;
  sopId?: string;
  mode?: "create" | "edit";
  initialValues?: CareSopFormValues;
  onCancel: () => void;
  onSuccess: () => void;
};

export function CareSopForm({
  farmId,
  sopId,
  mode = "create",
  initialValues,
  onCancel,
  onSuccess,
}: CareSopFormProps) {
  const [values, setValues] = useState<CareSopFormValues>(() => ({
    ...DEFAULT_CARE_SOP_FORM_VALUES,
    ...initialValues,
  }));
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isEdit = mode === "edit";

  function updateField<TKey extends keyof CareSopFormValues>(
    key: TKey,
    value: CareSopFormValues[TKey]
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit() {
    if (submitting) return;

    try {
      setSubmitting(true);
      setErrorMessage("");

      if (isEdit) {
        if (!sopId) {
          throw new Error("ID SOP tidak ditemukan untuk mode edit.");
        }

        await updateCareSop({
          farm_id: farmId,
          sop_id: sopId,
          ...values,
        });
        Alert.alert("Berhasil", "SOP perawatan berhasil diperbarui.");
        onSuccess();
        return;
      }

      await createCareSop({
        farm_id: farmId,
        ...values,
      });
      Alert.alert("Berhasil", "SOP perawatan berhasil dibuat.");
      onSuccess();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Gagal menyimpan SOP.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEdit ? "Edit SOP Perawatan" : "Tambah SOP Perawatan"}</Text>
      <Text style={styles.subtitle}>
        SOP akan dipakai sebagai template saat owner membuat jadwal. Template, bukan kitab suci, jadi jadwal tetap bisa diedit manual.
      </Text>

      {errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <AppInput
        label="Nama SOP"
        value={values.name}
        onChangeText={(text) => updateField("name", text)}
        placeholder="Contoh: Pemupukan NPK fase vegetatif"
      />

      <AppPicker
        label="Jenis Aktivitas"
        value={values.activity_type}
        options={CARE_ACTIVITY_TYPE_OPTIONS}
        onChange={(value) => updateField("activity_type", value)}
      />

      <AppPicker
        label="Target Default"
        value={values.target_type}
        options={CARE_TARGET_TYPE_OPTIONS}
        onChange={(value) => updateField("target_type", value)}
      />

      <AppInput
        label="Frekuensi Rekomendasi"
        value={values.recommended_frequency}
        onChangeText={(text) => updateField("recommended_frequency", text)}
        placeholder="Contoh: 2 minggu sekali / setelah hujan deras"
      />

      <View style={styles.section}>
        <Text style={styles.label}>Instruksi SOP</Text>
        <TextInput
          value={values.instructions}
          onChangeText={(text) => updateField("instructions", text)}
          placeholder="Tulis instruksi perawatan yang ringkas dan operasional. Jangan bikin pekerja membaca novel di kebun."
          placeholderTextColor="#9CA3AF"
          style={styles.textArea}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Catatan Opsional</Text>
        <TextInput
          value={values.notes}
          onChangeText={(text) => updateField("notes", text)}
          placeholder="Catatan tambahan, takaran, atau kondisi khusus."
          placeholderTextColor="#9CA3AF"
          style={[styles.textArea, styles.notesArea]}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.actions}>
        <AppButton
          title={submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan SOP"}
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
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: -8,
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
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
    minHeight: 130,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  notesArea: {
    minHeight: 92,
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
