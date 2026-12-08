import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { Alert, Pressable, View } from "react-native";

import { AppText, Screen, type IconName } from "@/components/ui";
import { isDemoMode } from "@/lib/api/client";
import { authEnabled, useSession } from "@/lib/auth";
import { useCampus } from "@/lib/campus";
import { colors, radius } from "@/theme";

type Item = { icon: IconName; label: string; sublabel?: string; href: Href };

const SECTIONS: Item[] = [
  { icon: "newspaper-outline", label: "Articles", sublabel: "Stories written by students", href: "/articles" },
  { icon: "play-circle-outline", label: "Media", sublabel: "Videos, podcasts and campus stories", href: "/media" },
];

const MINE: Item[] = [
  { icon: "add-circle-outline", label: "Post something", sublabel: "News, an event, an article or a listing", href: "/submit" },
  { icon: "document-text-outline", label: "My posts", sublabel: "See what's pending or live", href: "/my-posts" },
  { icon: "bookmark-outline", label: "Saved", href: "/saved" },
  { icon: "school-outline", label: "Change my university", href: "/choose-university" },
];

export default function MoreScreen() {
  const { name, email, imageUrl, signOut } = useSession();
  const { home } = useCampus();

  const confirmSignOut = () =>
    Alert.alert("Sign out?", undefined, [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: () => void signOut() },
    ]);

  return (
    <Screen>
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 16, marginBottom: 8 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: colors.orange, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={{ width: 56, height: 56 }} />
          ) : (
            <AppText weight="bold" style={{ color: colors.white, fontSize: 22 }}>{(name || "S")[0]}</AppText>
          )}
        </View>
        <View style={{ marginLeft: 12, flex: 1 }}>
          <AppText weight="bold" style={{ fontSize: 18 }}>{name || "Student"}</AppText>
          <AppText style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
            {[home?.shortName, email].filter(Boolean).join(" · ")}
          </AppText>
        </View>
      </View>

      {!authEnabled || isDemoMode ? (
        <View style={{ backgroundColor: colors.orangeSoft, borderRadius: radius.tile, padding: 12, marginTop: 8 }}>
          <AppText style={{ fontSize: 12 }}>
            Demo mode: {!authEnabled ? "sign-in is off" : ""}
            {!authEnabled && isDemoMode ? " and " : ""}
            {isDemoMode ? "showing sample content" : ""}. Add the keys in .env to go live.
          </AppText>
        </View>
      ) : null}

      <Group title="Explore" items={SECTIONS} />
      <Group title="You" items={MINE} />

      {authEnabled ? (
        <Pressable onPress={confirmSignOut} style={{ marginTop: 24, alignItems: "center", padding: 12 }}>
          <AppText weight="semibold" style={{ color: colors.error }}>Sign out</AppText>
        </Pressable>
      ) : null}
    </Screen>
  );
}

function Group({ title, items }: { title: string; items: Item[] }) {
  return (
    <View style={{ marginTop: 20 }}>
      <AppText weight="semibold" style={{ color: colors.muted, marginBottom: 8 }}>{title}</AppText>
      <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, overflow: "hidden" }}>
        {items.map((item, i) => (
          <Pressable
            key={item.label}
            onPress={() => router.push(item.href)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              padding: 14,
              backgroundColor: pressed ? colors.surface : colors.white,
              borderTopWidth: i === 0 ? 0 : 1,
              borderTopColor: colors.border,
            })}
          >
            <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: colors.orangeSoft, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={item.icon} size={20} color={colors.orange} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText weight="semibold">{item.label}</AppText>
              {item.sublabel ? <AppText style={{ color: colors.muted, fontSize: 12 }}>{item.sublabel}</AppText> : null}
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.placeholder} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
