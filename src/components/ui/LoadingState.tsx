import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

type LoadingStateProps = {
  message?: string;
  text?: string;
};

export function LoadingState({
  message,
  text,
}: LoadingStateProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#14532d" />
      <Text style={styles.text}>{message ?? text ?? "Memuat data..."}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 240,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  text: {
    color: "#475569",
    fontSize: 14,
  },
});
