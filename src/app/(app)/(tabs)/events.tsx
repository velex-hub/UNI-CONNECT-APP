import { useMemo, useState } from "react";
import { View } from "react-native";

import { EventCalendar, sameDay } from "@/components/calendar";
import { EventRow } from "@/components/cards";
import { AppText, BigTitle, BrandBar, CampusSwitcher, ChipRow, ListState, Screen, SearchBar, SectionHeader } from "@/components/ui";
import { getPosts } from "@/lib/api/client";
import { useCampus } from "@/lib/campus";
import { formatDate } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { colors, radius } from "@/theme";

const CATEGORIES = [
  { value: "technology", label: "Technology" },
  { value: "sports", label: "Sports" },
  { value: "culture", label: "Culture" },
  { value: "academic", label: "Academic" },
  { value: "career", label: "Career" },
  { value: "social", label: "Social" },
];

/** Events mockup: calendar with event dots, "this week" count, upcoming list. */
export default function EventsScreen() {
  const { filter, viewing } = useCampus();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [day, setDay] = useState<Date | null>(null);

  const events = useResource(`events:${filter}:${category}:${q}`, () =>
    getPosts("events", { university: filter, category: category || undefined, q: q || undefined }),
  );

  const [now] = useState(() => Date.now());
  const thisWeek = useMemo(() => {
    return (events.data ?? []).filter((e) => {
      const t = new Date(e.startsAt ?? 0).getTime();
      return t >= now - 86_400_000 && t <= now + 7 * 86_400_000;
    }).length;
  }, [events.data, now]);

  const shown = useMemo(
    () => (day ? events.data?.filter((e) => e.startsAt && sameDay(new Date(e.startsAt), day)) : events.data),
    [events.data, day],
  );

  return (
    <Screen onRefresh={events.refresh} refreshing={events.refreshing}>
      <BrandBar />
      <BigTitle first="Campus" accent="Events" subtitle={`What's happening ${viewing ? `at ${viewing.shortName}` : "across Kenya"}`} />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search events…" />
      <CampusSwitcher />

      <View style={{ flexDirection: "row", gap: 12, marginTop: 14 }}>
        <View style={{ flex: 1, backgroundColor: colors.orangeSoft, borderRadius: radius.card, padding: 14 }}>
          <AppText weight="semibold">Upcoming this week</AppText>
          <AppText weight="bold" style={{ fontSize: 30, color: colors.orange }}>
            {thisWeek} <AppText weight="semibold" style={{ color: colors.orange }}>event{thisWeek === 1 ? "" : "s"}</AppText>
          </AppText>
        </View>
      </View>

      <SectionHeader title="Event calendar" />
      <EventCalendar
        month={month}
        onMonthChange={(m) => {
          setMonth(m);
          setDay(null);
        }}
        eventDates={(events.data ?? []).map((e) => e.startsAt ?? "")}
        selected={day}
        onSelect={setDay}
      />

      <SectionHeader title={day ? `Events on ${formatDate(day.toISOString())}` : "Upcoming events"} />
      <View style={{ marginBottom: 12 }}>
        <ChipRow options={CATEGORIES} value={category} onChange={setCategory} />
      </View>
      <ListState
        data={shown}
        error={events.error}
        onRetry={events.refresh}
        empty={{ icon: "calendar-outline", title: day ? "Nothing on this day" : "No upcoming events", message: "Check another day or university." }}
      >
        {(items) => items.map((p) => <EventRow key={p.id} post={p} />)}
      </ListState>
    </Screen>
  );
}
