import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { CircleAlert, ClipboardList, Clock, Leaf, Sprout } from "lucide-react-native";
import { EmptyState } from "@/src/components/ui/EmptyState";
import {
  formatTreeHistoryType,
  getTreeHistoryEvents,
  type TreeHistoryEvent,
} from "@/src/features/trees/treeHistory.api";

type Props = {
  farmId: string;
  treeId: string;
  limit?: number;
};

function formatEventDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatEventTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";

  return `${new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)} WIB`;
}

export function TreeMedicalActivityTimeline({ farmId, treeId, limit = 8 }: Props) {
  const [events, setEvents] = useState<TreeHistoryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadEvents = useCallback(async () => {
    if (!farmId || !treeId) return;

    try {
      setLoading(true);
      setErrorMessage("");

      const result = await getTreeHistoryEvents({ farmId, treeId, limit });
      setEvents(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal memuat timeline pohon."
      );
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [farmId, treeId, limit]);

  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [loadEvents])
  );

  const countLabel = useMemo(() => `${events.length} Riwayat`, [events.length]);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Timeline Pohon</Text>
        <Text style={styles.countText}>{loading ? "Memuat" : countLabel}</Text>
      </View>

      {loading ? (
        <View style={styles.stateBox}>
          <ActivityIndicator color="#166534" />
          <Text style={styles.stateText}>Memuat timeline pohon...</Text>
        </View>
      ) : null}

      {!loading && errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {!loading && !errorMessage && events.length === 0 ? (
        <EmptyState
          title="Belum ada timeline"
          description="Data awal, kondisi, fase pertumbuhan, perawatan, dan panen akan muncul dalam satu urutan waktu setelah tercatat."
        />
      ) : null}

      {!loading && !errorMessage && events.length > 0 ? (
        <View style={styles.timeline}>
          {events.map((event, index) => (
            <TimelineItem
              key={event.event_id}
              event={event}
              isLast={index === events.length - 1}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function TimelineItem({ event, isLast }: { event: TreeHistoryEvent; isLast: boolean }) {
  const kind = getEventKind(event.event_type);
  const Icon = kind === "condition" ? CircleAlert : kind === "care" ? ClipboardList : kind === "phase" ? Sprout : Leaf;

  return (
    <View style={styles.itemRow}>
      <View style={styles.timelineColumn}>
        <View style={[styles.iconCircle, getIconCircleStyle(kind)]}>
          <Icon size={18} color={kind === "condition" ? "#D97706" : "#059669"} strokeWidth={2.4} />
        </View>
        {!isLast ? <View style={styles.line} /> : null}
      </View>

      <View style={styles.itemCard}>
        <View style={styles.itemTopRow}>
          <View style={[styles.badge, getBadgeStyle(kind)]}>
            <Text style={[styles.badgeText, getBadgeTextStyle(kind)]}>
              {formatTreeHistoryType(event.event_type).toUpperCase()}
            </Text>
          </View>

          <View style={styles.dateGroup}>
            <Clock size={13} color="#6B7280" strokeWidth={2.2} />
            <Text style={styles.dateText}>{formatEventDate(event.event_at)}</Text>
          </View>
        </View>

        <Text style={styles.itemTitle}>{event.title}</Text>
        {event.description ? <Text style={styles.description}>{event.description}</Text> : null}

        <View style={styles.footerRow}>
          <Text style={styles.actorText}>Oleh: {event.actor_name || "Tidak diketahui"}</Text>
          <Text style={styles.timeText}>{formatEventTime(event.event_at)}</Text>
        </View>
      </View>
    </View>
  );
}

type EventKind = "condition" | "care" | "phase" | "harvest" | "default";

function getEventKind(eventType: TreeHistoryEvent["event_type"]): EventKind {
  if (eventType === "condition_report" || eventType === "kondisi") return "condition";
  if (eventType === "care_activity" || eventType === "perawatan") return "care";
  if (eventType === "growth_phase" || eventType === "fase_pertumbuhan") return "phase";
  if (eventType === "harvest" || eventType === "panen" || eventType === "estimasi_panen") return "harvest";
  return "default";
}

function getIconCircleStyle(kind: EventKind) {
  if (kind === "condition") return styles.warningIconCircle;
  if (kind === "care") return styles.careIconCircle;
  if (kind === "phase") return styles.phaseIconCircle;
  if (kind === "harvest") return styles.harvestIconCircle;
  return styles.defaultIconCircle;
}

function getBadgeStyle(kind: EventKind) {
  if (kind === "condition") return styles.warningBadge;
  if (kind === "care") return styles.careBadge;
  if (kind === "phase") return styles.phaseBadge;
  if (kind === "harvest") return styles.harvestBadge;
  return styles.defaultBadge;
}

function getBadgeTextStyle(kind: EventKind) {
  if (kind === "condition") return styles.warningBadgeText;
  if (kind === "care") return styles.careBadgeText;
  if (kind === "phase") return styles.phaseBadgeText;
  if (kind === "harvest") return styles.harvestBadgeText;
  return styles.defaultBadgeText;
}

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 2,
    marginBottom: 14,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: -0.2,
  },
  countText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#166534",
  },
  stateBox: {
    minHeight: 120,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  stateText: {
    color: "#6B7280",
    fontWeight: "700",
  },
  errorBox: {
    borderRadius: 18,
    backgroundColor: "#FEE2E2",
    padding: 14,
  },
  errorText: {
    color: "#991B1B",
    fontWeight: "700",
    lineHeight: 19,
  },
  timeline: {
    gap: 14,
  },
  itemRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineColumn: {
    width: 40,
    alignItems: "center",
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  warningIconCircle: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
  },
  careIconCircle: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  phaseIconCircle: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },
  harvestIconCircle: {
    backgroundColor: "#F8FAFC",
    borderColor: "#CBD5E1",
  },
  defaultIconCircle: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E5E7EB",
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: "#E5E7EB",
    marginTop: 8,
    marginBottom: -6,
  },
  itemCard: {
    flex: 1,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 14,
    shadowColor: "#0F172A",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  itemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  badge: {
    maxWidth: "62%",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderWidth: 1,
  },
  warningBadge: {
    backgroundColor: "#FEF3C7",
    borderColor: "#FCD34D",
  },
  careBadge: {
    backgroundColor: "#D1FAE5",
    borderColor: "#6EE7B7",
  },
  phaseBadge: {
    backgroundColor: "#DCFCE7",
    borderColor: "#86EFAC",
  },
  harvestBadge: {
    backgroundColor: "#F1F5F9",
    borderColor: "#CBD5E1",
  },
  defaultBadge: {
    backgroundColor: "#F9FAFB",
    borderColor: "#E5E7EB",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  warningBadgeText: {
    color: "#92400E",
  },
  careBadgeText: {
    color: "#065F46",
  },
  phaseBadgeText: {
    color: "#166534",
  },
  harvestBadgeText: {
    color: "#334155",
  },
  defaultBadgeText: {
    color: "#475569",
  },
  dateGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "700",
  },
  itemTitle: {
    marginTop: 12,
    fontSize: 14,
    color: "#111827",
    fontWeight: "900",
    lineHeight: 20,
  },
  description: {
    marginTop: 5,
    fontSize: 13,
    color: "#374151",
    lineHeight: 20,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  actorText: {
    flex: 1,
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "700",
  },
  timeText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "900",
    fontStyle: "italic",
  },
});
