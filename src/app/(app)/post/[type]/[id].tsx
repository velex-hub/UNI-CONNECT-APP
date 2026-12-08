import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Linking, Share, StyleSheet, View } from "react-native";

import { SaveButton } from "@/components/cards";
import { AppText, Button, ErrorNote, IconButton, Loading, Picture, Screen, StackHeader, Tag, type IconName } from "@/components/ui";
import { getPost } from "@/lib/api/client";
import type { Post, PostType } from "@/lib/api/types";
import { SECTION_LABEL, daysLeft, formatDate, formatPrice, formatTime, timeAgo, titleCase } from "@/lib/format";
import { useResource } from "@/lib/use-resource";
import { colors, radius } from "@/theme";

/** One detail page for every section; what it shows depends on the post type. */
export default function PostScreen() {
  const { type, id } = useLocalSearchParams<{ type: PostType; id: string }>();
  const { data: post, error, refresh } = useResource(`post:${type}:${id}`, () => getPost(type, id));

  const share = () => post && void Share.share({ message: `${post.title} — on Campus Connect` });

  return (
    <Screen
      tabBar={false}
      header={
        <StackHeader
          title={SECTION_LABEL[type] ?? ""}
          right={post ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <SaveButton post={post} />
              <IconButton icon="share-outline" label="Share" onPress={share} />
            </View>
          ) : null}
        />
      }
    >
      {error && !post ? <ErrorNote error={error} onRetry={refresh} /> : !post ? <Loading /> : <Body post={post} />}
    </Screen>
  );
}

function Body({ post }: { post: Post }) {
  const heroHeight = post.type === "listings" ? 300 : 220;
  return (
    <View>
      {post.imageUrl ? <Picture uri={post.imageUrl} style={{ height: heroHeight, marginTop: 4 }} rounded={radius.card} /> : null}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
        {post.category ? <Tag label={titleCase(post.category)} /> : null}
        {post.kind ? <Tag label={titleCase(post.kind)} color={colors.black} /> : null}
        {post.university ? <Tag label={post.university.shortName} color={colors.muted} /> : <Tag label="Nationwide" color={colors.muted} />}
      </View>

      <AppText weight="bold" style={{ fontSize: 24, lineHeight: 32, marginTop: 10 }}>{post.title}</AppText>

      {post.type === "listings" ? (
        <AppText weight="bold" style={{ fontSize: 22, color: colors.orange, marginTop: 4 }}>{formatPrice(post)}</AppText>
      ) : null}

      <Byline post={post} />
      <Facts post={post} />

      {post.summary ? <AppText weight="medium" style={{ fontSize: 16, lineHeight: 24, marginTop: 16 }}>{post.summary}</AppText> : null}
      {post.body ? <AppText style={{ fontSize: 15, lineHeight: 25, marginTop: 12, color: "#333" }}>{post.body}</AppText> : null}

      <Actions post={post} />
    </View>
  );
}

function Byline({ post }: { post: Post }) {
  if (post.type === "events" || post.type === "opportunities" || post.type === "listings") return null;
  const who = post.authorName ? `By ${post.authorName}${post.authorYear ? `, ${post.authorYear}` : ""}` : "";
  const line = [who, timeAgo(post.publishedAt)].filter(Boolean).join(" · ");
  return line ? <AppText style={{ color: colors.muted, marginTop: 6 }}>{line}</AppText> : null;
}

function Fact({ icon, label, value }: { icon: IconName; label: string; value?: string | number | null }) {
  if (value == null || value === "") return null;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 8 }}>
      <View style={styles.factIcon}>
        <Ionicons name={icon} size={18} color={colors.orange} />
      </View>
      <View style={{ marginLeft: 12, flex: 1 }}>
        <AppText style={{ color: colors.muted, fontSize: 12 }}>{label}</AppText>
        <AppText weight="semibold">{String(value)}</AppText>
      </View>
    </View>
  );
}

function Facts({ post }: { post: Post }) {
  switch (post.type) {
    case "events":
      return (
        <View style={styles.facts}>
          <Fact icon="calendar-outline" label="Date" value={formatDate(post.startsAt)} />
          <Fact icon="time-outline" label="Time" value={[formatTime(post.startsAt), formatTime(post.endsAt)].filter(Boolean).join(" – ")} />
          <Fact icon="location-outline" label="Venue" value={post.venue} />
        </View>
      );
    case "opportunities":
      return (
        <View style={styles.facts}>
          <Fact icon="business-outline" label="Organisation" value={post.organisation} />
          <Fact icon="hourglass-outline" label="Deadline" value={post.deadline ? `${formatDate(post.deadline)} (${daysLeft(post.deadline)})` : null} />
          <Fact icon="trophy-outline" label="Value" value={post.amount} />
          <Fact icon="people-outline" label="Awards / openings" value={post.winners} />
          <Fact icon="location-outline" label="Location" value={post.location} />
        </View>
      );
    case "listings":
      return (
        <View style={styles.facts}>
          <Fact icon="location-outline" label="Location" value={post.location} />
          <Fact icon="person-outline" label="Seller" value={post.authorName} />
        </View>
      );
    case "media-items":
      return (
        <View style={styles.facts}>
          <Fact icon="play-circle-outline" label="Platform" value={titleCase(post.platform)} />
          <Fact icon="time-outline" label="Length" value={post.duration} />
        </View>
      );
    default:
      return null;
  }
}

const openLink = (url?: string) => url && void WebBrowser.openBrowserAsync(url);

function Actions({ post }: { post: Post }) {
  const gap = { marginTop: 10 };
  switch (post.type) {
    case "events":
      return post.registerUrl ? <View style={{ marginTop: 24 }}><Button title="Register" icon="open-outline" onPress={() => openLink(post.registerUrl)} /></View> : null;
    case "opportunities":
      return post.applyUrl ? <View style={{ marginTop: 24 }}><Button title="Apply now" icon="open-outline" onPress={() => openLink(post.applyUrl)} /></View> : null;
    case "media-items":
      return post.url ? (
        <View style={{ marginTop: 24 }}>
          <Button title={post.kind === "podcast" ? "Listen now" : "Watch now"} icon="play" onPress={() => openLink(post.url)} />
        </View>
      ) : null;
    case "listings": {
      const phone = post.contactPhone?.replace(/[^\d+]/g, "");
      return (
        <View style={{ marginTop: 24 }}>
          {phone && post.whatsapp ? (
            <Button
              title="Chat on WhatsApp"
              icon="logo-whatsapp"
              onPress={() =>
                void Linking.openURL(
                  `https://wa.me/${phone.replace(/^\+/, "")}?text=${encodeURIComponent(`Hi, I saw "${post.title}" on Campus Connect.`)}`,
                )
              }
            />
          ) : null}
          {phone ? <Button title="Call seller" icon="call-outline" variant="outline" onPress={() => void Linking.openURL(`tel:${phone}`)} style={gap} /> : null}
          <View style={[styles.safety, gap]}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.orange} />
            <AppText style={{ flex: 1, fontSize: 12, marginLeft: 8 }}>
              Meet in a public place on campus and never pay before you see the item.
            </AppText>
          </View>
          <Button
            title="Report this listing"
            icon="flag-outline"
            variant="outline"
            onPress={() => router.push({ pathname: "/report/[id]", params: { id: post.id } })}
            style={gap}
          />
        </View>
      );
    }
    default:
      return null;
  }
}

const styles = StyleSheet.create({
  facts: {
    marginTop: 16,
    padding: 8,
    paddingHorizontal: 12,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  factIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.orangeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  safety: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: radius.tile,
    backgroundColor: colors.orangeSoft,
  },
});
