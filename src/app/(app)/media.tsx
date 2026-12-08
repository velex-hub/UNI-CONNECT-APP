import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Pressable, ScrollView, useWindowDimensions, View } from "react-native";

import { FeatureCard, MediaCard, RowCard } from "@/components/cards";
import { AppText, BigTitle, CategoryTile, ListState, Screen, SectionHeader, StackHeader, type IconName } from "@/components/ui";
import { getPosts, getSocialLinks } from "@/lib/api/client";
import { useResource } from "@/lib/use-resource";
import { colors, gutter, radius } from "@/theme";

const KINDS = [
  { value: "video", label: "Videos", sub: "YouTube & TikTok", icon: "logo-youtube" },
  { value: "podcast", label: "Podcasts", sub: "Listen now", icon: "mic-outline" },
  { value: "story", label: "Stories", sub: "Student features", icon: "radio-outline" },
] as const;

const SOCIAL_ICON: Record<string, IconName> = {
  youtube: "logo-youtube",
  tiktok: "logo-tiktok",
  instagram: "logo-instagram",
  facebook: "logo-facebook",
  x: "logo-twitter",
  linkedin: "logo-linkedin",
  whatsapp: "logo-whatsapp",
};

/** Campus Media Hub mockup: videos, podcasts, stories and social links. */
export default function MediaScreen() {
  const { width } = useWindowDimensions();
  const [kind, setKind] = useState("");
  const all = useResource("media:all", () => getPosts("media-items"));
  const social = useResource("social-links", getSocialLinks);

  const items = all.data?.filter((p) => !kind || p.kind === kind);
  const featured = all.data?.find((p) => p.featured);
  const videos = items?.filter((p) => p.kind === "video") ?? [];
  const podcasts = items?.filter((p) => p.kind === "podcast") ?? [];
  const stories = items?.filter((p) => p.kind === "story") ?? [];
  const thumb = width * 0.42;

  return (
    <Screen tabBar={false} header={<StackHeader />} onRefresh={all.refresh} refreshing={all.refreshing}>
      <BigTitle first="Campus" accent="Media" subtitle="Watch. Listen. Stay connected." />

      <View style={{ flexDirection: "row", gap: 10 }}>
        {KINDS.map((k) => (
          <CategoryTile
            key={k.value}
            icon={k.icon}
            label={k.label}
            sublabel={k.sub}
            active={kind === k.value}
            onPress={() => setKind(kind === k.value ? "" : k.value)}
          />
        ))}
      </View>

      <ListState data={items} error={all.error} onRetry={all.refresh} empty={{ icon: "play-circle-outline", title: "Nothing here yet" }}>
        {() => (
          <>
            {featured && !kind ? (
              <>
                <SectionHeader title="Featured" />
                <FeatureCard post={featured} width={width - gutter * 2} />
              </>
            ) : null}
            {videos.length ? (
              <>
                <SectionHeader title="Latest videos" />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: 12 }}>
                  {videos.map((p) => <MediaCard key={p.id} post={p} width={thumb} />)}
                </ScrollView>
              </>
            ) : null}
            {podcasts.length ? (
              <>
                <SectionHeader title="Latest podcasts" />
                {podcasts.map((p) => <RowCard key={p.id} post={p} />)}
              </>
            ) : null}
            {stories.length ? (
              <>
                <SectionHeader title="Campus stories" />
                {stories.map((p) => <RowCard key={p.id} post={p} />)}
              </>
            ) : null}
          </>
        )}
      </ListState>

      {social.data?.length ? (
        <View style={{ backgroundColor: colors.black, borderRadius: radius.card, padding: 16, marginTop: 24 }}>
          <AppText weight="bold" style={{ color: colors.white, fontSize: 18 }}>Follow Campus Connect</AppText>
          {social.data.map((s) => (
            <Pressable
              key={s.platform + s.handle}
              onPress={() => void WebBrowser.openBrowserAsync(s.url)}
              style={{ flexDirection: "row", alignItems: "center", paddingVertical: 10 }}
            >
              <Ionicons name={SOCIAL_ICON[s.platform] ?? "link-outline"} size={22} color={colors.orange} />
              <AppText style={{ color: colors.white, marginLeft: 12, flex: 1 }}>{s.handle}</AppText>
              <Ionicons name="open-outline" size={16} color="rgba(255,255,255,0.6)" />
            </Pressable>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}
