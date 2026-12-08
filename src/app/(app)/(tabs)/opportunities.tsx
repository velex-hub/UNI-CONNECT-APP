import { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";

import { OpportunityCard } from "@/components/cards";
import { BigTitle, BrandBar, CampusSwitcher, CategoryTile, ListState, Screen, SearchBar, SectionHeader } from "@/components/ui";
import { getPosts } from "@/lib/api/client";
import { useCampus } from "@/lib/campus";
import { useResource } from "@/lib/use-resource";
import { gutter } from "@/theme";

const KINDS = [
  { value: "scholarship", label: "Scholarships", icon: "school-outline" },
  { value: "internship", label: "Internships", icon: "id-card-outline" },
  { value: "job", label: "Jobs", icon: "briefcase-outline" },
] as const;

/** Opportunities mockup: Scholarships / Internships / Jobs tiles, featured cards, list. */
export default function OpportunitiesScreen() {
  const { filter } = useCampus();
  const { width } = useWindowDimensions();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");

  const featured = useResource(`opps:featured:${filter}`, () => getPosts("opportunities", { university: filter, featured: true }));
  const list = useResource(`opps:${filter}:${kind}:${q}`, () =>
    getPosts("opportunities", { university: filter, kind: kind || undefined, q: q || undefined }),
  );

  const label = KINDS.find((k) => k.value === kind)?.label;

  return (
    <Screen onRefresh={list.refresh} refreshing={list.refreshing}>
      <BrandBar />
      <BigTitle first="Find" accent="Opportunities" subtitle="Scholarships, internships and jobs for students." />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search opportunities…" />
      <CampusSwitcher />

      <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
        {KINDS.map((k) => (
          <CategoryTile
            key={k.value}
            icon={k.icon}
            label={k.label}
            active={kind === k.value}
            onPress={() => setKind(kind === k.value ? "" : k.value)}
          />
        ))}
      </View>

      {!q && !kind && featured.data?.length ? (
        <>
          <SectionHeader title="Featured" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -gutter }}
            contentContainerStyle={{ paddingHorizontal: gutter, gap: 12 }}
          >
            {featured.data.map((p) => (
              <OpportunityCard key={p.id} post={p} width={width * 0.78} />
            ))}
          </ScrollView>
        </>
      ) : null}

      <SectionHeader title={label ? label : "Closing soon"} />
      <ListState
        data={list.data}
        error={list.error}
        onRetry={list.refresh}
        empty={{ icon: "briefcase-outline", title: "Nothing here yet", message: "New opportunities are added every week." }}
      >
        {(items) => items.map((p) => <OpportunityCard key={p.id} post={p} />)}
      </ListState>
    </Screen>
  );
}
