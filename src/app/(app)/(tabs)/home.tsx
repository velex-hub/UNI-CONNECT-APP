import { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";

import { FeatureCard, RowCard } from "@/components/cards";
import { AppText, BrandBar, CampusSwitcher, ChipRow, ListState, Screen, SearchBar, SectionHeader } from "@/components/ui";
import { getPosts } from "@/lib/api/client";
import { useSession } from "@/lib/auth";
import { useCampus } from "@/lib/campus";
import { useResource } from "@/lib/use-resource";
import { colors, gutter } from "@/theme";

const CATEGORIES = [
  { value: "campus", label: "Campus" },
  { value: "education", label: "Education" },
  { value: "sports", label: "Sports" },
  { value: "tech", label: "Tech" },
  { value: "politics", label: "Politics" },
  { value: "entertainment", label: "Entertainment" },
];

/** Home = the News feed (News mockups): featured slider, topics, latest stories. */
export default function HomeScreen() {
  const { name } = useSession();
  const { filter } = useCampus();
  const { width } = useWindowDimensions();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");

  const featured = useResource(`news:featured:${filter}`, () => getPosts("news", { university: filter, featured: true }));
  const latest = useResource(`news:${filter}:${category}:${q}`, () =>
    getPosts("news", { university: filter, category: category || undefined, q: q || undefined }),
  );

  const refresh = () => {
    void featured.refresh();
    void latest.refresh();
  };

  return (
    <Screen onRefresh={refresh} refreshing={latest.refreshing}>
      <BrandBar />
      <AppText style={{ color: colors.muted, marginTop: 18 }}>Hi{name ? `, ${name}` : ""} 👋</AppText>
      <AppText weight="bold" style={{ fontSize: 26, lineHeight: 34, marginBottom: 14 }}>
        What’s happening on <AppText weight="bold" style={{ fontSize: 26, color: colors.orange }}>campus</AppText>
      </AppText>
      <SearchBar value={q} onChangeText={setQ} placeholder="Search news…" />
      <CampusSwitcher />

      {!q && !category && featured.data?.length ? (
        <>
          <SectionHeader title="Featured" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={width - gutter * 2 + 12}
            decelerationRate="fast"
            style={{ marginHorizontal: -gutter }}
            contentContainerStyle={{ paddingHorizontal: gutter, gap: 12 }}
          >
            {featured.data.map((p) => (
              <FeatureCard key={p.id} post={p} width={width - gutter * 2} />
            ))}
          </ScrollView>
        </>
      ) : null}

      <SectionHeader title="Latest news" />
      <View style={{ marginBottom: 12 }}>
        <ChipRow options={CATEGORIES} value={category} onChange={setCategory} />
      </View>
      <ListState
        data={latest.data}
        error={latest.error}
        onRetry={latest.refresh}
        empty={{ title: "No news yet", message: "Try another topic or university." }}
      >
        {(items) => items.map((p) => <RowCard key={p.id} post={p} />)}
      </ListState>
    </Screen>
  );
}
