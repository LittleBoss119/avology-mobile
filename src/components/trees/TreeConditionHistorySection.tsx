import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import {
  formatConditionLabel,
  getTreeConditionHistory,
  TreeConditionRecord,
} from "@/src/features/trees/treeCondition.api";

type Props = {
  farmId: string;
  treeId: string;
  limit?: number;
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function TreeConditionHistorySection({
  farmId,
  treeId,
  limit = 10,
}: Props) {
  const [records, setRecords] = useState<TreeConditionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadHistory = useCallback(async () => {
    if (!farmId || !treeId) return;

    try {
      setErrorMessage("");
      setLoading(true);

      const result = await getTreeConditionHistory({ farmId, treeId, limit });
      setRecords(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal memuat histori laporan kondisi."
      );
    } finally {
      setLoading(false);
    }
  }, [farmId, treeId, limit]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Histori Laporan Kondisi</Text>
        <Text style={styles.subtitle}>
          Setiap pembaruan kondisi tersimpan sebagai record terpisah. Status di
          detail pohon hanya snapshot terbaru.
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator />
          <Text style={styles.mutedText}>Memuat histori kondisi...</Text>
        </View>
      ) : null}

      {!loading && errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {!loading && !errorMessage && records.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Belum ada laporan kondisi</Text>
          <Text style={styles.mutedText}>
            Setelah owner atau worker mengirim laporan, catatannya akan muncul
            di sini. Database akhirnya dipakai buat mengingat, bukan cuma
            menampung angka supaya kelihatan sibuk.
          </Text>
        </View>
      ) : null}

      {!loading && !errorMessage && records.length > 0 ? (
        <View style={styles.timeline}>
          {records.map((record, index) => (
            <ConditionHistoryItem
              key={record.id}
              record={record}
              isLast={index === records.length - 1}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ConditionHistoryItem({
  record,
  isLast,
}: {
  record: TreeConditionRecord;
  isLast: boolean;
}) {
  const description = record.symptoms || record.notes || "Tidak ada catatan.";

  return (
    <View style={styles.itemRow}>
      <View style={styles.timelineColumn}>
        <View style={styles.dot} />
        {!isLast ? <View style={styles.line} /> : null}
      </View>

      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <Text style={styles.conditionLabel}>
            {formatConditionLabel(record.condition_status)}
          </Text>
          <Text style={styles.dateText}>{formatDateTime(record.reported_at)}</Text>
        </View>

        <Text style={styles.description}>{description}</Text>

        {record.symptoms && record.notes ? (
          <Text style={styles.notes}>Catatan: {record.notes}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  header: {
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 19,
  },
  loadingBox: {
    padding: 18,
    alignItems: "center",
    gap: 8,
  },
  emptyBox: {
    padding: 18,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 6,
  },
  mutedText: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 19,
  },
  errorBox: {
    margin: 18,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
  },
  errorText: {
    fontSize: 13,
    color: "#991B1B",
    lineHeight: 18,
  },
  timeline: {
    padding: 18,
    paddingBottom: 6,
  },
  itemRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineColumn: {
    alignItems: "center",
    width: 16,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: "#166534",
    marginTop: 4,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: "#D1D5DB",
    marginTop: 4,
  },
  itemContent: {
    flex: 1,
    paddingBottom: 18,
  },
  itemHeader: {
    gap: 4,
  },
  conditionLabel: {
    fontSize: 15,
    fontWeight: "900",
    color: "#111827",
  },
  dateText: {
    fontSize: 12,
    color: "#6B7280",
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    color: "#111827",
    lineHeight: 20,
  },
  notes: {
    marginTop: 6,
    fontSize: 13,
    color: "#4B5563",
    lineHeight: 19,
  },
});
