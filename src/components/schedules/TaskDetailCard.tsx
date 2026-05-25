import { StyleSheet, Text, View } from "react-native";
import type { CareTask } from "@/src/features/schedules/schedules.types";
import {
  formatCareActivityType,
  formatDate,
  formatTaskStatus,
  formatTaskTarget,
} from "@/src/features/schedules/schedule.utils";

type TaskDetailCardProps = {
  task: CareTask;
};

export function TaskDetailCard({ task }: TaskDetailCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.subtitle}>Instruksi dan status tugas perawatan</Text>
      </View>

      <View style={styles.section}>
        <InfoRow label="Status" value={formatTaskStatus(task.status)} />
        <InfoRow label="Jenis aktivitas" value={formatCareActivityType(task.activity_type)} />
        <InfoRow label="Target" value={formatTaskTarget(task)} />
        <InfoRow label="Tanggal" value={formatDate(task.task_date)} />
        <InfoRow label="Instruksi" value={task.instructions || "-"} />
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
    backgroundColor: "#DCFCE7",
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
});
