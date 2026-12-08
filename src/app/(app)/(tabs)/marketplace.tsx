import { router } from "expo-router";
import { useState } from "react";
import { useWindowDimensions, View } from "react-native";

import { ListingCard } from "@/components/cards";
import { AppText, BigTitle, BrandBar, Button, CampusSwitcher, CategoryTile, ListState, Screen, SearchBar, SectionHeader } from "@/components/ui";
import { getPosts } from "@/lib/api/client";
import { useCampus } from "@/lib/campus";
import { useResource } from "@/lib/use-resource";
import { colors, gutter, radius } from "@/theme";

const KINDS = [
  { value: "product", label: "Products", icon: "bag-handle-outline" },
  { value: "service", label: "Services", icon: "construct-outline" },
  { value: "business", label: "Businesses", icon: "storefront-outline" },
] as const;

/** Marketplace mockup: Products / Services / Businesses, grid of listings, "List yours" banner. */
export default function MarketplaceScreen() {
  const { filter } = useCampus();
  const { width } = useWindowDimensions();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const cardWidth = (width - gutter * 2 - 12) / 2;

  const list = useResource(`listings:${filter}:${kind}:${q}`, () =>
    getPosts("listings", { university: filter, kind: kind || undefined, q: q || undefined }),
  );

  return (
    <Screen onRefresh={list.refresh} refreshing={list.refreshing}>
      <BrandBar />
      <BigTitle first="Campus" accent="Marketplace" subtitle="Products, services and businesses from students." />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search products, businesses or services…" />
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

      <SectionHeader title="Popular around campus" />
      <ListState
        data={list.data}
        error={list.error}
        onRetry={list.refresh}
        empty={{ icon: "storefront-outline", title: "No listings yet", message: "Be the first to sell something!" }}
      >
        {(items) => (
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
            {items.map((p) => (
              <ListingCard key={p.id} post={p} width={cardWidth} />
            ))}
          </View>
        )}
      </ListState>

      <View style={{ backgroundColor: colors.orange, borderRadius: radius.card, padding: 18, marginTop: 12 }}>
        <AppText weight="bold" style={{ color: colors.white, fontSize: 18 }}>Have something to offer?</AppText>
        <AppText style={{ color: colors.white, marginTop: 4, marginBottom: 12 }}>
          Sell your products, skills or business to students. It goes live straight away.
        </AppText>
        <Button
          title="List your item"
          variant="dark"
          icon="add"
          onPress={() => router.push({ pathname: "/submit", params: { type: "listings" } })}
          style={{ alignSelf: "flex-start" }}
        />
      </View>
    </Screen>
  );
}
