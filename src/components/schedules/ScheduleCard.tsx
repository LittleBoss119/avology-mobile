import { Pressable, StyleSheet, Text, View } from "react-native";
import { CalendarDays, Target } from "lucide-react-native";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import {
  formatCareActivityType,
  formatDate,
  formatTaskStatusShort,
  formatTaskTarget,
} from "@/src/features/schedules/schedule.utils";

type ScheduleCardProps = {
  task: CareTask;
  onPress: () => void;
};

const statusStyles = {
  belum_dikerjakan: {
    badge: { backgroundColor: "#FEF3C7" },
    text: { color: "#92400E" },
  },
  selesai: {
    badge: { backgroundColor: "#DCFCE7" },
    text: { color: "#166534" },
  },
  tertunda: {
    badge: { backgroundColor: "#FFEDD5" },
    text: { color: "#9A3412" },
  },
  dibatalkan: {
    badge: { backgroundColor: "#E5E7EB" },
    text: { color: "#374151" },
  },
};

export function ScheduleCard({ task, onPress }: ScheduleCardProps) {
  const statusMeta = statusStyles[task.status];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
          <Text style={styles.category} numberOfLines={1}>{formatCareActivityType(task.activity_type)}</Text>
        </View>

        <View style={[styles.badge, statusMeta.badge]}>
          <Text style={[styles.badgeText, statusMeta.text]}>{formatTaskStatusShort(task.status)}</Text>
        </View>
      </View>

      <View style={styles.infoRow}>
        <Info icon="target" label="Target" value={formatTaskTarget(task)} />
        <View style={styles.divider} />
        <Info icon="date" label="Tanggal" value={formatDate(task.task_date)} />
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
