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
} from "lucide-react-native";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ScheduleCard } from "@/src/components/schedules/ScheduleCard";
import type { WorkerDashboardData } from "@/src/features/dashboard/dashboard.types";

type IconComponent = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

type Props = {
  data: WorkerDashboardData;
};

type SummaryCardProps = {
  label: string;
  value: number | string;
  helper: string;
  Icon: IconComponent;
  tone?: "default" | "danger" | "success" | "warning";
  wide?: boolean;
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

export function WorkerDashboardSections({ data }: Props) {
  const { metrics, todayTasks, nextUnfinishedTask } = data;
  const completedPercentage = metrics.todayTasks > 0 ? Math.round((metrics.completedTasks / metrics.todayTasks) * 100) : 0;

  const goToRealization = () => {
    if (nextUnfinishedTask) {
      router.push({ pathname: "/(worker)/schedules/[taskId]/realization", params: { taskId: nextUnfinishedTask.id } } as never);
      return;
    }

    router.push("/(worker)/schedules" as never);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.section}>
        <SectionHeader
          Icon={ClipboardList}
          title="Pekerjaan Hari Ini"
          helper="Ringkasan tugas lapangan dan status realisasi"
        />

        <View style={styles.grid}>
          <SummaryCard
            label="Jadwal Hari Ini"
            value={metrics.todayTasks}
            helper="Tugas aktif"
            Icon={CalendarDays}
            tone="warning"
          />
          <SummaryCard
            label="Belum"
            value={metrics.unfinishedTasks}
            helper="Perlu dikerjakan"
            Icon={ClipboardList}
          />
          <SummaryCard
            label="Selesai"
            value={metrics.completedTasks}
            helper={`${completedPercentage}% selesai`}
            Icon={ShieldCheck}
            tone="success"
          />
          <SummaryCard
            label="Tertunda"
            value={metrics.delayedTasks}
            helper="Butuh tindak lanjut"
            Icon={AlertTriangle}
            tone={metrics.delayedTasks > 0 ? "danger" : "default"}
          />
        </View>

        <View style={styles.actionList}>
          <ActionRow
            Icon={FileText}
            title="Catat Realisasi"
            helper={nextUnfinishedTask ? `Lanjutkan tugas: ${nextUnfinishedTask.title}` : "Buka daftar jadwal untuk memilih tugas."}
            buttonLabel="Catat"
            onPress={goToRealization}
          />
          <ActionRow
            Icon={CalendarDays}
            title="Lihat Semua Jadwal"
            helper={`${metrics.unfinishedTasks} belum • ${metrics.completedTasks} selesai • ${metrics.delayedTasks} tertunda`}
            buttonLabel="Buka"
            onPress={() => router.push("/(worker)/schedules" as never)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          Icon={Trees}
          title="Aktivitas Lapangan"
          helper="Akses cepat untuk laporan kondisi dan data pohon"
        />

        <View style={styles.actionList}>
          <ActionRow
            Icon={AlertTriangle}
            title="Lapor Kondisi Pohon"
            helper="Catat kondisi pohon yang perlu perhatian dari lapangan."
            buttonLabel="Lapor"
            onPress={() => router.push("/(worker)/condition-report" as never)}
          />
          <ActionRow
            Icon={Trees}
            title="Data Pohon"
            helper="Lihat daftar pohon dan riwayat kondisi setiap pohon."
            buttonLabel="Lihat"
            onPress={() => router.push("/(worker)/trees" as never)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader
          Icon={CalendarDays}
          title="Jadwal Hari Ini"
          helper="Daftar tugas yang perlu dicek pekerja hari ini"
        />

        {todayTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <EmptyState
              title="Tidak ada jadwal hari ini"
              description="Belum ada tugas dari pemilik kebun untuk hari ini."
            />
          </View>
        ) : (
          <View style={styles.listGap}>
            {todayTasks.map((task) => (
              <ScheduleCard
                key={task.id}
                task={task}
                onPress={() => router.push({ pathname: "/(worker)/schedules/[taskId]", params: { taskId: task.id } } as never)}
              />
            ))}
          </View>
        )}
      </View>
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

function SummaryCard({ label, value, helper, Icon, tone = "default", wide = false }: SummaryCardProps) {
  const isDanger = tone === "danger";
  const isSuccess = tone === "success";
  const isWarning = tone === "warning";

  return (
    <View
      style={[
        styles.summaryCard,
        wide && styles.summaryCardWide,
        isDanger && styles.summaryCardDanger,
        isSuccess && styles.summaryCardSuccess,
        isWarning && styles.summaryCardWarning,
      ]}
    >
      <View style={styles.summaryTopRow}>
        <View style={styles.summaryTextWrap}>
          <Text style={styles.summaryLabel}>{label}</Text>
          <Text
            style={[
              styles.summaryValue,
              isDanger && styles.summaryValueDanger,
              isSuccess && styles.summaryValueSuccess,
              isWarning && styles.summaryValueWarning,
            ]}
          >
            {value}
          </Text>
        </View>
        <View
          style={[
            styles.summaryIconWrap,
            isDanger && styles.summaryIconDanger,
            isSuccess && styles.summaryIconSuccess,
            isWarning && styles.summaryIconWarning,
          ]}
        >
          <Icon
            size={22}
            color={isDanger ? "#BE123C" : isWarning ? "#92400E" : "#14532D"}
            strokeWidth={2.4}
          />
        </View>
      </View>

      <View style={styles.summaryBottomRow}>
        <Text style={styles.summaryHelper}>{helper}</Text>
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
        <Text style={styles.actionHelper} numberOfLines={2}>{helper}</Text>
      </View>

      <Pressable style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]} onPress={onPress}>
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
  summaryCardSuccess: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },
  summaryCardWarning: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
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
  summaryValueSuccess: {
    color: "#166534",
  },
  summaryValueWarning: {
    color: "#92400E",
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
  summaryIconSuccess: {
    backgroundColor: "#DCFCE7",
  },
  summaryIconWarning: {
    backgroundColor: "#FEF3C7",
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
    minWidth: 0,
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
  actionButtonPressed: {
    opacity: 0.88,
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "900",
  },
  emptyCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: "#E7E5E4",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    shadowColor: "#000000",
    shadowOpacity: 0.035,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  listGap: {
    gap: 12,
  },
});
