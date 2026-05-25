import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

type LoadingScreenProps = {
  message?: string;
};

export function LoadingScreen({
  message = "Memeriksa sesi pengguna...",
}: LoadingScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Avology</Text>
      <Text style={styles.subtitle}>Manajemen Kebun Alpukat</Text>
      <ActivityIndicator size="large" style={styles.spinner} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#667085",
    marginBottom: 32,
  },
  spinner: {
    marginBottom: 16,
  },
  message: {
    fontSize: 14,
    color: "#475467",
  },
});