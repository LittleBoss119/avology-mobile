import { useMemo, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { CalendarDays } from "lucide-react-native";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

type AppDatePickerProps = {
  label: string;
  value: string;
  placeholder?: string;
  error?: string;
  maximumDate?: Date;
  onChange: (value: string) => void;
};

function dateToInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function inputValueToDate(value: string) {
  if (!value) return new Date();

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return new Date();

  return new Date(year, month - 1, day);
}

function formatDateLabel(value: string, placeholder: string) {
  if (!value) return placeholder;

  const date = inputValueToDate(value);

  if (Number.isNaN(date.getTime())) return placeholder;

  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function AppDatePicker({
  label,
  value,
  placeholder = "Pilih tanggal",
  error,
  maximumDate,
  onChange,
}: AppDatePickerProps) {
  const [showPicker, setShowPicker] = useState(false);
  const selectedDate = useMemo(() => inputValueToDate(value), [value]);
  const labelValue = formatDateLabel(value, placeholder);

  function handleChange(event: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }

    if (event.type === "dismissed" || !selected) return;

    onChange(dateToInputValue(selected));
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>

      <Pressable
        onPress={() => setShowPicker(true)}
        style={[styles.input, error && styles.inputError]}
      >
        <View>
          <Text style={[styles.value, !value && styles.placeholder]}>
            {labelValue}
          </Text>
          <Text style={styles.helper}>Format tersimpan: {value || "YYYY-MM-DD"}</Text>
        </View>
        <CalendarDays size={22} color="#14532D" strokeWidth={2.4} />
      </Pressable>

      {showPicker ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          maximumDate={maximumDate}
          onChange={handleChange}
        />
      ) : null}

      {Platform.OS === "ios" && showPicker ? (
        <Pressable onPress={() => setShowPicker(false)} style={styles.doneButton}>
          <Text style={styles.doneText}>Selesai</Text>
        </Pressable>
      ) : null}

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
    fontWeight: "700",
    color: "#1F2937",
  },
  input: {
    minHeight: 58,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  inputError: {
    borderColor: "#DC2626",
  },
  value: {
    fontSize: 15,
    color: "#111827",
    fontWeight: "700",
  },
  placeholder: {
    color: "#9CA3AF",
    fontWeight: "500",
  },
  helper: {
    marginTop: 3,
    fontSize: 11,
    color: "#6B7280",
  },
  doneButton: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#14532D",
  },
  doneText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  error: {
    fontSize: 12,
    color: "#DC2626",
  },
});
