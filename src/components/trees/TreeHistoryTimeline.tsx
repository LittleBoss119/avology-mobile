import { StyleSheet, Text, View } from "react-native";
import { EmptyState } from "@/src/components/ui/EmptyState";
import type { TreeHistoryEvent } from "@/src/features/trees/treeHistory.api";
import { formatTreeHistoryType } from "@/src/features/trees/treeHistory.api";
import { formatDateTime } from "@/src/features/schedules/schedule.utils";

type Props = {
  events: TreeHistoryEvent[];
};

export function TreeHistoryTimeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <EmptyState
        title="Riwayat pohon belum tersedia"
        description="Data awal, kondisi, fase pertumbuhan, perawatan, dan panen akan tampil di sini berdasarkan urutan tanggal setelah tercatat."
      />
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Timeline Riwayat Pohon</Text>
        <Text style={styles.subtitle}>Semua catatan ditampilkan sebagai satu timeline berdasarkan tanggal terbaru ke terlama.</Text>
      </View>

      <View style={styles.timeline}>
        {events.map((event, index) => (
          <TimelineItem key={event.event_id} event={event} isLast={index === events.length - 1} />
        ))}
      </View>
    </View>
  );
}

function TimelineItem({ event, isLast }: { event: TreeHistoryEvent; isLast: boolean }) {
  return (
    <View style={styles.itemRow}>
      <View style={styles.timelineColumn}>
        <View style={styles.dot} />
        {!isLast ? <View style={styles.line} /> : null}
      </View>

      <View style={styles.itemContent}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{formatTreeHistoryType(event.event_type)}</Text>
        </View>
        <Text style={styles.itemTitle}>{event.title}</Text>
        <Text style={styles.dateText}>{formatDateTime(event.event_at)}</Text>
        <Text style={styles.actorText}>Pencatat: {event.actor_name || "Tidak diketahui"}</Text>
        {event.description ? <Text style={styles.description}>{event.description}</Text> : null}
      </View>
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
  timeline: {
    padding: 18,
    paddingBottom: 4,
  },
  itemRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineColumn: {
    alignItems: "center",
    width: 18,
  },
  dot: {
    width: 14,
    height: 14,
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
    paddingBottom: 20,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#166534",
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
  },
  dateText: {
    marginTop: 4,
    fontSize: 12,
    color: "#6B7280",
  },
  actorText: {
    marginTop: 4,
    fontSize: 12,
    color: "#475569",
    fontWeight: "700",
  },
  description: {
    marginTop: 8,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
});
