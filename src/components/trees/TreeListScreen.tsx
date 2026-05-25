import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Grid2X2,
  ListFilter,
  Plus,
  Search,
  SlidersHorizontal,
  Sprout,
  X,
} from "lucide-react-native";
import { AppButton } from "@/src/components/ui/AppButton";
import { AppSelect } from "@/src/components/ui/AppSelect";
import type { Tree, TreeConditionStatus } from "@/src/features/trees/trees.types";
import { TREE_STATUS_FILTER_OPTIONS } from "@/src/features/trees/tree.constants";
import {
  calculatePlantAge,
  formatTreeCondition,
  formatTreeDisplayCode,
} from "@/src/features/trees/tree.utils";

type TreeListModeValue = "active" | "archived";
type FilterValue = "all" | string;
type ViewMode = "grid" | "list";

type TreeListScreenProps = {
  trees: Tree[];
  mode: TreeListModeValue;
  farmName?: string | null;
  role: "owner" | "worker";
  refreshing: boolean;
  allowArchiveTab?: boolean;
  onRefresh: () => void;
  onModeChange?: (mode: TreeListModeValue) => void;
  onAddPress?: () => void;
  onTreePress: (tree: Tree) => void;
};

export function TreeListScreen({
  trees,
  mode,
  farmName,
  role,
  refreshing,
  allowArchiveTab = false,
  onRefresh,
  onModeChange,
  onAddPress,
  onTreePress,
}: TreeListScreenProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TreeConditionStatus | "all">("all");
  const [varietyFilter, setVarietyFilter] = useState<FilterValue>("all");
  const [rowFilter, setRowFilter] = useState<FilterValue>("all");
  const [columnFilter, setColumnFilter] = useState<FilterValue>("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const activeFilterCount = [
    statusFilter,
    varietyFilter,
    rowFilter,
    columnFilter,
  ].filter((item) => item !== "all").length;

  const varietyOptions = useMemo(() => {
    const varieties = Array.from(
      new Set(trees.map((tree) => tree.variety).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    return [
      { label: "Semua varietas", value: "all" },
      ...varieties.map((value) => ({ label: value, value })),
    ];
  }, [trees]);

  const rowOptions = useMemo(() => {
    const rows = Array.from(
      new Set(trees.map((tree) => tree.row_label).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    return [
      { label: "Semua baris", value: "all" },
      ...rows.map((value) => ({ label: `Baris ${value}`, value })),
    ];
  }, [trees]);

  const columnOptions = useMemo(() => {
    const columns = Array.from(
      new Set(trees.map((tree) => String(tree.column_number)).filter(Boolean))
    ).sort((a, b) => Number(a) - Number(b));

    return [
      { label: "Semua kolom", value: "all" },
      ...columns.map((value) => ({
        label: `Kolom ${value.padStart(2, "0")}`,
        value,
      })),
    ];
  }, [trees]);

  const filteredTrees = useMemo(() => {
    const loweredQuery = query.trim().toLowerCase();

    return trees.filter((tree) => {
      const searchable = [
        formatTreeDisplayCode(tree),
        tree.variety,
        tree.row_label,
        String(tree.column_number),
        formatTreeCondition(tree.current_condition),
      ]
        .join(" ")
        .toLowerCase();

      const queryMatch = !loweredQuery || searchable.includes(loweredQuery);
      const statusMatch = statusFilter === "all" || tree.current_condition === statusFilter;
      const varietyMatch = varietyFilter === "all" || tree.variety === varietyFilter;
      const rowMatch = rowFilter === "all" || tree.row_label === rowFilter;
      const columnMatch = columnFilter === "all" || String(tree.column_number) === columnFilter;

      return queryMatch && statusMatch && varietyMatch && rowMatch && columnMatch;
    });
  }, [trees, query, statusFilter, varietyFilter, rowFilter, columnFilter]);

  const attentionCount = trees.filter(
    (tree) => tree.current_condition !== "sehat" && !tree.is_archived && !tree.deleted_at
  ).length;
  const farmLabel = farmName ? `Kebun ${farmName}` : "Inventaris kebun";
  const isArchiveMode = mode === "archived";

  function resetFilters() {
    setStatusFilter("all");
    setVarietyFilter("all");
    setRowFilter("all");
    setColumnFilter("all");
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTextBox}>
            <Text style={styles.farmName} numberOfLines={1}>{farmLabel}</Text>
            <Text style={styles.title}>Data Pohon</Text>
            <Text style={styles.subtitle} numberOfLines={2}>
              {isArchiveMode
                ? `${trees.length} pohon berada di arsip`
                : `${trees.length} pohon aktif · ${attentionCount} butuh dicek`}
            </Text>
          </View>

          {role === "owner" && !isArchiveMode && onAddPress ? (
            <Pressable
              onPress={onAddPress}
              accessibilityLabel="Tambah pohon"
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
            >
              <Plus size={25} color="#064E3B" strokeWidth={3} />
            </Pressable>
          ) : null}
        </View>

        <View style={styles.searchCard}>
          <Search size={20} color="#9CA3AF" strokeWidth={2.4} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari kode, baris, kolom..."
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
        {allowArchiveTab ? (
          <View style={styles.tabs}>
            <ModeTab
              label="Aktif"
              active={mode === "active"}
              onPress={() => onModeChange?.("active")}
            />
            <ModeTab
              label="Arsip"
              active={mode === "archived"}
              onPress={() => onModeChange?.("archived")}
            />
          </View>
        ) : null}

        <View style={styles.toolbar}>
          <Pressable
            onPress={() => setFilterOpen(true)}
            style={({ pressed }) => [styles.filterButton, pressed && styles.pressed]}
          >
            <View style={styles.filterLeft}>
              <SlidersHorizontal size={19} color="#064E3B" strokeWidth={2.6} />
              <Text style={styles.filterText}>Filter</Text>
            </View>
            <Text style={styles.filterCount}>{activeFilterCount || "Default"}</Text>
          </Pressable>

          <View style={styles.viewSwitch}>
            <Pressable
              onPress={() => setViewMode("grid")}
              style={[styles.viewButton, viewMode === "grid" && styles.viewButtonActive]}
            >
              <Grid2X2
                size={18}
                color={viewMode === "grid" ? "#FFFFFF" : "#9CA3AF"}
                strokeWidth={2.5}
              />
            </Pressable>
            <Pressable
              onPress={() => setViewMode("list")}
              style={[styles.viewButton, viewMode === "list" && styles.viewButtonActive]}
            >
              <ListFilter
                size={18}
                color={viewMode === "list" ? "#FFFFFF" : "#9CA3AF"}
                strokeWidth={2.5}
              />
            </Pressable>
          </View>
        </View>

        {activeFilterCount > 0 ? (
          <View style={styles.activeFilterRow}>
            <Text style={styles.activeFilterText}>{activeFilterCount} filter aktif</Text>
            <Pressable onPress={resetFilters}>
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <FlatList
        key={`${mode}-${viewMode}`}
        data={filteredTrees}
        numColumns={viewMode === "grid" ? 2 : 1}
        keyExtractor={(item) => item.id}
        contentContainerStyle={filteredTrees.length === 0 ? styles.emptyList : styles.listContent}
        columnWrapperStyle={viewMode === "grid" ? styles.gridRow : undefined}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>{filteredTrees.length} pohon ditemukan</Text>
            <Text style={styles.resultBadge}>{isArchiveMode ? "Arsip" : "Aktif"}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={viewMode === "grid" ? styles.gridItem : styles.listItem}>
            {viewMode === "grid" ? (
              <TreeGridCard tree={item} onPress={() => onTreePress(item)} />
            ) : (
              <TreeListRow tree={item} onPress={() => onTreePress(item)} />
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBox}>
              <Sprout size={30} color="#6B7280" strokeWidth={2.3} />
            </View>
            <Text style={styles.emptyTitle}>
              {isArchiveMode ? "Belum ada pohon arsip" : "Belum ada data pohon"}
            </Text>
            <Text style={styles.emptyDescription}>
              {activeFilterCount || query
                ? "Tidak ada pohon yang cocok dengan pencarian atau filter saat ini."
                : isArchiveMode
                  ? "Pohon yang diarsipkan akan muncul di sini."
                  : "Tambahkan pohon pertama agar kebun mulai punya data yang bisa dimonitor."}
            </Text>
            {!isArchiveMode && role === "owner" && onAddPress && !activeFilterCount && !query ? (
              <View style={styles.emptyAction}>
                <AppButton title="Buat Data Pohon" onPress={onAddPress} />
              </View>
            ) : null}
          </View>
        }
      />

      <Modal
        visible={filterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setFilterOpen(false)}>
          <Pressable style={styles.filterSheet} onPress={(event) => event.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetTitleBox}>
                <Text style={styles.sheetTitle}>Atur Filter</Text>
                <Text style={styles.sheetSubtitle}>Pilih kriteria data pohon yang ingin ditampilkan.</Text>
              </View>
              <Pressable onPress={() => setFilterOpen(false)} style={styles.sheetCloseButton}>
                <X size={20} color="#374151" strokeWidth={2.5} />
              </Pressable>
            </View>

            <AppSelect
              label="Status"
              value={statusFilter}
              options={TREE_STATUS_FILTER_OPTIONS}
              onChange={setStatusFilter}
            />
            <AppSelect
              label="Varietas"
              value={varietyFilter}
              options={varietyOptions}
              onChange={setVarietyFilter}
            />
            <AppSelect
              label="Baris"
              value={rowFilter}
              options={rowOptions}
              onChange={setRowFilter}
            />
            <AppSelect
              label="Kolom"
              value={columnFilter}
              options={columnOptions}
              onChange={setColumnFilter}
            />

            <View style={styles.sheetActions}>
              <AppButton title="Reset" variant="secondary" onPress={resetFilters} />
              <AppButton title="Terapkan" onPress={() => setFilterOpen(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function ModeTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function TreeGridCard({ tree, onPress }: { tree: Tree; onPress: () => void }) {
  const meta = getConditionMeta(tree.current_condition, tree.is_archived);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.treeCard, pressed && styles.pressed]}>
      <View style={[styles.treeVisual, { backgroundColor: meta.visualColor }]} />

      <View style={styles.treeCardContent}>
        <View style={styles.treeCardTopRow}>
          <View style={styles.treeTextBox}>
            <Text style={styles.treeCode} numberOfLines={1}>{formatTreeDisplayCode(tree)}</Text>
            <Text style={styles.treeVariety} numberOfLines={1}>{tree.variety}</Text>
          </View>
          <View style={[styles.conditionBadge, { backgroundColor: meta.badgeColor }]}> 
            <Text style={[styles.conditionText, { color: meta.textColor }]} numberOfLines={1}>
              {meta.shortLabel}
            </Text>
          </View>
        </View>
        <Text style={styles.treeAge} numberOfLines={1}>{calculatePlantAge(tree.planted_at)}</Text>
      </View>
    </Pressable>
  );
}

function TreeListRow({ tree, onPress }: { tree: Tree; onPress: () => void }) {
  const meta = getConditionMeta(tree.current_condition, tree.is_archived);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.treeRow, pressed && styles.pressed]}>
      <View style={[styles.rowVisual, { backgroundColor: meta.visualColor }]} />
      <View style={styles.rowTextBox}>
        <View style={styles.rowTitleWrap}>
          <Text style={styles.rowCode} numberOfLines={1}>{formatTreeDisplayCode(tree)}</Text>
          <View style={[styles.conditionBadge, { backgroundColor: meta.badgeColor }]}> 
            <Text style={[styles.conditionText, { color: meta.textColor }]} numberOfLines={1}>
              {meta.shortLabel}
            </Text>
          </View>
        </View>
        <Text style={styles.treeVariety} numberOfLines={1}>{tree.variety}</Text>
        <Text style={styles.treeAge} numberOfLines={1}>{calculatePlantAge(tree.planted_at)}</Text>
      </View>
    </Pressable>
  );
}

function getConditionMeta(condition: TreeConditionStatus, archived?: boolean) {
  if (archived) {
    return {
      shortLabel: "Arsip",
      visualColor: "#E5E7EB",
      badgeColor: "#E5E7EB",
      textColor: "#374151",
    };
  }

  const map: Record<TreeConditionStatus, {
    shortLabel: string;
    visualColor: string;
    badgeColor: string;
    textColor: string;
  }> = {
    sehat: {
      shortLabel: "Sehat",
      visualColor: "#ECFDF5",
      badgeColor: "#DCFCE7",
      textColor: "#166534",
    },
    perlu_perhatian: {
      shortLabel: "Perhatian",
      visualColor: "#FFFBEB",
      badgeColor: "#FEF3C7",
      textColor: "#92400E",
    },
    terserang_hama: {
      shortLabel: "Hama",
      visualColor: "#FFF7ED",
      badgeColor: "#FFEDD5",
      textColor: "#9A3412",
    },
    terindikasi_penyakit: {
      shortLabel: "Penyakit",
      visualColor: "#FFF1F2",
      badgeColor: "#FFE4E6",
      textColor: "#BE123C",
    },
    rusak: {
      shortLabel: "Rusak",
      visualColor: "#F5F5F4",
      badgeColor: "#E7E5E4",
      textColor: "#57534E",
    },
    mati: {
      shortLabel: "Mati",
      visualColor: "#F5F5F4",
      badgeColor: "#E7E5E4",
      textColor: "#57534E",
    },
  };

  return map[condition];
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
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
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
    gap: 12,
  },
  tabs: {
    flexDirection: "row",
    padding: 6,
    borderRadius: 22,
    backgroundColor: "#F1F5F9",
    gap: 6,
  },
  tab: {
    flex: 1,
    minHeight: 42,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  tabActive: {
    backgroundColor: "#064E3B",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  filterButton: {
    flex: 1,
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
  viewSwitch: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  viewButton: {
    width: 38,
    height: 38,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  viewButtonActive: {
    backgroundColor: "#064E3B",
  },
  activeFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activeFilterText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
  },
  resetText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#064E3B",
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 30,
  },
  resultHeader: {
    paddingHorizontal: 6,
    paddingTop: 16,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#111827",
  },
  resultBadge: {
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
  },
  gridRow: {
    alignItems: "stretch",
  },
  gridItem: {
    width: "50%",
    paddingHorizontal: 6,
    paddingBottom: 12,
  },
  listItem: {
    paddingHorizontal: 6,
    paddingBottom: 10,
  },
  treeCard: {
    flex: 1,
    minHeight: 210,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  treeVisual: {
    height: 118,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  treeCardContent: {
    flex: 1,
    padding: 13,
    justifyContent: "space-between",
    gap: 10,
  },
  treeCardTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  treeTextBox: {
    flex: 1,
    minWidth: 0,
  },
  treeCode: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: -0.2,
  },
  treeVariety: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
  },
  treeAge: {
    fontSize: 12,
    fontWeight: "900",
    color: "#064E3B",
  },
  conditionBadge: {
    maxWidth: 76,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  conditionText: {
    fontSize: 10,
    fontWeight: "900",
  },
  treeRow: {
    minHeight: 82,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowVisual: {
    width: 58,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  rowTextBox: {
    flex: 1,
    minWidth: 0,
  },
  rowTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  rowCode: {
    flex: 1,
    fontSize: 17,
    fontWeight: "900",
    color: "#111827",
  },
  emptyList: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyCard: {
    marginTop: 22,
    borderRadius: 28,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    padding: 26,
    alignItems: "center",
  },
  emptyIconBox: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
  },
  emptyDescription: {
    marginTop: 6,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 19,
    color: "#64748B",
  },
  emptyAction: {
    alignSelf: "stretch",
    marginTop: 16,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.55)",
  },
  filterSheet: {
    maxHeight: "86%",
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
    fontSize: 21,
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
  sheetActions: {
    marginTop: 4,
    gap: 10,
  },
});
