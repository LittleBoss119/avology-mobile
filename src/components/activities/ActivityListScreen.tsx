import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  CalendarDays,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react-native";
import { ActivityCard } from "@/src/components/activities/ActivityCard";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppSelect } from "@/src/components/ui/AppSelect";
import { EmptyState } from "@/src/components/ui/EmptyState";
import type { CareActivity } from "@/src/features/activities/activities.types";
import type {
  ActivityRealizationStatus,
  CareActivityType,
} from "@/src/features/schedules/schedules.types";
import { CARE_ACTIVITY_TYPE_OPTIONS } from "@/src/features/schedules/schedules.types";
import {
  formatCareActivityType,
  formatDateTime,
} from "@/src/features/schedules/schedule.utils";
import { formatTreeDisplayCode } from "@/src/features/trees/tree.utils";

type FilterStatus = "all" | ActivityRealizationStatus;
type FilterCategory = "all" | CareActivityType;

type ActivityFilter = {
  status: FilterStatus;
  category: FilterCategory;
  startDate: string;
  endDate: string;
};

type ActivityListScreenProps = {
  activities: CareActivity[];
  farmName?: string | null;
  refreshing: boolean;
  emptyTitle: string;
  emptyDescription: string;
  onRefresh: () => void;
  onActivityPress: (activity: CareActivity) => void;
};

const EMPTY_FILTER: ActivityFilter = {
  status: "all",
  category: "all",
  startDate: "",
  endDate: "",
};

const statusOptions: Array<{ label: string; value: FilterStatus }> = [
  { label: "Semua status", value: "all" },
  { label: "Selesai", value: "selesai" },
  { label: "Tertunda", value: "tertunda" },
];

const categoryOptions: Array<{ label: string; value: FilterCategory }> = [
  { label: "Semua kategori", value: "all" },
  ...CARE_ACTIVITY_TYPE_OPTIONS.map((option) => ({
    label: option.label,
    value: option.value,
  })),
];

function toDateLabel(value: string) {
  if (!value) return "Pilih tanggal";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Pilih tanggal";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function dateToInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function inputValueToDate(value: string) {
  if (!value) return new Date();

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return new Date();

  return new Date(year, month - 1, day);
}

function getActivityDateValue(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return dateToInputValue(date);
}

function formatActivityStatus(value: ActivityRealizationStatus) {
  return value === "selesai" ? "Selesai" : "Tertunda";
}

function formatActivityTarget(activity: CareActivity) {
  if (activity.target_type === "farm") return "Semua";
  if (activity.target_type === "block") return activity.target_block_name || "Target belum diisi";
  if (activity.trees?.code) return formatTreeDisplayCode(activity.trees);

  return "Target pohon";
}

export function ActivityListScreen({
  activities,
  farmName,
  refreshing,
  emptyTitle,
  emptyDescription,
  onRefresh,
  onActivityPress,
}: ActivityListScreenProps) {
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<ActivityFilter>(EMPTY_FILTER);
  const [draftFilter, setDraftFilter] = useState<ActivityFilter>(EMPTY_FILTER);

  const farmLabel = farmName ? `Kebun ${farmName}` : "Inventaris kebun";
  const doneCount = activities.filter((activity) => activity.realization_status === "selesai").length;

  const activeFilterCount = [
    filter.status !== "all",
    filter.category !== "all",
    Boolean(filter.startDate),
    Boolean(filter.endDate),
  ].filter(Boolean).length;

  const filteredActivities = useMemo(() => {
    const loweredQuery = query.trim().toLowerCase();

    return activities.filter((activity) => {
      const title = activity.care_tasks?.title ?? formatCareActivityType(activity.activity_type);
      const target = formatActivityTarget(activity);
      const category = formatCareActivityType(activity.activity_type);
      const status = formatActivityStatus(activity.realization_status);
      const reportedDate = getActivityDateValue(activity.reported_at);
      const searchable = [
        title,
        category,
        target,
        status,
        activity.notes ?? "",
        formatDateTime(activity.reported_at),
      ]
        .join(" ")
        .toLowerCase();

      const queryMatch = !loweredQuery || searchable.includes(loweredQuery);
      const statusMatch = filter.status === "all" || activity.realization_status === filter.status;
      const categoryMatch = filter.category === "all" || activity.activity_type === filter.category;
      const startMatch = !filter.startDate || reportedDate >= filter.startDate;
      const endMatch = !filter.endDate || reportedDate <= filter.endDate;

      return queryMatch && statusMatch && categoryMatch && startMatch && endMatch;
    });
  }, [activities, query, filter]);

  function openFilter() {
    setDraftFilter(filter);
    setFilterOpen(true);
  }

  function handleResetDraft() {
    setDraftFilter(EMPTY_FILTER);
  }

  function handleApplyFilter() {
    setFilter(draftFilter);
    setFilterOpen(false);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTextBox}>
            <Text style={styles.farmName} numberOfLines={1}>{farmLabel}</Text>
            <Text style={styles.title}>Laporan Realisasi</Text>
            <Text style={styles.subtitle} numberOfLines={2}>
              {activities.length} laporan tercatat · {doneCount} selesai
            </Text>
          </View>
        </View>

        <View style={styles.searchCard}>
          <Search size={20} color="#9CA3AF" strokeWidth={2.4} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari judul, kategori, target..."
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            autoCapitalize="none"
          />
          {query ? (
            <Pressable onPress={() => setQuery("")} style={styles.clearButton}>
              <X size={14} color="#4B5563" strokeWidth={2.6} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.contentTop}>
        <Pressable
          onPress={openFilter}
          style={({ pressed }) => [styles.filterButton, pressed && styles.pressed]}
        >
          <View style={styles.filterLeft}>
            <SlidersHorizontal size={19} color="#064E3B" strokeWidth={2.6} />
            <Text style={styles.filterText}>Filter</Text>
          </View>
          <Text style={styles.filterCount}>{activeFilterCount || "Default"}</Text>
        </Pressable>
      </View>

      <FlatList
        data={filteredActivities}
        keyExtractor={(item) => item.id}
        contentContainerStyle={filteredActivities.length === 0 ? styles.emptyList : styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>{filteredActivities.length} laporan ditemukan</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <ActivityCard activity={item} onPress={() => onActivityPress(item)} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              title={activeFilterCount || query ? "Laporan tidak ditemukan" : emptyTitle}
              description={activeFilterCount || query ? "Tidak ada laporan yang cocok dengan pencarian atau filter saat ini." : emptyDescription}
            />
          </View>
        }
      />

      <ActivityFilterSheet
        open={filterOpen}
        draft={draftFilter}
        setDraft={setDraftFilter}
        onClose={() => setFilterOpen(false)}
        onReset={handleResetDraft}
        onApply={handleApplyFilter}
      />
    </View>
  );
}

function ActivityFilterSheet({
  open,
  draft,
  setDraft,
  onClose,
  onReset,
  onApply,
}: {
  open: boolean;
  draft: ActivityFilter;
  setDraft: Dispatch<SetStateAction<ActivityFilter>>;
  onClose: () => void;
  onReset: () => void;
  onApply: () => void;
}) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.filterSheet} onPress={(event) => event.stopPropagation()}>
          <View style={styles.sheetHeader}>
            <View style={styles.sheetTitleBox}>
              <Text style={styles.sheetTitle}>Atur Filter</Text>
              <Text style={styles.sheetSubtitle}>Pilih kriteria laporan realisasi yang ingin ditampilkan.</Text>
            </View>
            <Pressable onPress={onClose} style={styles.sheetCloseButton}>
              <X size={20} color="#374151" strokeWidth={2.5} />
            </Pressable>
          </View>

          <AppSelect
            label="Status"
            value={draft.status}
            options={statusOptions}
            onChange={(value) => setDraft((current) => ({ ...current, status: value }))}
          />
          <AppSelect
            label="Kategori"
            value={draft.category}
            options={categoryOptions}
            onChange={(value) => setDraft((current) => ({ ...current, category: value }))}
          />

          <View style={styles.dateSection}>
            <Text style={styles.dateSectionTitle}>Rentang tanggal laporan</Text>
            <View style={styles.dateGrid}>
              <FilterDateField
                label="Mulai"
                value={draft.startDate}
                onChange={(value) => setDraft((current) => ({ ...current, startDate: value }))}
              />
              <FilterDateField
                label="Selesai"
                value={draft.endDate}
                onChange={(value) => setDraft((current) => ({ ...current, endDate: value }))}
              />
            </View>
          </View>

          <View style={styles.sheetActions}>
            <AppButton title="Reset" variant="secondary" onPress={onReset} />
            <AppButton title="Terapkan" onPress={onApply} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function FilterDateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [showPicker, setShowPicker] = useState(false);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (event.type === "dismissed" || !selected) return;
    onChange(dateToInputValue(selected));
  }

  return (
    <View style={styles.dateFieldWrap}>
      <Text style={styles.dateLabel}>{label}</Text>
      <Pressable onPress={() => setShowPicker(true)} style={styles.dateInput}>
        <CalendarDays size={18} color="#6B7280" strokeWidth={2.4} />
        <Text style={[styles.dateValue, !value && styles.datePlaceholder]} numberOfLines={1}>
          {toDateLabel(value)}
        </Text>
      </Pressable>

      {showPicker ? (
        <DateTimePicker
          value={inputValueToDate(value)}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleChange}
        />
      ) : null}

      {Platform.OS === "ios" && showPicker ? (
        <Pressable onPress={() => setShowPicker(false)} style={styles.dateDoneButton}>
          <Text style={styles.dateDoneText}>Selesai</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    backgroundColor: "#064E3B",
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
  },
  headerTextBox: {
    flex: 1,
  },
  farmName: {
    fontSize: 12,
    fontWeight: "800",
    color: "#A7F3D0",
  },
  title: {
    marginTop: 3,
    fontSize: 31,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: -0.6,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(209, 250, 229, 0.84)",
  },
  searchCard: {
    marginTop: 22,
    minHeight: 54,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    paddingVertical: 10,
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  contentTop: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  filterButton: {
    minHeight: 48,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  filterLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111827",
  },
  filterCount: {
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 12,
    fontWeight: "900",
    color: "#064E3B",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  resultHeader: {
    paddingTop: 18,
    paddingBottom: 12,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: "#111827",
  },
  listItem: {
    paddingBottom: 12,
  },
  emptyList: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyWrap: {
    marginTop: 24,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.55)",
  },
  filterSheet: {
    maxHeight: "88%",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: "#FFFFFF",
    padding: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  sheetTitleBox: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: "#111827",
  },
  sheetSubtitle: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
    color: "#64748B",
  },
  sheetCloseButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  dateSection: {
    marginBottom: 14,
    gap: 8,
  },
  dateSectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1F2937",
  },
  dateGrid: {
    flexDirection: "row",
    gap: 10,
  },
  dateFieldWrap: {
    flex: 1,
    gap: 6,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1F2937",
  },
  dateInput: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: "800",
    color: "#111827",
  },
  datePlaceholder: {
    color: "#9CA3AF",
    fontWeight: "700",
  },
  dateDoneButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#14532D",
  },
  dateDoneText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 12,
  },
  sheetActions: {
    marginTop: 4,
    gap: 10,
  },
});
