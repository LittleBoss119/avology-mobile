import { useCallback, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Archive,
  ArrowLeft,
  CalendarDays,
  CircleAlert,
  ClipboardList,
  Clock3,
  Leaf,
  MoreVertical,
  Pencil,
  Sprout,
  Trash2,
} from "lucide-react-native";

import { HarvestEstimateSection } from "@/src/components/harvest/HarvestEstimateSection";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getLatestGrowthPhaseRecord } from "@/src/features/growth/growthPhase.api";
import type { GrowthPhaseRecord } from "@/src/features/growth/growthPhase.types";
import {
  formatTreeHistoryType,
  getTreeHistoryEvents,
  type TreeHistoryEvent,
} from "@/src/features/trees/treeHistory.api";
import {
  calculatePlantAge,
  formatGrowthPhase,
  formatTreeCondition,
  formatTreeDisplayCode,
} from "@/src/features/trees/tree.utils";
import type { GrowthPhase, TreeConditionStatus } from "@/src/features/trees/trees.types";
import {
  useArchiveTree,
  useDeleteTreeSafely,
  useRestoreTree,
} from "@/src/features/trees/useTreeMutations";
import { useTreeDetail } from "@/src/features/trees/useTreeDetail";

const HERO_IMAGE = require("../../../src/assets/images/tree-detail-placeholder.png");

type OwnerTreeMenuProps = {
  isArchived: boolean;
  onArchive: () => void;
  onRestore: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function OwnerTreeDetailScreen() {
  const params = useLocalSearchParams<{ treeId: string }>();
  const treeId = params.treeId;

  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const { tree, loading, refreshing, error, refetch, refetchSilently } = useTreeDetail({
    farmId,
    treeId,
    includeArchived: true,
  });

  const { archiveTree, loading: archiveLoading } = useArchiveTree();
  const { restoreTree, loading: restoreLoading } = useRestoreTree();
  const { deleteTreeSafely, loading: deleteLoading } = useDeleteTreeSafely();

  const [menuOpen, setMenuOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (farmId && treeId) {
        refetchSilently();
      }
    }, [farmId, treeId, refetchSilently])
  );

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat detail pohon..." />;
  }

  if (error || !tree) {
    return (
      <ErrorState
        title="Detail pohon tidak ditemukan"
        message={error ?? "Pohon tidak ditemukan."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  const displayCode = formatTreeDisplayCode(tree);
  const isArchived = tree.is_archived;
  const isDeleted = Boolean(tree.deleted_at);
  const actionLoading = archiveLoading || restoreLoading || deleteLoading;

  function confirmArchive() {
    Alert.alert(
      "Arsipkan Pohon?",
      `Pohon ${displayCode} akan dipindahkan ke arsip dan tidak tampil di daftar aktif.`,
      [
        { text: "Batal", style: "cancel" },
        { text: "Arsipkan", style: "destructive", onPress: handleArchive },
      ]
    );
  }

  function confirmDelete() {
    Alert.alert(
      "Delete Pohon?",
      `Pohon ${displayCode} akan dihapus dari daftar. Jika sudah punya riwayat, sistem memakai soft delete agar catatan lama tetap aman.`,
      [
        { text: "Batal", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: handleDelete },
      ]
    );
  }

  function confirmRestore() {
    Alert.alert(
      "Pulihkan Pohon?",
      `Pohon ${displayCode} akan dikembalikan ke daftar aktif.`,
      [
        { text: "Batal", style: "cancel" },
        { text: "Pulihkan", onPress: handleRestore },
      ]
    );
  }

  async function handleArchive() {
    if (!farmId || !treeId) return;

    try {
      await archiveTree({ farmId, treeId });
      router.replace("/(owner)/trees");
    } catch (error) {
      Alert.alert(
        "Gagal mengarsipkan pohon",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  }

  async function handleDelete() {
    if (!treeId) return;

    try {
      const result = await deleteTreeSafely({ treeId });
      Alert.alert(
        result.action === "hard_deleted" ? "Pohon dihapus" : "Pohon dihapus aman",
        result.action === "hard_deleted"
          ? "Pohon dihapus permanen karena belum punya data terkait."
          : "Pohon sudah punya data terkait, jadi sistem memakai soft delete. Riwayat tetap tersimpan dan pohon masuk arsip."
      );
      router.replace("/(owner)/trees");
    } catch (error) {
      Alert.alert(
        "Gagal menghapus pohon",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  }

  async function handleRestore() {
    if (!farmId || !treeId) return;

    try {
      await restoreTree({ farmId, treeId });
      await refetch();
    } catch (error) {
      Alert.alert(
        "Gagal memulihkan pohon",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  }

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refetch} />}
      >
        <View style={styles.header}>
          <Pressable style={styles.headerIconButton} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#FFFFFF" strokeWidth={2.1} />
          </Pressable>

          <View style={styles.headerTextWrap}>
            <Text style={styles.headerLabel}>Pohon</Text>
            <Text style={styles.headerCode} numberOfLines={1}>
              {displayCode}
            </Text>
          </View>

          <Pressable
            style={styles.menuButton}
            onPress={() => setMenuOpen((current) => !current)}
            disabled={actionLoading}
          >
            <MoreVertical size={18} color="#FFFFFF" strokeWidth={2.2} />
          </Pressable>

          {menuOpen ? (
            <OwnerTreeMenu
              isArchived={isArchived}
              onArchive={() => {
                setMenuOpen(false);
                confirmArchive();
              }}
              onRestore={() => {
                setMenuOpen(false);
                confirmRestore();
              }}
              onEdit={() => {
                setMenuOpen(false);
                router.push({
                  pathname: "/(owner)/trees/[treeId]/edit",
                  params: { treeId: tree.id },
                });
              }}
              onDelete={() => {
                setMenuOpen(false);
                confirmDelete();
              }}
            />
          ) : null}
        </View>

        <View style={styles.heroWrap}>
          <Image source={HERO_IMAGE} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay} />
          <View style={[styles.conditionBadge, getConditionBadgeStyle(tree.current_condition, isArchived)]}>
            <Text style={styles.conditionBadgeText} numberOfLines={1}>
              {isDeleted ? "Dihapus Aman" : isArchived ? "Diarsipkan" : formatTreeCondition(tree.current_condition)}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.infoGrid}>
            <InfoCard
              icon={<Leaf size={19} color="#047857" strokeWidth={2} />}
              label="Varietas"
              value={tree.variety || "-"}
            />
            <InfoCard
              icon={<Clock3 size={19} color="#64748B" strokeWidth={2} />}
              label="Umur"
              value={calculatePlantAge(tree.planted_at)}
            />
          </View>

          {farmId ? (
            <>
              <GrowthPhaseSummarySection
                farmId={farmId}
                treeId={tree.id}
                currentPhase={tree.current_growth_phase}
              />
              <HarvestEstimateSection farmId={farmId} treeId={tree.id} mode="owner" />
            </>
          ) : null}

          {!isDeleted ? (
            <View style={styles.actionRow}>
              <Pressable
                style={[styles.actionButton, styles.reportButton]}
                onPress={() =>
                  router.push({
                    pathname: "/(owner)/trees/[treeId]/condition-report",
                    params: { treeId: tree.id },
                  })
                }
              >
                <CircleAlert size={18} color="#FDA4AF" strokeWidth={2.1} />
                <Text style={styles.actionButtonText}>Lapor kondisi</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.phaseButton]}
                onPress={() =>
                  router.push({
                    pathname: "/(owner)/trees/[treeId]/growth-phase",
                    params: { treeId: tree.id },
                  })
                }
              >
                <Sprout size={18} color="#DCFCE7" strokeWidth={2.1} />
                <Text style={styles.actionButtonText}>Catat fase</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.careButton]}
                onPress={() =>
                  router.push({
                    pathname: "/(owner)/schedules/new",
                    params: { treeId: tree.id },
                  })
                }
              >
                <ClipboardList size={18} color="#ECFCCB" strokeWidth={2.1} />
                <Text style={styles.actionButtonText}>Catat perawatan</Text>
              </Pressable>
            </View>
          ) : null}

          {isArchived ? (
            <View style={styles.archiveInfo}>
              <Text style={styles.archiveInfoTitle}>
                {isDeleted ? "Pohon sudah dihapus aman" : "Pohon sedang diarsipkan"}
              </Text>
              <Text style={styles.archiveInfoText}>
                {isDeleted
                  ? "Pohon ini tidak tampil di daftar aktif. Riwayatnya tetap disimpan untuk kebutuhan pencatatan."
                  : "Pohon ini tidak tampil di daftar aktif, tetapi posisinya masih dikunci agar tidak terjadi duplikasi."}
              </Text>
            </View>
          ) : null}

          {farmId ? <TreeMedicalHistorySection farmId={farmId} treeId={tree.id} /> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function OwnerTreeMenu({ isArchived, onArchive, onRestore, onEdit, onDelete }: OwnerTreeMenuProps) {
  return (
    <View style={styles.dropdown}>
      <MenuItem
        icon={<Archive size={16} color="#1F2937" strokeWidth={2} />}
        label={isArchived ? "Pulihkan Pohon" : "Arsipkan Pohon"}
        onPress={isArchived ? onRestore : onArchive}
      />
      <View style={styles.dropdownDivider} />
      <MenuItem
        icon={<Pencil size={16} color="#1F2937" strokeWidth={2} />}
        label="Edit"
        onPress={onEdit}
      />
      <View style={styles.dropdownDivider} />
      <MenuItem
        icon={<Trash2 size={16} color="#DC2626" strokeWidth={2} />}
        label="Delete"
        onPress={onDelete}
        danger
      />
    </View>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: ReactNode;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable style={styles.dropdownItem} onPress={onPress}>
      {icon}
      <Text style={[styles.dropdownText, danger && styles.dropdownDangerText]}>{label}</Text>
    </Pressable>
  );
}

function InfoCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoIconWrap}>{icon}</View>
      <View style={styles.infoTextWrap}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function GrowthPhaseSummarySection({
  farmId,
  treeId,
  currentPhase,
}: {
  farmId: string;
  treeId: string;
  currentPhase: GrowthPhase;
}) {
  const [latestPhase, setLatestPhase] = useState<GrowthPhaseRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadPhase = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const phaseResult = await getLatestGrowthPhaseRecord({ farmId, treeId });

      setLatestPhase(phaseResult);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Gagal memuat fase pertumbuhan.");
    } finally {
      setLoading(false);
    }
  }, [farmId, treeId]);

  useFocusEffect(
    useCallback(() => {
      loadPhase();
    }, [loadPhase])
  );

  return (
    <View style={styles.phaseSection}>
      <View style={styles.phaseHeaderRow}>
        <View style={styles.phaseTitleWrap}>
          <Text style={styles.phaseKicker}>Fase Pertumbuhan</Text>
          <Text style={styles.phaseTitle}>{formatGrowthPhase(currentPhase)}</Text>
        </View>
        <View style={styles.phaseIconWrap}>
          <Sprout size={20} color="#047857" strokeWidth={2.2} />
        </View>
      </View>

      {loading ? (
        <View style={styles.phaseStateRow}>
          <ActivityIndicator />
          <Text style={styles.phaseStateText}>Memuat fase terbaru...</Text>
        </View>
      ) : null}

      {!loading && errorMessage ? (
        <Text style={styles.phaseErrorText}>{errorMessage}</Text>
      ) : null}

      {!loading && !errorMessage ? (
        <>
          <View style={styles.phaseMetaGrid}>
            <View style={styles.phaseMetaCard}>
              <Text style={styles.phaseMetaLabel}>Tanggal fase</Text>
              <Text style={styles.phaseMetaValue}>
                {latestPhase ? formatEventDate(latestPhase.phase_date).date : "Belum ada record"}
              </Text>
            </View>

            <View style={styles.phaseMetaCard}>
              <Text style={styles.phaseMetaLabel}>Record terbaru</Text>
              <Text style={styles.phaseMetaValue}>
                {latestPhase ? formatGrowthPhase(latestPhase.phase) : "Belum ada"}
              </Text>
            </View>
          </View>

          <Text style={styles.phaseNote} numberOfLines={3}>
            {latestPhase?.notes ||
              "Belum ada catatan fase historis. Snapshot fase saat ini tetap mengikuti data pohon."}
          </Text>
        </>
      ) : null}
    </View>
  );
}

function TreeMedicalHistorySection({ farmId, treeId }: { farmId: string; treeId: string }) {
  const [events, setEvents] = useState<TreeHistoryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const result = await getTreeHistoryEvents({ farmId, treeId, limit: 8 });
      setEvents(result);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Gagal memuat riwayat pohon.");
    } finally {
      setLoading(false);
    }
  }, [farmId, treeId]);

  useFocusEffect(
    useCallback(() => {
      loadEvents();
    }, [loadEvents])
  );

  return (
    <View style={styles.historySection}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Timeline Pohon</Text>
        <Text style={styles.historyCount}>{events.length} Riwayat</Text>
      </View>

      {loading ? (
        <View style={styles.historyStateBox}>
          <ActivityIndicator />
          <Text style={styles.historyStateText}>Memuat riwayat...</Text>
        </View>
      ) : null}

      {!loading && errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {!loading && !errorMessage && events.length === 0 ? (
        <View style={styles.emptyHistoryBox}>
          <Text style={styles.emptyHistoryText}>Belum ada riwayat</Text>
        </View>
      ) : null}

      {!loading && !errorMessage && events.length > 0 ? (
        <View style={styles.timeline}>
          {events.map((event, index) => (
            <HistoryItem key={event.event_id} event={event} isLast={index === events.length - 1} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function HistoryItem({ event, isLast }: { event: TreeHistoryEvent; isLast: boolean }) {
  const isCondition = event.event_type === "condition_report" || event.event_type === "kondisi";
  const isCare = event.event_type === "care_activity" || event.event_type === "perawatan";
  const isPhase = event.event_type === "growth_phase" || event.event_type === "fase_pertumbuhan";
  const isHarvest = event.event_type === "harvest" || event.event_type === "panen" || event.event_type === "estimasi_panen";
  const Icon = isCondition ? CircleAlert : isCare ? ClipboardList : isPhase ? Sprout : isHarvest ? CalendarDays : Leaf;
  const dateParts = formatEventDate(event.event_at);

  return (
    <View style={styles.historyRow}>
      <View style={styles.timelineColumn}>
        <View
          style={[
            styles.timelineIconWrap,
            isCondition
              ? styles.conditionIconWrap
              : isCare
                ? styles.careIconWrap
                : isHarvest
                  ? styles.harvestIconSmallWrap
                  : styles.phaseIconSmallWrap,
          ]}
        >
          <Icon
            size={18}
            color={isCondition ? "#D97706" : isHarvest ? "#0369A1" : "#047857"}
            strokeWidth={2}
          />
        </View>
        {!isLast ? <View style={styles.timelineLine} /> : null}
      </View>

      <View style={styles.historyCard}>
        <View style={styles.historyCardTop}>
          <Text
            style={[
              styles.historyBadge,
              isCondition
                ? styles.conditionBadgeSmall
                : isCare
                  ? styles.careBadgeSmall
                  : isHarvest
                    ? styles.harvestBadgeSmall
                    : styles.phaseBadgeSmall,
            ]}
            numberOfLines={1}
          >
            {formatHistoryBadge(event)}
          </Text>
          <Text style={styles.historyDate}>{dateParts.date}</Text>
        </View>

        <Text style={styles.historyDescription} numberOfLines={3}>
          {event.description || "Tidak ada catatan."}
        </Text>

        <View style={styles.historyFooter}>
          <Text style={styles.historyActor} numberOfLines={1}>
            Oleh: {event.actor_name || "-"}
          </Text>
          <Text style={styles.historyTime}>{dateParts.time}</Text>
        </View>
      </View>
    </View>
  );
}

function formatHistoryBadge(event: TreeHistoryEvent) {
  if (event.event_type === "condition_report" || event.event_type === "kondisi") {
    return event.title.replace(/^Laporan kondisi:\s*/i, "").replace(/^Kondisi:\s*/i, "");
  }

  return event.title || formatTreeHistoryType(event.event_type);
}

function formatEventDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { date: "-", time: "-" };
  }

  return {
    date: new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date),
    time: new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
}

function getConditionBadgeStyle(condition: TreeConditionStatus, archived?: boolean) {
  if (archived) return styles.conditionBadgeNeutral;

  if (condition === "sehat") return styles.conditionBadgeHealthy;
  if (condition === "mati" || condition === "rusak") return styles.conditionBadgeDanger;

  return styles.conditionBadgeWarning;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7FAF8",
  },
  scrollContent: {
    paddingBottom: 116,
  },
  header: {
    height: 74,
    backgroundColor: "#003B2C",
    paddingHorizontal: 20,
    paddingTop: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    position: "relative",
    zIndex: 20,
    elevation: 20,
  },
  headerIconButton: {
    width: 32,
    height: 32,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  headerLabel: {
    color: "#6EE7B7",
    fontSize: 10,
    fontWeight: "500",
    letterSpacing: 1.5,
  },
  headerCode: {
    marginTop: 4,
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: 0.6,
    lineHeight: 23,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdown: {
    position: "absolute",
    top: 54,
    right: 20,
    width: 200,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    paddingVertical: 6,
    shadowColor: "#000000",
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 30,
    zIndex: 30,
  },
  dropdownItem: {
    minHeight: 46,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dropdownText: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "500",
  },
  dropdownDangerText: {
    color: "#DC2626",
  },
  dropdownDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 14,
  },
  heroWrap: {
    height: 206,
    overflow: "hidden",
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    backgroundColor: "#CBD5E1",
    position: "relative",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  conditionBadge: {
    position: "absolute",
    left: 20,
    bottom: 20,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  conditionBadgeHealthy: {
    backgroundColor: "#047857",
  },
  conditionBadgeWarning: {
    backgroundColor: "#D97706",
  },
  conditionBadgeDanger: {
    backgroundColor: "#DC2626",
  },
  conditionBadgeNeutral: {
    backgroundColor: "#475569",
  },
  conditionBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.4,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  infoGrid: {
    flexDirection: "row",
    gap: 12,
  },
  infoCard: {
    flex: 1,
    minHeight: 82,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "500",
  },
  infoValue: {
    marginTop: 4,
    color: "#006B4B",
    fontSize: 14.5,
    fontWeight: "600",
    lineHeight: 18,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    minWidth: 142,
    height: 52,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 8,
  },
  reportButton: {
    backgroundColor: "#1E1F1E",
  },
  phaseButton: {
    backgroundColor: "#047857",
  },
  careButton: {
    backgroundColor: "#006B4B",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  phaseSection: {
    marginTop: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    backgroundColor: "#FFFFFF",
    padding: 16,
    shadowColor: "#0F172A",
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  phaseHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  phaseTitleWrap: {
    flex: 1,
  },
  phaseKicker: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  phaseTitle: {
    marginTop: 4,
    color: "#064E3B",
    fontSize: 20,
    fontWeight: "700",
  },
  phaseIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DCFCE7",
  },
  phaseStateRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  phaseStateText: {
    color: "#64748B",
    fontSize: 13,
  },
  phaseErrorText: {
    marginTop: 12,
    color: "#B91C1C",
    fontSize: 13,
    lineHeight: 19,
  },
  phaseMetaGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  phaseMetaCard: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
  },
  phaseMetaLabel: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
  },
  phaseMetaValue: {
    marginTop: 5,
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 18,
  },
  phaseNote: {
    marginTop: 12,
    color: "#475569",
    fontSize: 13,
    lineHeight: 19,
  },
  archiveInfo: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  archiveInfoTitle: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "700",
  },
  archiveInfoText: {
    marginTop: 4,
    color: "#64748B",
    fontSize: 13,
    lineHeight: 19,
  },
  historySection: {
    marginTop: 28,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    flex: 1,
    color: "#0F172A",
    fontSize: 19,
    fontWeight: "600",
    letterSpacing: -0.35,
  },
  historyCount: {
    color: "#006B4B",
    fontSize: 13,
    fontWeight: "600",
  },
  historyStateBox: {
    minHeight: 92,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  historyStateText: {
    color: "#64748B",
    fontSize: 13,
  },
  errorBox: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#FEE2E2",
  },
  errorText: {
    color: "#991B1B",
    fontSize: 13,
    lineHeight: 18,
  },
  emptyHistoryBox: {
    minHeight: 112,
    borderRadius: 24,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyHistoryText: {
    color: "#334155",
    fontSize: 18,
    fontWeight: "600",
  },
  timeline: {
    gap: 0,
  },
  historyRow: {
    flexDirection: "row",
    gap: 12,
  },
  timelineColumn: {
    width: 36,
    alignItems: "center",
  },
  timelineIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  conditionIconWrap: {
    borderColor: "#FDE68A",
  },
  careIconWrap: {
    borderColor: "#BBF7D0",
  },
  phaseIconSmallWrap: {
    borderColor: "#BBF7D0",
  },
  harvestIconSmallWrap: {
    borderColor: "#BAE6FD",
  },
  timelineLine: {
    flex: 1,
    width: 1,
    backgroundColor: "#E2E8F0",
    marginTop: 8,
    marginBottom: 8,
  },
  historyCard: {
    flex: 1,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    padding: 14,
    shadowColor: "#0F172A",
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  historyCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  historyBadge: {
    flexShrink: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    overflow: "hidden",
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.35,
  },
  conditionBadgeSmall: {
    color: "#92400E",
    backgroundColor: "#FEF3C7",
  },
  careBadgeSmall: {
    color: "#047857",
    backgroundColor: "#D1FAE5",
  },
  phaseBadgeSmall: {
    color: "#166534",
    backgroundColor: "#DCFCE7",
  },
  harvestBadgeSmall: {
    color: "#0369A1",
    backgroundColor: "#E0F2FE",
  },
  historyDate: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "500",
  },
  historyDescription: {
    marginTop: 12,
    color: "#334155",
    fontSize: 13,
    lineHeight: 20,
  },
  historyFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  historyActor: {
    flex: 1,
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "500",
  },
  historyTime: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "600",
  },
});
