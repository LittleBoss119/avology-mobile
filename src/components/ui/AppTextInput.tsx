import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from "react-native";

type AppTextInputProps = TextInputProps & {
  label: string;
  error?: string;
  helperText?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
};

export function AppTextInput({
  label,
  error,
  helperText,
  containerStyle,
  inputStyle,
  style,
  multiline,
  ...props
}: AppTextInputProps) {
  const hasError = Boolean(error);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#94A3B8"
        autoCapitalize={props.autoCapitalize ?? "none"}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={[
          styles.input,
          multiline && styles.multiline,
          hasError && styles.inputError,
          inputStyle,
          style,
        ]}
        {...props}
      />
      {hasError ? <Text style={styles.error}>{error}</Text> : null}
      {!hasError && helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 7,
  },
  label: {
    color: "#1F2937",
    fontSize: 14,
    fontWeight: "800",
  },
  input: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingHorizontal: 14,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
    fontSize: 15,
  },
  multiline: {
    minHeight: 108,
    paddingTop: 14,
    paddingBottom: 14,
    lineHeight: 21,
  },
  inputError: {
    borderColor: "#DC2626",
    backgroundColor: "#FEF2F2",
  },
  helper: {
    color: "#64748B",
    fontSize: 12,
    lineHeight: 17,
  },
  error: {
    color: "#B91C1C",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },
});
