import { supabase } from "@/src/lib/supabase";
import { getCareActivitiesByTree } from "@/src/features/activities/activities.api";
import { getGrowthPhaseRecordsByTree } from "@/src/features/growth/growthPhase.api";
import { getHarvestRecordsByTree } from "@/src/features/harvest/harvestRecords.api";
import { getTreeConditionHistory } from "./treeCondition.api";
import { getTreeById } from "./trees.api";
import {
  formatGrowthPhase,
  formatTreeCondition,
  formatTreeDisplayCode,
  formatTreePosition,
} from "./tree.utils";
import { formatCareActivityType } from "@/src/features/schedules/schedule.utils";

export type TreeHistoryEventType =
  | "tree_created"
  | "condition_report"
  | "care_activity"
  | "growth_phase"
  | "harvest"
  | "estimasi_panen"
  | string;

export type TreeHistoryEvent = {
  event_id: string;
  farm_id: string;
  tree_id: string;
  event_type: TreeHistoryEventType;
  event_at: string;
  title: string;
  description: string | null;
  actor_id: string | null;
  actor_name: string | null;
  source_table: string;
  source_id: string | null;
};

type RawTreeHistoryEvent = Omit<TreeHistoryEvent, "actor_name">;

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
};

function getErrorMessage(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message);
  }

  return "Gagal memuat riwayat pohon.";
}

function sortEvents(events: TreeHistoryEvent[]) {
  return [...events].sort(
    (a, b) => new Date(b.event_at).getTime() - new Date(a.event_at).getTime()
  );
}

function dedupeEvents(events: TreeHistoryEvent[]) {
  const map = new Map<string, TreeHistoryEvent>();

  for (const event of events) {
    if (!map.has(event.event_id)) {
      map.set(event.event_id, event);
    }
  }

  return Array.from(map.values());
}

function uniqueNonEmpty(values: Array<string | null | undefined>) {
  return Array.from(new Set(values.filter(Boolean))) as string[];
}

async function attachActorNames(events: RawTreeHistoryEvent[]): Promise<TreeHistoryEvent[]> {
  const actorIds = uniqueNonEmpty(events.map((event) => event.actor_id));

  if (actorIds.length === 0) {
    return events.map((event) => ({ ...event, actor_name: null }));
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .in("id", actorIds);

  if (error) {
    // Riwayat tetap berguna walau nama aktor gagal dibaca. Tidak perlu membuat user ikut menderita.
    return events.map((event) => ({ ...event, actor_name: null }));
  }

  const profileMap = new Map(
    ((data ?? []) as ProfileRow[]).map((profile) => [
      profile.id,
      profile.full_name || profile.email || null,
    ])
  );

  return events.map((event) => ({
    ...event,
    actor_name: event.actor_id ? profileMap.get(event.actor_id) ?? null : null,
  }));
}

async function getHistoryFromView(params: {
  farmId: string;
  treeId: string;
  limit: number;
}): Promise<TreeHistoryEvent[]> {
  const { farmId, treeId, limit } = params;

  const { data, error } = await supabase
    .from("tree_history_events")
    .select(
      "event_id, farm_id, tree_id, event_type, event_at, title, description, actor_id, source_table, source_id"
    )
    .eq("farm_id", farmId)
    .eq("tree_id", treeId)
    .order("event_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(getErrorMessage(error));
  }

  const rawEvents = (data ?? []) as RawTreeHistoryEvent[];
  const events = await attachActorNames(rawEvents);
  return sortEvents(events);
}

async function getHistoryFromFallback(params: {
  farmId: string;
  treeId: string;
  limit: number;
}): Promise<TreeHistoryEvent[]> {
  const { farmId, treeId, limit } = params;

  const [tree, conditionRecords, careActivities, growthPhaseRecords, harvestRecords] = await Promise.all([
    getTreeById({ farmId, treeId, includeArchived: true }),
    getTreeConditionHistory({ farmId, treeId, limit }),
    getCareActivitiesByTree({ farmId, treeId, limit }),
    getGrowthPhaseRecordsByTree({ farmId, treeId, limit }),
    getHarvestRecordsByTree({ farmId, treeId, limit }),
  ]);

  const events: RawTreeHistoryEvent[] = [
    {
      event_id: `tree:${tree.id}`,
      farm_id: tree.farm_id,
      tree_id: tree.id,
      event_type: "tree_created",
      event_at: tree.created_at,
      title: `Pohon ${formatTreeDisplayCode(tree)} dibuat`,
      description: [
        `Varietas ${tree.variety}`,
        formatTreePosition(tree),
        `kondisi awal ${formatTreeCondition(tree.current_condition)}`,
        tree.last_note ? `catatan: ${tree.last_note}` : null,
      ]
        .filter(Boolean)
        .join(" • "),
      actor_id: tree.created_by,
      source_table: "trees",
      source_id: tree.id,
    },
    ...conditionRecords.map((record): RawTreeHistoryEvent => ({
      event_id: `condition:${record.id}`,
      farm_id: record.farm_id,
      tree_id: record.tree_id,
      event_type: "condition_report",
      event_at: record.reported_at,
      title: `Laporan kondisi: ${formatTreeCondition(record.condition_status)}`,
      description: record.symptoms || record.notes || "Tidak ada catatan kondisi.",
      actor_id: record.reported_by,
      source_table: "tree_condition_records",
      source_id: record.id,
    })),
    ...careActivities.map((activity): RawTreeHistoryEvent => ({
      event_id: `activity:${activity.id}`,
      farm_id: activity.farm_id,
      tree_id: activity.tree_id ?? treeId,
      event_type: "care_activity",
      event_at: activity.reported_at,
      title: `${formatCareActivityType(activity.activity_type)} ${
        activity.realization_status === "selesai" ? "selesai" : "tertunda"
      }`,
      description: [
        activity.notes || "Tidak ada catatan realisasi.",
        activity.edited_at ? `diedit: ${activity.edited_at}` : null,
        activity.edit_reason ? `alasan edit: ${activity.edit_reason}` : null,
      ]
        .filter(Boolean)
        .join(" • "),
      actor_id: activity.reported_by,
      source_table: "care_activities",
      source_id: activity.id,
    })),
    ...growthPhaseRecords.map((record): RawTreeHistoryEvent => ({
      event_id: `phase:${record.id}`,
      farm_id: record.farm_id,
      tree_id: record.tree_id,
      event_type: "fase_pertumbuhan",
      event_at: `${record.phase_date}T00:00:00`,
      title: `Fase: ${formatGrowthPhase(record.phase)}`,
      description: record.notes || "Tidak ada catatan fase.",
      actor_id: record.recorded_by,
      source_table: "growth_phase_records",
      source_id: record.id,
    })),
    ...harvestRecords.map((record): RawTreeHistoryEvent => ({
      event_id: `harvest:${record.id}`,
      farm_id: record.farm_id,
      tree_id: record.tree_id,
      event_type: record.record_type === "estimasi" ? "estimasi_panen" : "panen",
      event_at: `${record.harvest_date ?? record.estimated_harvest_date ?? record.created_at}`,
      title: record.record_type === "estimasi" ? "Estimasi panen" : "Realisasi panen",
      description:
        record.notes ||
        record.quality_note ||
        (record.record_type === "estimasi"
          ? "Estimasi otomatis dari fase berbunga."
          : "Tidak ada catatan panen."),
      actor_id: record.recorded_by,
      source_table: "harvest_records",
      source_id: record.id,
    })),
  ];

  const eventsWithActors = await attachActorNames(events);
  return sortEvents(eventsWithActors).slice(0, limit);
}

export async function getTreeHistoryEvents(params: {
  farmId: string;
  treeId: string;
  limit?: number;
}): Promise<TreeHistoryEvent[]> {
  const { farmId, treeId, limit = 50 } = params;

  if (!farmId) {
    throw new Error("Farm aktif tidak ditemukan. Silakan login ulang.");
  }

  if (!treeId) {
    throw new Error("Pohon tidak ditemukan.");
  }

  try {
    const viewEvents = await getHistoryFromView({ farmId, treeId, limit });

    if (viewEvents.length > 0) {
      const fallbackEvents = await getHistoryFromFallback({ farmId, treeId, limit });
      return sortEvents(dedupeEvents([...viewEvents, ...fallbackEvents])).slice(0, limit);
    }
  } catch {
    // View bisa belum ada, belum diberi akses RLS, atau belum stabil di database lama.
    // Fallback client merge menjaga MVP tetap bisa diuji, karena rupanya demo suka datang sebelum database merasa siap.
  }

  return getHistoryFromFallback({ farmId, treeId, limit });
}

export function formatTreeHistoryType(value: TreeHistoryEventType) {
  const labels: Record<string, string> = {
    tree_created: "Data Awal",
    data_awal: "Data Awal",
    condition_report: "Kondisi",
    kondisi: "Kondisi",
    care_activity: "Perawatan",
    perawatan: "Perawatan",
    growth_phase: "Fase",
    fase_pertumbuhan: "Fase",
    harvest: "Panen",
    panen: "Panen",
    estimasi_panen: "Estimasi Panen",
  };

  return labels[value] ?? value;
}
