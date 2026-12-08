import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import { AppText, ListState, SearchBar } from "@/components/ui";
import { getUniversities } from "@/lib/api/client";
import type { University } from "@/lib/api/types";
import { useResource } from "@/lib/use-resource";
import { colors, radius } from "@/theme";

/** Searchable list of universities. `selectedId` null = "All universities" row selected. */
export function UniversityList({
  selectedId,
  onSelect,
  allOption = false,
}: {
  selectedId: string | null | undefined;
  onSelect: (u: University | null) => void;
  allOption?: boolean;
}) {
  const { data, error, refresh } = useResource("universities", getUniversities);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((u) => !s || `${u.name} ${u.shortName} ${u.city ?? ""}`.toLowerCase().includes(s));
  }, [data, q]);

  return (
    <View>
      <SearchBar value={q} onChangeText={setQ} placeholder="Search universities…" />
      <View style={{ height: 12 }} />
      {allOption && !q ? (
        <Row
          title="All Kenyan universities"
          subtitle="Browse the national feed"
          icon="globe-outline"
          selected={selectedId === null}
          onPress={() => onSelect(null)}
        />
      ) : null}
      <ListState data={data ? filtered : undefined} error={error} onRetry={refresh} empty={{ title: "No universities found" }}>
        {(items) =>
          items.map((u) => (
            <Row
              key={u.id}
              title={u.name}
              subtitle={[u.shortName, u.city].filter(Boolean).join(" · ")}
              icon="school-outline"
              selected={selectedId === u.id}
              onPress={() => onSelect(u)}
            />
          ))
        }
      </ListState>
    </View>
  );
}

function Row({
  title,
  subtitle,
  icon,
  selected,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
        marginBottom: 8,
        borderRadius: radius.card,
        borderWidth: 1.5,
        borderColor: selected ? colors.orange : colors.border,
        backgroundColor: selected ? colors.orangeSoft : colors.white,
      }}
    >
      <Ionicons name={icon} size={24} color={colors.orange} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <AppText weight="semibold">{title}</AppText>
        <AppText style={{ color: colors.muted, fontSize: 12 }}>{subtitle}</AppText>
      </View>
      {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.orange} /> : null}
    </Pressable>
  );
}
