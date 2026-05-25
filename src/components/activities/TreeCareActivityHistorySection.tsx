import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { getCareActivitiesByTree } from "@/src/features/activities/activities.api";
import type { CareActivity } from "@/src/features/activities/activities.types";
import {
  formatCareActivityType,
  formatDateTime,
} from "@/src/features/schedules/schedule.utils";

type Props = {
  farmId: string;
  treeId: string;
  limit?: number;
};

export function TreeCareActivityHistorySection({ farmId, treeId, limit = 10 }: Props) {
  const [activities, setActivities] = useState<CareActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadActivities = useCallback(async () => {
    if (!farmId || !treeId) return;

    try {
      setLoading(true);
      setErrorMessage("");
      const result = await getCareActivitiesByTree({ farmId, treeId, limit });
      setActivities(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat histori perawatan."
      );
    } finally {
      setLoading(false);
    }
  }, [farmId, treeId, limit]);

  useFocusEffect(
    useCallback(() => {
      loadActivities();
    }, [loadActivities])
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Histori Realisasi Perawatan</Text>
        <Text style={styles.subtitle}>
          Realisasi dari task yang targetnya pohon ini akan tampil di sini. Akhirnya histori pohon tidak cuma laporan sakit-sakitan.
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator />
          <Text style={styles.mutedText}>Memuat histori perawatan...</Text>
        </View>
      ) : null}

      {!loading && errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {!loading && !errorMessage && activities.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Belum ada realisasi perawatan</Text>
          <Text style={styles.mutedText}>
            Buat jadwal dengan target pohon ini, lalu worker mencatat realisasinya.
          </Text>
        </View>
      ) : null}

      {!loading && !errorMessage && activities.length > 0 ? (
        <View style={styles.timeline}>
          {activities.map((activity, index) => (
            <ActivityHistoryItem
              key={activity.id}
              activity={activity}
              isLast={index === activities.length - 1}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function ActivityHistoryItem({ activity, isLast }: { activity: CareActivity; isLast: boolean }) {
  return (
    <View style={styles.itemRow}>
      <View style={styles.timelineColumn}>
        <View style={styles.dot} />
        {!isLast ? <View style={styles.line} /> : null}
      </View>

      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <Text style={styles.activityLabel}>{formatCareActivityType(activity.activity_type)}</Text>
          <Text style={styles.dateText}>{formatDateTime(activity.reported_at)}</Text>
        </View>
        <Text style={styles.description}>
          Status: {activity.realization_status === "selesai" ? "Selesai" : "Tertunda"}
        </Text>
        <Text style={styles.notes}>{activity.notes || "Tidak ada catatan."}</Text>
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
  activityLabel: {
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
