import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import type { ComponentType } from "react";
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  FileText,
  ShieldCheck,
  Trees,
  UserCheck,
  Users,
} from "lucide-react-native";
import type { OwnerDashboardData } from "@/src/features/dashboard/dashboard.types";
import type { HarvestEstimateRecord } from "@/src/features/harvest/harvestRecords.types";
import {
  formatHarvestDate,
  getHarvestEstimateStatusLabel,
  getHarvestEstimateTreeCode,
  getHarvestEstimateTreeVariety,
} from "@/src/features/harvest/harvestRecords.utils";

type IconComponent = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

type Props = {
  data: OwnerDashboardData;
};

type SummaryCardProps = {
  label: string;
  value: number | string;
  helper: string;
  Icon: IconComponent;
  tone?: "default" | "danger";
  wide?: boolean;
  actionLabel?: string;
  onPressAction?: () => void;
};

type ActionRowProps = {
  title: string;
  helper: string;
  buttonLabel: string;
  Icon: IconComponent;
  onPress: () => void;
};

type SectionHeaderProps = {
  title: string;
  helper: string;
  Icon: IconComponent;
};

export function OwnerDashboardSections({ data }: Props) {
  const { metrics } = data;
  const healthyPercentage = metrics.totalTrees > 0 ? Math.round((metrics.healthyTrees / metrics.totalTrees) * 100) : 0;
  const problemPercentage = metrics.totalTrees > 0 ? Math.round((metrics.problemTrees / metrics.totalTrees) * 100) : 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.section}>
        <SectionHeader
          Icon={ClipboardList}
          title="Manajemen Kebun"
          helper="Pohon, kondisi, jadwal, dan perawatan"
        />

        <View style={styles.grid}>
          <SummaryCard
            label="Total Pohon"
            value={metrics.totalTrees}
            helper="Pohon aktif"
            Icon={Trees}
          />
          <SummaryCard
            label="Pohon Sehat"
            value={metrics.healthyTrees}
            helper={`${healthyPercentage}% dari total`}
            Icon={ShieldCheck}
          />
          <SummaryCard
            label="Butuh Penanganan"
            value={metrics.problemTrees}
            helper={`${problemPercentage}% dari total`}
            Icon={AlertTriangle}
            tone={metrics.problemTrees > 0 ? "danger" : "default"}
            wide
            actionLabel="Cek Kondisi"
            onPressAction={() => router.push("/(owner)/attention-trees" as never)}
          />
        </View>

        <View style={styles.actionList}>
          <ActionRow
            Icon={CalendarDays}
            title="Jadwal Hari Ini"
            helper={`${metrics.todayTasks} jadwal • ${metrics.unfinishedTodayTasks} belum • ${metrics.completedTodayTasks} selesai`}
            buttonLabel="Buat"
            onPress={() => router.push("/(owner)/schedules/new" as never)}
          />
          <ActionRow
            Icon={ClipboardList}
            title="Catatan Perawatan"
            helper="Pantau riwayat tindakan pada pohon."
            buttonLabel="Lihat"
            onPress={() => router.push("/(owner)/activities" as never)}
          />
        </View>
      </View>


      <View style={styles.section}>
        <SectionHeader
          Icon={CalendarDays}
          title="Estimasi Panen"
          helper="3 estimasi aktif terdekat berdasarkan fase terbaru"
        />

        <HarvestEstimateList records={data.upcomingHarvestEstimates} />
      </View>

      <View style={styles.section}>
        <SectionHeader
          Icon={Users}
          title="Manajemen Pekerja"
          helper="Akses pekerja, request join, dan laporan"
        />

        <View style={styles.grid}>
          <SummaryCard
            label="Pekerja Aktif"
            value={metrics.activeWorkers}
            helper="Terhubung ke kebun"
            Icon={UserCheck}
          />
          <SummaryCard
            label="Request Masuk"
            value={metrics.pendingWorkerRequests}
            helper="Menunggu persetujuan"
            Icon={Users}
          />
        </View>

        <View style={styles.actionList}>
          <ActionRow
            Icon={Users}
            title="Permintaan Bergabung"
            helper={`${metrics.pendingWorkerRequests} pekerja menunggu persetujuan.`}
            buttonLabel="Tinjau"
            onPress={() => router.push("/(owner)/worker-requests" as never)}
          />
          <ActionRow
            Icon={FileText}
            title="Laporan Pekerja"
            helper="Cek realisasi kerja dari lapangan."
            buttonLabel="Buka"
            onPress={() => router.push("/(owner)/activities" as never)}
          />
        </View>
      </View>
    </View>
  );
}

function HarvestEstimateList({ records }: { records: HarvestEstimateRecord[] }) {
  if (records.length === 0) {
    return (
      <View style={styles.harvestEmptyCard}>
        <Text style={styles.harvestEmptyTitle}>Belum ada estimasi panen</Text>
        <Text style={styles.harvestEmptyText}>
          Estimasi aktif muncul setelah fase berbunga dicatat, trigger Supabase membuat data di harvest_records, dan fase terbaru masih Berbunga/Berbuah/Siap Panen.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.harvestList}>
      {records.slice(0, 3).map((record) => (
        <Pressable
          key={record.id}
          style={styles.harvestCard}
          onPress={() =>
            router.push({
              pathname: "/(owner)/trees/[treeId]",
              params: { treeId: record.tree_id },
            })
          }
        >
          <View style={styles.harvestCardTop}>
            <View style={styles.harvestTreeTextWrap}>
              <Text style={styles.harvestTreeCode}>{getHarvestEstimateTreeCode(record)}</Text>
              <Text style={styles.harvestTreeVariety}>{getHarvestEstimateTreeVariety(record)}</Text>
            </View>
            <View style={styles.harvestStatusBadge}>
              <Text style={styles.harvestStatusText}>{getHarvestEstimateStatusLabel(record)}</Text>
            </View>
          </View>

          <View style={styles.harvestDateRow}>
            <CalendarDays size={16} color="#047857" strokeWidth={2.2} />
            <Text style={styles.harvestDateText}>
              {formatHarvestDate(record.estimated_harvest_date)}
            </Text>
          </View>
        </Pressable>
      ))}

      <Pressable style={styles.harvestListButton} onPress={() => router.push("/(owner)/harvests" as never)}>
        <Text style={styles.harvestListButtonText}>Lihat daftar estimasi</Text>
      </Pressable>
    </View>
  );
}

function SectionHeader({ title, helper, Icon }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIconWrap}>
        <Icon size={23} color="#14532D" strokeWidth={2.4} />
      </View>
      <View style={styles.sectionHeaderText}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionSubtitle}>{helper}</Text>
      </View>
    </View>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  Icon,
  tone = "default",
  wide = false,
  actionLabel,
  onPressAction,
}: SummaryCardProps) {
  const isDanger = tone === "danger";

  return (
    <View style={[styles.summaryCard, wide && styles.summaryCardWide, isDanger && styles.summaryCardDanger]}>
      <View style={styles.summaryTopRow}>
        <View style={styles.summaryTextWrap}>
          <Text style={styles.summaryLabel}>{label}</Text>
          <Text style={[styles.summaryValue, isDanger && styles.summaryValueDanger]}>{value}</Text>
        </View>
        <View style={[styles.summaryIconWrap, isDanger && styles.summaryIconDanger]}>
          <Icon size={22} color={isDanger ? "#BE123C" : "#14532D"} strokeWidth={2.4} />
        </View>
      </View>

      <View style={styles.summaryBottomRow}>
        <Text style={styles.summaryHelper}>{helper}</Text>
        {actionLabel && onPressAction ? (
          <Pressable style={styles.dangerButton} onPress={onPressAction}>
            <Text style={styles.dangerButtonText}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function ActionRow({ title, helper, buttonLabel, Icon, onPress }: ActionRowProps) {
  return (
    <View style={styles.actionRow}>
      <View style={styles.actionIconWrap}>
        <Icon size={24} color="#14532D" strokeWidth={2.35} />
      </View>

      <View style={styles.actionTextWrap}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionHelper}>{helper}</Text>
      </View>

      <Pressable style={styles.actionButton} onPress={onPress}>
        <Text style={styles.actionButtonText}>{buttonLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 30,
  },
  section: {
    gap: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 2,
  },
  sectionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  sectionHeaderText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0C0A09",
  },
  sectionSubtitle: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "700",
    color: "#78716C",
    lineHeight: 17,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: "47%",
    minWidth: "47%",
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E7E5E4",
    padding: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  summaryCardWide: {
    flexBasis: "100%",
  },
  summaryCardDanger: {
    backgroundColor: "#FFF1F2",
    borderColor: "#FECDD3",
  },
  summaryTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  summaryTextWrap: {
    flex: 1,
  },
  summaryLabel: {
    color: "#78716C",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  summaryValue: {
    marginTop: 8,
    color: "#052E16",
    fontSize: 30,
    fontWeight: "900",
    lineHeight: 34,
  },
  summaryValueDanger: {
    color: "#BE123C",
  },
  summaryIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryIconDanger: {
    backgroundColor: "#FFE4E6",
  },
  summaryBottomRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  summaryHelper: {
    flex: 1,
    color: "#78716C",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  dangerButton: {
    borderRadius: 12,
    backgroundColor: "#E11D48",
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  dangerButtonText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  actionList: {
    gap: 12,
  },
  actionRow: {
    minHeight: 78,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "#E7E5E4",
    backgroundColor: "#FFFFFF",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000000",
    shadowOpacity: 0.035,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  actionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    color: "#0C0A09",
    fontSize: 14,
    fontWeight: "900",
  },
  actionHelper: {
    marginTop: 3,
    color: "#78716C",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
  actionButton: {
    borderRadius: 12,
    backgroundColor: "#064E3B",
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  harvestList: {
    gap: 12,
  },
  harvestCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "#D1FAE5",
    backgroundColor: "#FFFFFF",
    padding: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.035,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  harvestCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  harvestTreeTextWrap: {
    flex: 1,
  },
  harvestTreeCode: {
    color: "#0C0A09",
    fontSize: 16,
    fontWeight: "900",
  },
  harvestTreeVariety: {
    marginTop: 3,
    color: "#78716C",
    fontSize: 12,
    fontWeight: "800",
  },
  harvestStatusBadge: {
    borderRadius: 999,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  harvestStatusText: {
    color: "#047857",
    fontSize: 11,
    fontWeight: "900",
  },
  harvestDateRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  harvestDateText: {
    color: "#14532D",
    fontSize: 13,
    fontWeight: "900",
  },
  harvestEmptyCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "#E7E5E4",
    backgroundColor: "#FFFFFF",
    padding: 16,
  },
  harvestEmptyTitle: {
    color: "#0C0A09",
    fontSize: 15,
    fontWeight: "900",
  },
  harvestEmptyText: {
    marginTop: 5,
    color: "#78716C",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },
  harvestListButton: {
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: "#064E3B",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  harvestListButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
});
