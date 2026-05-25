import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Check, ChevronDown, X } from "lucide-react-native";

type SelectOption<TValue extends string> = {
  label: string;
  value: TValue;
};

type AppSelectProps<TValue extends string> = {
  label: string;
  value: TValue;
  options: SelectOption<TValue>[];
  onChange: (value: TValue) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
};

export function AppSelect<TValue extends string>({
  label,
  value,
  options,
  onChange,
  placeholder = "Pilih data",
  error,
  disabled = false,
}: AppSelectProps<TValue>) {
  const [open, setOpen] = useState(false);

  const normalizedOptions = useMemo(() => {
    if (!value) return options;

    const exists = options.some((option) => option.value === value);
    if (exists) return options;

    return [{ label: value, value }, ...options];
  }, [options, value]);

  const selectedOption = normalizedOptions.find((option) => option.value === value);

  function handleSelect(nextValue: TValue) {
    onChange(nextValue);
    setOpen(false);
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          error && styles.triggerError,
          disabled && styles.triggerDisabled,
          pressed && !disabled && styles.triggerPressed,
        ]}
      >
        <Text
          style={[
            styles.triggerText,
            !selectedOption && styles.placeholder,
          ]}
          numberOfLines={1}
        >
          {selectedOption?.label ?? placeholder}
        </Text>
        <ChevronDown size={20} color="#6B7280" strokeWidth={2.4} />
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetTitleBox}>
                <Text style={styles.sheetTitle}>{label}</Text>
                <Text style={styles.sheetSubtitle}>Pilih salah satu opsi.</Text>
              </View>
              <Pressable onPress={() => setOpen(false)} style={styles.closeButton}>
                <X size={20} color="#374151" strokeWidth={2.4} />
              </Pressable>
            </View>

            <ScrollView style={styles.optionScroll} contentContainerStyle={styles.optionList}>
              {normalizedOptions.map((option) => {
                const selected = option.value === value;

                return (
                  <Pressable
                    key={option.value || "__empty"}
                    onPress={() => handleSelect(option.value)}
                    style={[styles.option, selected && styles.optionSelected]}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {option.label}
                    </Text>
                    {selected ? <Check size={18} color="#14532D" strokeWidth={2.6} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1F2937",
  },
  trigger: {
    minHeight: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  triggerPressed: {
    opacity: 0.84,
  },
  triggerError: {
    borderColor: "#DC2626",
  },
  triggerDisabled: {
    opacity: 0.6,
  },
  triggerText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "800",
    color: "#111827",
  },
  placeholder: {
    color: "#9CA3AF",
    fontWeight: "700",
  },
  error: {
    fontSize: 12,
    color: "#DC2626",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.52)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "72%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "#FFFFFF",
    padding: 18,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  sheetTitleBox: {
    flex: 1,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111827",
  },
  sheetSubtitle: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  optionScroll: {
    marginHorizontal: -4,
  },
  optionList: {
    paddingHorizontal: 4,
    paddingBottom: 8,
    gap: 8,
  },
  option: {
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  optionSelected: {
    borderColor: "#BBF7D0",
    backgroundColor: "#ECFDF5",
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
    color: "#374151",
  },
  optionTextSelected: {
    color: "#14532D",
  },
});
