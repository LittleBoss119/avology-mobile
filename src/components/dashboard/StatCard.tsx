import { StyleSheet, Text, View } from "react-native";

type StatCardProps = {
  label: string;
  value: number | string;
  helper?: string;
  tone?: "default" | "success" | "warning" | "danger";
};

export function StatCard({ label, value, helper, tone = "default" }: StatCardProps) {
  return (
    <View style={[styles.card, tone === "success" && styles.success, tone === "warning" && styles.warning, tone === "danger" && styles.danger]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: "47%",
    borderRadius: 18,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  success: {
    backgroundColor: "#F0FDF4",
    borderColor: "#BBF7D0",
  },
  warning: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
  },
  danger: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  label: {
    fontSize: 12,
    fontWeight: "900",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    marginTop: 8,
    fontSize: 28,
    fontWeight: "900",
    color: "#0F172A",
  },
  helper: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748B",
    lineHeight: 17,
  },
});
