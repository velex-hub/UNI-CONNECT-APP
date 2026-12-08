import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui";
import { MONTHS_LONG } from "@/lib/format";
import { colors } from "@/theme";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/**
 * Month grid with an orange dot under days that have events (Events mockup).
 * Tapping a day selects it; tapping it again clears the selection.
 */
export function EventCalendar({
  month,
  onMonthChange,
  eventDates,
  selected,
  onSelect,
}: {
  month: Date;
  onMonthChange: (month: Date) => void;
  eventDates: string[];
  selected: Date | null;
  onSelect: (day: Date | null) => void;
}) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const today = new Date();

  const daysWithEvents = useMemo(() => {
    const set = new Set<number>();
    for (const iso of eventDates) {
      const d = new Date(iso);
      if (d.getFullYear() === year && d.getMonth() === m) set.add(d.getDate());
    }
    return set;
  }, [eventDates, year, m]);

  const cells = useMemo(() => {
    const first = new Date(year, m, 1).getDay();
    const count = new Date(year, m + 1, 0).getDate();
    const list: (number | null)[] = Array.from({ length: first }, () => null);
    for (let d = 1; d <= count; d++) list.push(d);
    while (list.length % 7) list.push(null);
    return list;
  }, [year, m]);

  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
        <AppText weight="semibold" style={{ flex: 1, fontSize: 15 }}>
          {MONTHS_LONG[m]} {year}
        </AppText>
        <Pressable onPress={() => onMonthChange(new Date(year, m - 1, 1))} hitSlop={8} accessibilityLabel="Previous month" style={{ padding: 6 }}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </Pressable>
        <Pressable onPress={() => onMonthChange(new Date(year, m + 1, 1))} hitSlop={8} accessibilityLabel="Next month" style={{ padding: 6 }}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </Pressable>
      </View>
      <View style={{ flexDirection: "row" }}>
        {WEEKDAYS.map((d) => (
          <AppText key={d} style={{ flex: 1, textAlign: "center", color: colors.muted, fontSize: 12 }}>{d}</AppText>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 4 }}>
        {cells.map((d, i) => {
          if (d === null) return <View key={`e${i}`} style={{ width: `${100 / 7}%`, height: 42 }} />;
          const date = new Date(year, m, d);
          const isSelected = selected ? sameDay(selected, date) : false;
          const isToday = sameDay(today, date);
          const hasEvent = daysWithEvents.has(d);
          return (
            <Pressable
              key={d}
              onPress={() => onSelect(isSelected ? null : date)}
              accessibilityLabel={`${d} ${MONTHS_LONG[m]}${hasEvent ? ", has events" : ""}`}
              style={{ width: `${100 / 7}%`, height: 42, alignItems: "center", justifyContent: "center" }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isSelected ? colors.orange : "transparent",
                  borderWidth: isToday && !isSelected ? 1 : 0,
                  borderColor: colors.orange,
                }}
              >
                <AppText weight={isSelected || hasEvent ? "semibold" : "regular"} style={{ color: isSelected ? colors.white : colors.text }}>
                  {d}
                </AppText>
              </View>
              {hasEvent && !isSelected ? (
                <View style={{ position: "absolute", bottom: 1, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.orange }} />
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
