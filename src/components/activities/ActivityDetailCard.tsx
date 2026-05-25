import { StyleSheet, Text, View } from "react-native";
import type { CareActivity } from "@/src/features/activities/activities.types";
import { wasCareActivityEdited } from "@/src/features/activities/activities.types";
import {
  formatCareActivityType,
  formatCareTargetType,
  formatDateTime,
} from "@/src/features/schedules/schedule.utils";
import { formatTreeDisplayCode, formatTreePosition } from "@/src/features/trees/tree.utils";

type ActivityDetailCardProps = {
  activity: CareActivity;
};

export function ActivityDetailCard({ activity }: ActivityDetailCardProps) {
  const edited = wasCareActivityEdited(activity);
  const target = activity.trees?.code
    ? `${formatTreeDisplayCode(activity.trees)} • ${formatTreePosition(activity.trees)}`
    : activity.target_type === "block"
      ? `Blok ${activity.target_block_name ?? "-"}`
      : "Seluruh kebun";

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.title}>{activity.care_tasks?.title ?? "Realisasi Perawatan"}</Text>
            <Text style={styles.subtitle}>Detail laporan aktivitas lapangan</Text>
          </View>
          {edited ? (
            <View style={styles.editedBadge}>
              <Text style={styles.editedBadgeText}>Diedit</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.section}>
        <InfoRow label="Status realisasi" value={activity.realization_status === "selesai" ? "Selesai" : "Tertunda"} />
        <InfoRow label="Jenis aktivitas" value={formatCareActivityType(activity.activity_type)} />
        <InfoRow label="Tipe target" value={formatCareTargetType(activity.target_type)} />
        <InfoRow label="Target" value={target} />
        <InfoRow label="Tanggal laporan" value={formatDateTime(activity.reported_at)} />
        <InfoRow label="Catatan" value={activity.notes || "-"} />

        {edited ? (
          <View style={styles.editBox}>
            <Text style={styles.editTitle}>Jejak Perubahan</Text>
            <InfoRow label="Terakhir diedit" value={activity.edited_at ? formatDateTime(activity.edited_at) : "-"} />
            <InfoRow label="Jumlah edit" value={`${activity.edit_count} kali`} />
            <InfoRow label="Alasan perubahan" value={activity.edit_reason || "-"} />
          </View>
        ) : null}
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
  header: {
    padding: 18,
    backgroundColor: "#ECFDF5",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: 4,
    color: "#166534",
    fontWeight: "700",
  },
  editedBadge: {
    borderRadius: 999,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  editedBadgeText: {
    color: "#92400E",
    fontSize: 11,
    fontWeight: "900",
  },
  section: {
    padding: 18,
    gap: 14,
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
    fontWeight: "700",
    lineHeight: 21,
  },
  editBox: {
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 14,
    gap: 12,
  },
  editTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#92400E",
  },
});
