import { Pressable, StyleSheet, Text, View } from "react-native";
import { CalendarDays, Target } from "lucide-react-native";
import type { CareActivity } from "@/src/features/activities/activities.types";
import { wasCareActivityEdited } from "@/src/features/activities/activities.types";
import {
  formatCareActivityType,
  formatDateTime,
} from "@/src/features/schedules/schedule.utils";
import { formatTreeDisplayCode } from "@/src/features/trees/tree.utils";

type ActivityCardProps = {
  activity: CareActivity;
  onPress?: () => void;
};

const statusStyles = {
  selesai: {
    badge: { backgroundColor: "#DCFCE7" },
    text: { color: "#166534" },
  },
  tertunda: {
    badge: { backgroundColor: "#FFEDD5" },
    text: { color: "#9A3412" },
  },
};

function formatActivityStatus(value: CareActivity["realization_status"]) {
  return value === "selesai" ? "Selesai" : "Tertunda";
}

function formatActivityTarget(activity: CareActivity) {
  if (activity.target_type === "farm") return "Semua";
  if (activity.target_type === "block") return activity.target_block_name || "Target belum diisi";
  if (activity.trees?.code) return formatTreeDisplayCode(activity.trees);

  return "Target pohon";
}

export function ActivityCard({ activity, onPress }: ActivityCardProps) {
  const statusMeta = statusStyles[activity.realization_status];
  const edited = wasCareActivityEdited(activity);
  const title = activity.care_tasks?.title ?? formatCareActivityType(activity.activity_type);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          <Text style={styles.category} numberOfLines={1}>{formatCareActivityType(activity.activity_type)}</Text>
        </View>

        <View style={styles.badgeStack}>
          <View style={[styles.badge, statusMeta.badge]}>
            <Text style={[styles.badgeText, statusMeta.text]}>{formatActivityStatus(activity.realization_status)}</Text>
          </View>

          {edited ? (
            <View style={styles.editedBadge}>
              <Text style={styles.editedBadgeText}>Diedit</Text>
            </View>
          ) : null}
        </View>
      </View>

      <Text style={styles.notes} numberOfLines={2}>{activity.notes || "Tidak ada catatan."}</Text>

      <View style={styles.infoRow}>
        <Info icon="target" label="Target" value={formatActivityTarget(activity)} />
        <View style={styles.divider} />
        <Info icon="date" label="Tanggal" value={formatDateTime(activity.reported_at)} />
      </View>
    </Pressable>
  );
}

function Info({ label, value, icon }: { label: string; value: string; icon: "target" | "date" }) {
  const Icon = icon === "target" ? Target : CalendarDays;

  return (
    <View style={styles.infoItem}>
      <Icon size={17} color="#6B7280" strokeWidth={2.4} />
      <View style={styles.infoTextBox}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  headerRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: -0.2,
  },
  category: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
  },
  badgeStack: {
    alignItems: "flex-end",
    gap: 6,
  },
  badge: {
    overflow: "hidden",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "900",
  },
  editedBadge: {
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editedBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#92400E",
  },
  notes: {
    marginTop: 12,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  infoRow: {
    marginTop: 16,
    minHeight: 42,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
  },
  infoItem: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoTextBox: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  infoValue: {
    marginTop: 2,
    fontSize: 14,
    color: "#111827",
    fontWeight: "900",
  },
  divider: {
    width: 1,
    height: 40,
    marginHorizontal: 12,
    backgroundColor: "#E5E7EB",
  },
});
