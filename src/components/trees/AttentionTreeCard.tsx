import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import type { AttentionTree } from "@/src/features/trees/treeCondition.api";
import { formatConditionLabel } from "@/src/features/trees/treeCondition.api";
import { formatTreeDisplayCode, formatTreePosition } from "@/src/features/trees/tree.utils";

function formatDate(value?: string | null) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

type AttentionTreeCardProps = {
  tree: AttentionTree;
  onPressDetail: (treeId: string) => void;
  onPressCreateSchedule?: (treeId: string) => void;
};

export function AttentionTreeCard({
  tree,
  onPressDetail,
  onPressCreateSchedule,
}: AttentionTreeCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.code}>{formatTreeDisplayCode(tree)}</Text>
          <Text style={styles.meta}>
            {tree.variety} • {formatTreePosition(tree)}
          </Text>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {formatConditionLabel(tree.current_condition)}
          </Text>
        </View>
      </View>

      <View style={styles.noteBox}>
        <Text style={styles.noteLabel}>Catatan terakhir</Text>
        <Text style={styles.noteText}>
          {tree.last_note || "Belum ada catatan kondisi terbaru."}
        </Text>
      </View>

      <Text style={styles.updatedText}>Update: {formatDate(tree.updated_at)}</Text>

      <View style={styles.actions}>
        <AppButton title="Lihat Detail" onPress={() => onPressDetail(tree.id)} />
        {onPressCreateSchedule ? (
          <AppButton
            title="Buat Jadwal"
            variant="secondary"
            onPress={() => onPressCreateSchedule(tree.id)}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  code: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#FEF3C7",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#92400E",
  },
  noteBox: {
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
  },
  noteLabel: {
    fontSize: 12,
    fontWeight: "900",
    color: "#6B7280",
    marginBottom: 4,
  },
  noteText: {
    fontSize: 14,
    color: "#111827",
    lineHeight: 20,
  },
  updatedText: {
    fontSize: 12,
    color: "#6B7280",
  },
  actions: {
    gap: 10,
  },
});
