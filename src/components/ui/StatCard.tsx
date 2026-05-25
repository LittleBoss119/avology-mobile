import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

type StatTone = "default" | "success" | "warning" | "danger" | "info";

type StatCardProps = {
  label: string;
  value: number | string;
  helper?: string;
  tone?: StatTone;
  style?: StyleProp<ViewStyle>;
};

export function StatCard({ label, value, helper, tone = "default", style }: StatCardProps) {
  return (
    <View style={[styles.card, styles[tone], style]}>
      <Text style={styles.label} numberOfLines={2}>{label}</Text>
      <Text style={styles.value} numberOfLines={1}>{value}</Text>
      {helper ? <Text style={styles.helper} numberOfLines={2}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: "47%",
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  default: {
    backgroundColor: "#FFFFFF",
    borderColor: "#E2E8F0",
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
  info: {
    backgroundColor: "#EFF6FF",
    borderColor: "#BFDBFE",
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
    letterSpacing: -0.8,
  },
  helper: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748B",
    lineHeight: 17,
  },
});
