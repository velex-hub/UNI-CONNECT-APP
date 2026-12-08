import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, Picture, Tag } from "@/components/ui";
import type { Post } from "@/lib/api/types";
import {
  SECTION_LABEL,
  dayOfMonth,
  daysLeft,
  formatPrice,
  formatTime,
  monthShort,
  postMeta,
  timeAgo,
  titleCase,
} from "@/lib/format";
import { useSaved } from "@/lib/saved";
import { colors, radius } from "@/theme";

export const openPost = (p: Post) => router.push({ pathname: "/post/[type]/[id]", params: { type: p.type, id: p.id } });

export function SaveButton({ post, size = 22, light = false }: { post: Post; size?: number; light?: boolean }) {
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(post);
  return (
    <Pressable
      onPress={() => toggle(post)}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={saved ? "Remove from saved" : "Save"}
    >
      <Ionicons
        name={saved ? "bookmark" : "bookmark-outline"}
        size={size}
        color={saved ? colors.orange : light ? colors.white : colors.text}
      />
    </Pressable>
  );
}

/** Big image card with text over a dark gradient (Featured slider). */
export function FeatureCard({ post, width }: { post: Post; width: number }) {
  return (
    <Pressable onPress={() => openPost(post)} style={{ width, height: 200, borderRadius: radius.card, overflow: "hidden" }}>
      <Picture uri={post.imageUrl} style={StyleSheet.absoluteFill} rounded={0} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.38)" }]} />
      <View style={{ position: "absolute", top: 12, right: 12 }}>
        <SaveButton post={post} light />
      </View>
      <View style={{ position: "absolute", left: 16, right: 16, bottom: 16 }}>
        {post.category ? <Tag label={post.category} style={{ marginBottom: 8 }} /> : null}
        <AppText weight="bold" style={{ color: colors.white, fontSize: 19, lineHeight: 25 }} numberOfLines={3}>
          {post.title}
        </AppText>
        <AppText style={{ color: "rgba(255,255,255,0.85)", fontSize: 12, marginTop: 4 }}>
          {[post.university?.shortName, timeAgo(post.publishedAt)].filter(Boolean).join(" · ")}
        </AppText>
      </View>
    </Pressable>
  );
}

/** Image left, text right (News "Most read", Articles, mixed lists). */
export function RowCard({ post, showSection = false }: { post: Post; showSection?: boolean }) {
  const byline =
    post.type === "articles" && post.authorName
      ? `By ${post.authorName}${post.authorYear ? `, ${post.authorYear}` : ""}`
      : postMeta(post);
  return (
    <Pressable onPress={() => openPost(post)} style={styles.row}>
      <Picture uri={post.imageUrl} style={{ width: 96, height: 84 }} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 4 }}>
          {showSection ? <Tag label={SECTION_LABEL[post.type]} color={colors.black} /> : null}
          {post.category ? <Tag label={titleCase(post.category)} /> : null}
          {post.status && post.status !== "approved" ? (
            <Tag label={post.status === "pending" ? "Pending review" : "Not approved"} color={post.status === "pending" ? "#8D6E00" : colors.error} />
          ) : null}
        </View>
        <AppText weight="semibold" style={{ fontSize: 15, lineHeight: 20 }} numberOfLines={2}>{post.title}</AppText>
        <AppText style={{ color: colors.muted, fontSize: 12, marginTop: 4 }} numberOfLines={1}>{byline}</AppText>
        {post.university ? (
          <AppText style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>{post.university.shortName}</AppText>
        ) : null}
      </View>
      <SaveButton post={post} size={20} />
    </Pressable>
  );
}

/** Date block + image + details (Events "Upcoming"). */
export function EventRow({ post }: { post: Post }) {
  const starts = post.startsAt ?? new Date().toISOString();
  return (
    <Pressable onPress={() => openPost(post)} style={styles.row}>
      <View style={{ width: 46, alignItems: "center" }}>
        <AppText weight="semibold" style={{ color: colors.orange, fontSize: 12 }}>{monthShort(starts)}</AppText>
        <AppText weight="bold" style={{ fontSize: 22, lineHeight: 26 }}>{dayOfMonth(starts)}</AppText>
      </View>
      <Picture uri={post.imageUrl} style={{ width: 80, height: 64, marginLeft: 4 }} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        {post.category ? <Tag label={post.category} style={{ marginBottom: 4 }} /> : null}
        <AppText weight="semibold" style={{ fontSize: 14, lineHeight: 19 }} numberOfLines={2}>{post.title}</AppText>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 3, gap: 4 }}>
          <Ionicons name="location-outline" size={13} color={colors.muted} />
          <AppText style={{ color: colors.muted, fontSize: 12, flex: 1 }} numberOfLines={1}>
            {post.university?.shortName ?? post.venue ?? "Nationwide"} · {formatTime(starts)}
          </AppText>
        </View>
      </View>
      <SaveButton post={post} size={20} />
    </Pressable>
  );
}

/** Opportunity card: organisation, title, deadline, amount (Opportunities mockup). */
export function OpportunityCard({ post, width }: { post: Post; width?: number }) {
  return (
    <Pressable onPress={() => openPost(post)} style={[styles.card, width ? { width } : null]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={styles.logo}>
          {post.organisationLogoUrl ? (
            <Image source={{ uri: post.organisationLogoUrl }} style={{ width: 36, height: 36 }} contentFit="contain" />
          ) : (
            <AppText weight="bold" style={{ color: colors.orange }}>{(post.organisation ?? "?")[0]}</AppText>
          )}
        </View>
        <AppText weight="medium" style={{ color: colors.muted, flex: 1 }} numberOfLines={1}>{post.organisation}</AppText>
        <SaveButton post={post} size={20} />
      </View>
      <AppText weight="semibold" style={{ fontSize: 16, lineHeight: 22, marginTop: 12 }} numberOfLines={2}>{post.title}</AppText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
        {post.kind ? <Tag label={post.kind} /> : null}
        {post.amount ? <Pill icon="trophy-outline" text={post.amount} /> : null}
        {post.winners ? <Pill icon="people-outline" text={`${post.winners} awards`} /> : null}
      </View>
      <AppText style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>
        {[daysLeft(post.deadline), post.location].filter(Boolean).join(" · ")}
      </AppText>
    </Pressable>
  );
}

function Pill({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>["name"]; text: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.surface, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
      <Ionicons name={icon} size={13} color={colors.text} />
      <AppText style={{ fontSize: 12 }}>{text}</AppText>
    </View>
  );
}

/** Marketplace grid card with price and Contact Seller. */
export function ListingCard({ post, width }: { post: Post; width: number }) {
  return (
    <Pressable onPress={() => openPost(post)} style={[styles.listing, { width }]}>
      <Picture uri={post.imageUrl} style={{ width: "100%", height: width * 0.75 }} rounded={0} />
      <View style={{ position: "absolute", top: 8, left: 8 }}>
        {post.kind ? <Tag label={post.kind} color={colors.orange} /> : null}
      </View>
      <View style={{ position: "absolute", top: 8, right: 8, backgroundColor: colors.white, borderRadius: 16, padding: 5 }}>
        <SaveButton post={post} size={18} />
      </View>
      <View style={{ padding: 10 }}>
        <AppText weight="semibold" numberOfLines={1}>{post.title}</AppText>
        <AppText weight="bold" style={{ color: colors.orange, fontSize: 16 }}>{formatPrice(post)}</AppText>
        <AppText style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
          {[post.location, post.university?.shortName].filter(Boolean).join(" · ")}
        </AppText>
      </View>
    </Pressable>
  );
}

const PLATFORM_ICON: Record<string, React.ComponentProps<typeof Ionicons>["name"]> = {
  youtube: "logo-youtube",
  tiktok: "logo-tiktok",
  spotify: "musical-notes",
};

/** Video / podcast thumbnail with play button and duration. */
export function MediaCard({ post, width }: { post: Post; width: number }) {
  return (
    <Pressable onPress={() => openPost(post)} style={{ width }}>
      <View style={{ width, height: width * 0.62, borderRadius: radius.tile, overflow: "hidden" }}>
        <Picture uri={post.imageUrl} style={StyleSheet.absoluteFill} rounded={0} />
        <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}>
          <View style={styles.play}>
            <Ionicons name={post.kind === "podcast" ? "headset" : "play"} size={20} color={colors.white} />
          </View>
        </View>
        {post.duration ? (
          <View style={styles.duration}>
            <AppText weight="medium" style={{ color: colors.white, fontSize: 11 }}>{post.duration}</AppText>
          </View>
        ) : null}
      </View>
      <AppText weight="semibold" style={{ marginTop: 6, fontSize: 13, lineHeight: 18 }} numberOfLines={2}>{post.title}</AppText>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        {post.platform && PLATFORM_ICON[post.platform] ? (
          <Ionicons name={PLATFORM_ICON[post.platform]} size={12} color={colors.muted} />
        ) : null}
        <AppText style={{ color: colors.muted, fontSize: 11 }}>{titleCase(post.platform ?? post.kind)}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginBottom: 10,
  },
  card: {
    padding: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    marginBottom: 12,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  listing: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    overflow: "hidden",
    marginBottom: 12,
  },
  play: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  duration: {
    position: "absolute",
    right: 6,
    bottom: 6,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
});
