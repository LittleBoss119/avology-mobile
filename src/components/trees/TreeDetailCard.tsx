import { StyleSheet, Text, View } from "react-native";
import { Trees } from "lucide-react-native";
import type { Tree } from "@/src/features/trees/trees.types";
import {
  calculatePlantAge,
  formatGrowthPhase,
  formatTreeCondition,
  formatTreeDisplayCode,
  formatTreePosition,
} from "@/src/features/trees/tree.utils";

type TreeDetailCardProps = {
  tree: Tree;
  mode: "owner" | "worker";
};

export function TreeDetailCard({ tree, mode }: TreeDetailCardProps) {
  const isArchived = tree.is_archived;
  const isDeleted = Boolean(tree.deleted_at);
  const isAttention = tree.current_condition !== "sehat";
  const displayCode = formatTreeDisplayCode(tree);

  return (
    <View style={styles.card}>
      <View
        style={[
          styles.visual,
          isAttention && styles.visualDanger,
          isArchived && styles.visualArchived,
        ]}
      >
        <Trees size={44} color={isAttention ? "#B91C1C" : "#14532D"} strokeWidth={2.4} />
        <Text style={styles.visualText}>{formatTreePosition(tree)}</Text>
      </View>

      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.code}>{displayCode}</Text>
          <Text style={styles.subtitle}>
            {mode === "owner" ? "Detail lengkap pohon" : "Detail pohon terbatas"}
          </Text>
        </View>

        {isArchived ? (
          <View style={styles.archiveBadge}>
            <Text style={styles.archiveBadgeText}>
              {isDeleted ? "Dihapus Aman" : "Diarsipkan"}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <InfoRow label="Varietas" value={tree.variety} />
        <InfoRow label="Baris" value={tree.row_label || "-"} />
        <InfoRow label="Kolom" value={tree.column_number ? String(tree.column_number) : "-"} />
        <InfoRow label="Posisi" value={formatTreePosition(tree)} />
        <InfoRow label="Tanggal tanam" value={tree.planted_at || "-"} />
        <InfoRow label="Umur tanaman" value={calculatePlantAge(tree.planted_at)} />
        <InfoRow
          label="Fase saat ini"
          value={formatGrowthPhase(tree.current_growth_phase)}
        />
        <InfoRow
          label="Status kondisi"
          value={formatTreeCondition(tree.current_condition)}
        />
        <InfoRow label="Catatan terakhir" value={tree.last_note || "-"} />
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  visual: {
    height: 160,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  visualDanger: {
    backgroundColor: "#FEE2E2",
  },
  visualArchived: {
    backgroundColor: "#E5E7EB",
  },
  visualText: {
    marginTop: 6,
    color: "#6B7280",
    fontWeight: "700",
  },
  headerRow: {
    padding: 18,
    paddingBottom: 0,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  code: {
    fontSize: 24,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: 4,
    color: "#6B7280",
  },
  archiveBadge: {
    borderRadius: 999,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  archiveBadgeText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#4B5563",
  },
  section: {
    padding: 18,
    gap: 12,
  },
  row: {
    gap: 4,
  },
  label: {
    fontSize: 12,
    color: "#6B7280",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "600",
  },
});
