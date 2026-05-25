import { Pressable, StyleSheet, Text, View } from "react-native";
import { ClipboardList, Edit3, Target, Trash2 } from "lucide-react-native";
import type { CareSop } from "@/src/features/sops/careSops.types";
import {
  formatCareActivityType,
  formatCareTargetType,
} from "@/src/features/schedules/schedule.utils";

type CareSopCardProps = {
  sop: CareSop;
  onEdit: () => void;
  onDelete: () => void;
};

export function CareSopCard({ sop, onEdit, onDelete }: CareSopCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconWrap}>
          <ClipboardList size={22} color="#064E3B" strokeWidth={2.7} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{sop.name}</Text>
          <Text style={styles.category} numberOfLines={1}>{formatCareActivityType(sop.activity_type)}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Target size={16} color="#64748B" strokeWidth={2.4} />
          <Text style={styles.metaText}>{formatCareTargetType(sop.target_type)}</Text>
        </View>
        {sop.recommended_frequency ? (
          <Text style={styles.frequency} numberOfLines={1}>{sop.recommended_frequency}</Text>
        ) : null}
      </View>

      <Text style={styles.instructions} numberOfLines={3}>{sop.instructions}</Text>

      {sop.notes ? <Text style={styles.notes} numberOfLines={2}>Catatan: {sop.notes}</Text> : null}

      <View style={styles.actions}>
        <Pressable onPress={onEdit} style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
          <Edit3 size={16} color="#14532D" strokeWidth={2.5} />
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>
        <Pressable onPress={onDelete} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
          <Trash2 size={16} color="#991B1B" strokeWidth={2.5} />
          <Text style={styles.deleteText}>Hapus</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    padding: 16,
    gap: 13,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 17,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 17,
    fontWeight: "900",
    color: "#111827",
  },
  category: {
    marginTop: 3,
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  metaText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#475569",
  },
  frequency: {
    flexShrink: 1,
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 12,
    fontWeight: "800",
    color: "#334155",
  },
  instructions: {
    fontSize: 14,
    lineHeight: 20,
    color: "#374151",
  },
  notes: {
    fontSize: 13,
    lineHeight: 18,
    color: "#64748B",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 15,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  deleteButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 15,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#14532D",
  },
  deleteText: {
    fontSize: 13,
    fontWeight: "900",
    color: "#991B1B",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
