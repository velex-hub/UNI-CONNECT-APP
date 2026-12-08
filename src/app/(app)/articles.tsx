import { router } from "expo-router";
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";

import { FeatureCard, RowCard } from "@/components/cards";
import { BigTitle, Button, CampusSwitcher, ChipRow, ListState, Screen, SearchBar, SectionHeader, StackHeader } from "@/components/ui";
import { getPosts } from "@/lib/api/client";
import { useCampus } from "@/lib/campus";
import { useResource } from "@/lib/use-resource";
import { gutter } from "@/theme";

const CATEGORIES = [
  { value: "news", label: "News" },
  { value: "opinion", label: "Opinion" },
  { value: "arts", label: "Arts & Entertainment" },
  { value: "sports", label: "Sports" },
  { value: "science", label: "Science" },
  { value: "lifestyle", label: "Lifestyle" },
];

/** Student journalism ("Campus Chronicle" mockup). */
export default function ArticlesScreen() {
  const { filter } = useCampus();
  const { width } = useWindowDimensions();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const list = useResource(`articles:${filter}:${category}:${q}`, () =>
    getPosts("articles", { university: filter, category: category || undefined, q: q || undefined }),
  );
  const [top, ...rest] = list.data ?? [];
  const showTop = !q && !category && top;

  return (
    <Screen tabBar={false} header={<StackHeader />} onRefresh={list.refresh} refreshing={list.refreshing}>
      <BigTitle first="Student" accent="Articles" subtitle="Written by students, for students." />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search articles…" />
      <CampusSwitcher />
      <View style={{ marginTop: 14 }}>
        <ChipRow options={CATEGORIES} value={category} onChange={setCategory} />
      </View>
      {showTop ? (
        <View style={{ marginTop: 16 }}>
          <FeatureCard post={top} width={width - gutter * 2} />
        </View>
      ) : null}
      <SectionHeader title="Latest" />
      <ListState
        data={list.data ? (showTop ? rest : list.data) : undefined}
        error={list.error}
        onRetry={list.refresh}
        empty={{ icon: "newspaper-outline", title: "No articles yet" }}
      >
        {(items) => items.map((p) => <RowCard key={p.id} post={p} />)}
      </ListState>
      <Button
        title="Write an article"
        icon="create-outline"
        variant="outline"
        onPress={() => router.push({ pathname: "/submit", params: { type: "articles" } })}
        style={{ marginTop: 16 }}
      />
    </Screen>
  );
}
