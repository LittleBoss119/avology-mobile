import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Tree, TreeConditionStatus } from "@/src/features/trees/trees.types";
import {
  calculatePlantAge,
  formatTreeCondition,
  formatTreeDisplayCode,
} from "@/src/features/trees/tree.utils";

type TreeCardProps = {
  tree: Tree;
  mode: "owner" | "worker";
  onPress: () => void;
};

export function TreeCard({ tree, onPress }: TreeCardProps) {
  const meta = getConditionMeta(tree.current_condition, tree.is_archived);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.visual, { backgroundColor: meta.visualColor }]} />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.textBox}>
            <Text style={styles.code} numberOfLines={1}>{formatTreeDisplayCode(tree)}</Text>
            <Text style={styles.variety} numberOfLines={1}>{tree.variety}</Text>
          </View>

          <View style={[styles.badge, { backgroundColor: meta.badgeColor }]}> 
            <Text style={[styles.badgeText, { color: meta.textColor }]} numberOfLines={1}>
              {tree.is_archived ? "Arsip" : formatTreeCondition(tree.current_condition)}
            </Text>
          </View>
        </View>

        <Text style={styles.age} numberOfLines={1}>{calculatePlantAge(tree.planted_at)}</Text>
      </View>
    </Pressable>
  );
}

function getConditionMeta(condition: TreeConditionStatus, archived?: boolean) {
  if (archived) {
    return {
      visualColor: "#E5E7EB",
      badgeColor: "#E5E7EB",
      textColor: "#374151",
    };
  }

  const map: Record<TreeConditionStatus, {
    visualColor: string;
    badgeColor: string;
    textColor: string;
  }> = {
    sehat: {
      visualColor: "#ECFDF5",
      badgeColor: "#DCFCE7",
      textColor: "#166534",
    },
    perlu_perhatian: {
      visualColor: "#FFFBEB",
      badgeColor: "#FEF3C7",
      textColor: "#92400E",
    },
    terserang_hama: {
      visualColor: "#FFF7ED",
      badgeColor: "#FFEDD5",
      textColor: "#9A3412",
    },
    terindikasi_penyakit: {
      visualColor: "#FFF1F2",
      badgeColor: "#FFE4E6",
      textColor: "#BE123C",
    },
    rusak: {
      visualColor: "#F5F5F4",
      badgeColor: "#E7E5E4",
      textColor: "#57534E",
    },
    mati: {
      visualColor: "#F5F5F4",
      badgeColor: "#E7E5E4",
      textColor: "#57534E",
    },
  };

  return map[condition];
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 210,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  pressed: {
    opacity: 0.84,
  },
  visual: {
    height: 118,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  content: {
    flex: 1,
    padding: 13,
    justifyContent: "space-between",
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  textBox: {
    flex: 1,
    minWidth: 0,
  },
  code: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  variety: {
    marginTop: 3,
    fontSize: 12,
    fontWeight: "800",
    color: "#64748B",
  },
  badge: {
    maxWidth: 76,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "900",
  },
  age: {
    fontSize: 12,
    fontWeight: "900",
    color: "#064E3B",
  },
});
