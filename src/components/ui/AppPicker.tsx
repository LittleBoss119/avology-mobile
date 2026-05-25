import { Pressable, StyleSheet, Text, View } from "react-native";

type Option<TValue extends string> = {
  label: string;
  value: TValue;
};

type AppPickerProps<TValue extends string> = {
  label: string;
  value: TValue;
  options: Option<TValue>[];
  onChange: (value: TValue) => void;
  error?: string;
};

export function AppPicker<TValue extends string>({
  label,
  value,
  options,
  onChange,
  error,
}: AppPickerProps<TValue>) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.options}>
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
  },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },
  optionSelected: {
    backgroundColor: "#14532D",
    borderColor: "#14532D",
  },
  optionText: {
    fontSize: 13,
    color: "#374151",
  },
  optionTextSelected: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  error: {
    fontSize: 12,
    color: "#DC2626",
  },
});