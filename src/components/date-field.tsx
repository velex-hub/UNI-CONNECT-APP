import { Ionicons } from "@expo/vector-icons";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, View } from "react-native";

import { AppText } from "@/components/ui";
import { formatDate, formatTime } from "@/lib/format";
import { colors, fonts, radius } from "@/theme";

/** Date (and optionally time) picker field. Value is a Date or null. */
export function DateField({
  label,
  value,
  onChange,
  withTime = false,
}: {
  label: string;
  value: Date | null;
  onChange: (date: Date) => void;
  withTime?: boolean;
}) {
  const text = value ? `${formatDate(value.toISOString())}${withTime ? `, ${formatTime(value.toISOString())}` : ""}` : "Choose…";

  const openAndroid = () => {
    const start = value ?? new Date();
    DateTimePickerAndroid.open({
      value: start,
      mode: "date",
      onChange: (event, date) => {
        if (event.type !== "set" || !date) return;
        if (!withTime) return onChange(date);
        DateTimePickerAndroid.open({
          value: date,
          mode: "time",
          onChange: (e2, time) => {
            if (e2.type !== "set" || !time) return onChange(date);
            const merged = new Date(date);
            merged.setHours(time.getHours(), time.getMinutes(), 0, 0);
            onChange(merged);
          },
        });
      },
    });
  };

  return (
    <View style={{ marginBottom: 16 }}>
      <AppText weight="medium" style={{ marginBottom: 6 }}>{label}</AppText>
      {Platform.OS === "ios" ? (
        <View style={{ alignItems: "flex-start" }}>
          <DateTimePicker
            value={value ?? new Date()}
            mode={withTime ? "datetime" : "date"}
            display="compact"
            accentColor={colors.orange}
            onChange={(_, date) => date && onChange(date)}
          />
        </View>
      ) : (
        <Pressable
          onPress={openAndroid}
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            borderRadius: radius.tile,
            paddingHorizontal: 14,
            paddingVertical: 13,
          }}
        >
          <AppText style={{ flex: 1, fontFamily: fonts.regular, color: value ? colors.text : colors.placeholder }}>{text}</AppText>
          <Ionicons name="calendar-outline" size={18} color={colors.orange} />
        </Pressable>
      )}
    </View>
  );
}
