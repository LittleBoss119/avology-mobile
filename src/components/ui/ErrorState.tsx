import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "./AppButton";

type ErrorStateProps = {
  title?: string;
  message?: string;
  retryLabel?: string;
  actionLabel?: string;
  onRetry?: () => void;
  onAction?: () => void;
};

export function ErrorState({
  title = "Terjadi kesalahan",
  message = "Data gagal dimuat.",
  retryLabel = "Coba Lagi",
  actionLabel,
  onRetry,
  onAction,
}: ErrorStateProps) {
  const finalAction = onRetry ?? onAction;
  const finalLabel = actionLabel ?? retryLabel;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>

      {finalAction ? (
        <AppButton title={finalLabel} variant="secondary" onPress={finalAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#991B1B",
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
});
