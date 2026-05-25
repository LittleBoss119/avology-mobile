import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { LoadingState } from "@/src/components/ui/LoadingState";
import {
  getSelectableTrees,
  SelectableTree,
  submitTreeConditionReport,
  TREE_CONDITION_FORM_OPTIONS,
} from "@/src/features/trees/treeCondition.api";
import type { TreeConditionStatus } from "@/src/features/trees/trees.types";
import { formatTreeDisplayCode, formatTreePosition } from "@/src/features/trees/tree.utils";

type ConditionReportFormProps = {
  farmId: string;
  initialTreeId?: string;
  role: "owner" | "worker";
  onCancel: () => void;
  onSuccess: (treeId: string) => void;
};

export function ConditionReportForm({
  farmId,
  initialTreeId,
  role,
  onCancel,
  onSuccess,
}: ConditionReportFormProps) {
  const [trees, setTrees] = useState<SelectableTree[]>([]);
  const [selectedTreeId, setSelectedTreeId] = useState(initialTreeId ?? "");
  const [conditionStatus, setConditionStatus] =
    useState<TreeConditionStatus>("sehat");
  const [symptoms, setSymptoms] = useState("");
  const [notes, setNotes] = useState("");
  const [loadingTrees, setLoadingTrees] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const selectedTree = useMemo(() => {
    return trees.find((tree) => tree.id === selectedTreeId) ?? null;
  }, [trees, selectedTreeId]);

  const isOpenedFromTreeDetail = Boolean(initialTreeId);

  useEffect(() => {
    async function loadTrees() {
      try {
        setLoadingTrees(true);
        setErrorMessage("");

        const result = await getSelectableTrees(farmId);
        setTrees(result);

        if (initialTreeId) {
          const exists = result.some((tree) => tree.id === initialTreeId);

          if (exists) {
            setSelectedTreeId(initialTreeId);
          } else {
            setErrorMessage(
              "Pohon tidak ditemukan atau bukan bagian dari kebun aktif."
            );
          }
        }
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Gagal memuat daftar pohon."
        );
      } finally {
        setLoadingTrees(false);
      }
    }

    loadTrees();
  }, [farmId, initialTreeId]);

  async function handleSubmit() {
    try {
      setSubmitting(true);
      setErrorMessage("");

      await submitTreeConditionReport({
        farmId,
        treeId: selectedTreeId,
        conditionStatus,
        symptoms,
        notes,
      });

      Alert.alert("Berhasil", "Laporan kondisi pohon berhasil disimpan.");
      onSuccess(selectedTreeId);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal menyimpan laporan."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingTrees) {
    return <LoadingState message="Memuat data pohon..." />;
  }

  if (trees.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Belum ada data pohon</Text>
        <Text style={styles.mutedText}>
          Tambahkan data pohon dulu sebelum membuat laporan kondisi.
        </Text>
        <AppButton title="Kembali" variant="secondary" onPress={onCancel} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Laporan Kondisi Pohon</Text>
      <Text style={styles.subtitle}>
        {role === "owner"
          ? "Catat kondisi terbaru pohon dari sisi pemilik."
          : "Laporkan kondisi pohon yang ditemukan di lapangan."}
      </Text>

      {errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.label}>Pilih Pohon</Text>

        {isOpenedFromTreeDetail && selectedTree ? (
          <View style={styles.lockedTreeBox}>
            <Text style={styles.treeCode}>{formatTreeDisplayCode(selectedTree)}</Text>
            <Text style={styles.treeMeta}>
              {selectedTree.variety} • {formatTreePosition(selectedTree)}
            </Text>
            <Text style={styles.helperText}>
              Pohon otomatis dipilih dari halaman detail.
            </Text>
          </View>
        ) : (
          <View style={styles.treeList}>
            {trees.map((tree) => {
              const active = tree.id === selectedTreeId;

              return (
                <Pressable
                  key={tree.id}
                  style={[styles.optionCard, active && styles.optionCardActive]}
                  onPress={() => setSelectedTreeId(tree.id)}
                >
                  <Text style={[styles.treeCode, active && styles.activeText]}>
                    {formatTreeDisplayCode(tree)}
                  </Text>
                  <Text style={[styles.treeMeta, active && styles.activeText]}>
                    {tree.variety} • {formatTreePosition(tree)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Status Kondisi</Text>

        <View style={styles.statusList}>
          {TREE_CONDITION_FORM_OPTIONS.map((option) => {
            const active = option.value === conditionStatus;

            return (
              <Pressable
                key={option.value}
                style={[styles.optionCard, active && styles.optionCardActive]}
                onPress={() => setConditionStatus(option.value)}
              >
                <Text style={[styles.statusLabel, active && styles.activeText]}>
                  {option.label}
                </Text>
                <Text
                  style={[styles.statusDescription, active && styles.activeText]}
                >
                  {option.description}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Gejala</Text>
        <TextInput
          value={symptoms}
          onChangeText={setSymptoms}
          placeholder="Contoh: daun berlubang, batang menghitam, daun layu..."
          placeholderTextColor="#9CA3AF"
          style={styles.textArea}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Catatan Tambahan</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Tambahkan catatan lapangan jika ada."
          placeholderTextColor="#9CA3AF"
          style={styles.textArea}
          multiline
          textAlignVertical="top"
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Tanggal laporan otomatis memakai waktu saat laporan disimpan.
        </Text>
      </View>

      <View style={styles.actions}>
        <AppButton
          title={submitting ? "Menyimpan..." : "Simpan Laporan"}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  section: {
    marginTop: 22,
    gap: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111827",
  },
  treeList: {
    gap: 10,
  },
  statusList: {
    gap: 10,
  },
  optionCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  optionCardActive: {
    borderColor: "#166534",
    backgroundColor: "#DCFCE7",
  },
  lockedTreeBox: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },
  treeCode: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
  },
  treeMeta: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
  },
  helperText: {
    marginTop: 8,
    fontSize: 12,
    color: "#6B7280",
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: "900",
    color: "#111827",
  },
  statusDescription: {
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
    lineHeight: 18,
  },
  activeText: {
    color: "#14532D",
  },
  textArea: {
    minHeight: 110,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    fontSize: 14,
    color: "#111827",
  },
  infoBox: {
    marginTop: 18,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#EFF6FF",
  },
  infoText: {
    color: "#1E3A8A",
    fontSize: 13,
    lineHeight: 18,
  },
  errorBox: {
    marginTop: 16,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 13,
    lineHeight: 18,
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
    backgroundColor: "#F8FAFC",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  mutedText: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
});
