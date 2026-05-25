import { StyleSheet, Text, View } from "react-native";

import { AppButton } from "./AppButton";

type EmptyStateProps = {
  title: string;
  description?: string;
  message?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  onAction?: () => void;
};

export function EmptyState({
  title,
  description,
  message,
  actionLabel,
  onActionPress,
  onAction,
}: EmptyStateProps) {
  const finalDescription = description ?? message;
  const finalAction = onActionPress ?? onAction;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {finalDescription ? (
        <Text style={styles.description}>{finalDescription}</Text>
      ) : null}

      {actionLabel && finalAction ? (
        <AppButton title={actionLabel} onPress={finalAction} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 20,
  },
});
