import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import type { ComponentProps, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useCampus } from "@/lib/campus";
import { colors, fonts, gutter, radius, tagColors } from "@/theme";

export type IconName = ComponentProps<typeof Ionicons>["name"];

/** Space to leave under scroll content so the tab bar doesn't cover it. */
export const TAB_BAR_SPACE = 96;

// ── Text ───────────────────────────────────────────────────────────────────

type Weight = keyof typeof fonts;

export function AppText({ weight = "regular", style, ...props }: TextProps & { weight?: Weight }) {
  return <Text {...props} style={[{ fontFamily: fonts[weight], color: colors.text, fontSize: 14 }, style]} />;
}

/** "Campus <orange>Events</orange>" heading from the mockups. */
export function BigTitle({ first, accent, subtitle }: { first: string; accent: string; subtitle?: string }) {
  return (
    <View style={{ marginTop: 8, marginBottom: 16 }}>
      <AppText weight="bold" style={{ fontSize: 28, lineHeight: 36 }}>
        {first} <AppText weight="bold" style={{ fontSize: 28, color: colors.orange }}>{accent}</AppText>
      </AppText>
      {subtitle ? <AppText style={{ color: colors.muted, marginTop: 2 }}>{subtitle}</AppText> : null}
    </View>
  );
}

// ── Layout ─────────────────────────────────────────────────────────────────

/** A tab or stack page: safe area + scroll + optional pull-to-refresh. */
export function Screen({
  children,
  onRefresh,
  refreshing = false,
  tabBar = true,
  padded = true,
  header,
}: {
  children: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  tabBar?: boolean;
  padded?: boolean;
  header?: ReactNode;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "left", "right"]}>
      {header}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: padded ? gutter : 0,
          paddingBottom: tabBar ? TAB_BAR_SPACE + 16 : 40,
        }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.orange} /> : undefined
        }
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Logo row used at the top of each tab (logo left, Post + profile right). */
export function BrandBar() {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingTop: 8 }}>
      <View style={styles.logoMark}>
        <Ionicons name="school" size={20} color={colors.white} />
      </View>
      <View style={{ marginLeft: 8, flex: 1 }}>
        <AppText weight="bold" style={{ fontSize: 16, lineHeight: 18 }}>Campus</AppText>
        <AppText weight="bold" style={{ fontSize: 16, lineHeight: 18, color: colors.orange }}>Connect</AppText>
      </View>
      <IconButton icon="add" label="Post something" onPress={() => router.push("/submit")} filled />
      <IconButton icon="bookmark-outline" label="Saved" onPress={() => router.push("/saved")} />
    </View>
  );
}

/** Back arrow + title for pushed pages. */
export function StackHeader({ title, right, onBack }: { title?: string; right?: ReactNode; onBack?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: gutter, paddingVertical: 8, gap: 8 }}>
      <IconButton
        icon="arrow-back"
        label="Back"
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))}
      />
      <AppText weight="semibold" style={{ fontSize: 18, flex: 1 }} numberOfLines={1}>
        {title}
      </AppText>
      {right}
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 24, marginBottom: 12 }}>
      <View style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: colors.orange, marginRight: 10 }} />
      <AppText weight="bold" style={{ fontSize: 19, flex: 1 }}>{title}</AppText>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <AppText weight="semibold" style={{ color: colors.orange }}>{action} →</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

// ── Controls ───────────────────────────────────────────────────────────────

export function IconButton({
  icon,
  label,
  onPress,
  filled = false,
  color,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  filled?: boolean;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[styles.iconButton, filled && { backgroundColor: colors.orange, borderColor: colors.orange }]}
    >
      <Ionicons name={icon} size={22} color={filled ? colors.white : (color ?? colors.text)} />
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "dark";
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = variant === "primary" ? colors.orange : variant === "dark" ? colors.black : colors.white;
  const fg = variant === "outline" ? colors.orange : colors.white;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === "outline" ? colors.orange : bg },
        (pressed || disabled) && { opacity: 0.7 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
          <AppText weight="semibold" style={{ color: fg, fontSize: 15 }}>{title}</AppText>
        </>
      )}
    </Pressable>
  );
}

export function SearchBar({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.search}>
      <Ionicons name="search" size={20} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        style={{ flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.text, paddingVertical: 0 }}
        returnKeyType="search"
        autoCorrect={false}
      />
      {value ? (
        <Pressable onPress={() => onChangeText("")} hitSlop={8} accessibilityLabel="Clear search">
          <Ionicons name="close-circle" size={18} color={colors.placeholder} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function TextField({
  label,
  hint,
  style,
  ...props
}: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <AppText weight="medium" style={{ marginBottom: 6 }}>{label}</AppText>
      <TextInput
        placeholderTextColor={colors.placeholder}
        {...props}
        style={[styles.input, props.multiline && { minHeight: 110, textAlignVertical: "top" }, style]}
      />
      {hint ? <AppText style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{hint}</AppText> : null}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.chip, active && { backgroundColor: colors.orange, borderColor: colors.orange }]}
    >
      <AppText weight="medium" style={{ color: active ? colors.white : colors.text, fontSize: 13 }}>{label}</AppText>
    </Pressable>
  );
}

/** Horizontal row of filter chips. `value` "" = All. */
export function ChipRow({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
      <Chip label="All" active={value === ""} onPress={() => onChange("")} />
      {options.map((o) => (
        <Chip key={o.value} label={o.label} active={value === o.value} onPress={() => onChange(o.value)} />
      ))}
    </ScrollView>
  );
}

/** Soft-orange tile with an icon (Products / Services / Scholarships…). */
export function CategoryTile({
  icon,
  label,
  sublabel,
  active,
  onPress,
}: {
  icon: IconName;
  label: string;
  sublabel?: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      style={[styles.tile, active && { borderColor: colors.orange, backgroundColor: "#FFE2CC" }]}
    >
      <Ionicons name={icon} size={26} color={colors.orange} />
      <AppText weight="semibold" style={{ marginTop: 6, fontSize: 13 }} numberOfLines={1}>{label}</AppText>
      {sublabel ? <AppText style={{ color: colors.muted, fontSize: 11 }} numberOfLines={1}>{sublabel}</AppText> : null}
    </Pressable>
  );
}

/** Small coloured category label. */
export function Tag({ label, color, style }: { label: string; color?: string; style?: StyleProp<ViewStyle> }) {
  const bg = color ?? tagColors[label.toLowerCase()] ?? colors.orange;
  return (
    <View style={[{ alignSelf: "flex-start", backgroundColor: bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }, style]}>
      <AppText weight="semibold" style={{ color: colors.white, fontSize: 10, letterSpacing: 0.5 }}>
        {label.toUpperCase()}
      </AppText>
    </View>
  );
}

/** "Choose your university" bar from the Marketplace mockup. */
export function CampusSwitcher() {
  const { viewing } = useCampus();
  return (
    <Pressable onPress={() => router.push("/universities")} style={styles.campus} accessibilityRole="button">
      <Ionicons name="school" size={24} color={colors.black} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <AppText style={{ color: colors.muted, fontSize: 12 }}>Showing</AppText>
        <AppText weight="semibold" numberOfLines={1}>
          {viewing ? viewing.name : "All Kenyan universities"}
        </AppText>
      </View>
      <AppText weight="medium" style={{ color: colors.orange, fontSize: 13 }}>Change</AppText>
      <Ionicons name="chevron-down" size={18} color={colors.orange} />
    </Pressable>
  );
}

export function Picture({
  uri,
  style,
  rounded = radius.tile,
}: {
  uri?: string | null;
  style: StyleProp<ViewStyle>;
  rounded?: number;
}) {
  return (
    <View style={[{ backgroundColor: colors.orangeSoft, borderRadius: rounded, overflow: "hidden" }, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      ) : (
        <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center" }]}>
          <Ionicons name="image-outline" size={28} color={colors.orange} />
        </View>
      )}
    </View>
  );
}

// ── States ─────────────────────────────────────────────────────────────────

export function Loading() {
  return (
    <View style={{ paddingVertical: 40, alignItems: "center" }}>
      <ActivityIndicator color={colors.orange} />
    </View>
  );
}

export function Empty({ icon = "file-tray-outline", title, message }: { icon?: IconName; title: string; message?: string }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: 36, paddingHorizontal: 16 }}>
      <Ionicons name={icon} size={40} color={colors.orange} />
      <AppText weight="semibold" style={{ fontSize: 16, marginTop: 10, textAlign: "center" }}>{title}</AppText>
      {message ? <AppText style={{ color: colors.muted, marginTop: 4, textAlign: "center" }}>{message}</AppText> : null}
    </View>
  );
}

export function ErrorNote({ error, onRetry }: { error?: Error; onRetry?: () => void }) {
  if (!error) return null;
  return (
    <View style={{ alignItems: "center", paddingVertical: 24 }}>
      <AppText style={{ color: colors.error, textAlign: "center" }}>{error.message}</AppText>
      {onRetry ? <Button title="Try again" variant="outline" onPress={onRetry} style={{ marginTop: 12 }} /> : null}
    </View>
  );
}

/** Loading / error / empty handling for a list. */
export function ListState<T>({
  data,
  error,
  onRetry,
  empty,
  children,
}: {
  data: T[] | undefined;
  error?: Error;
  onRetry?: () => void;
  empty: { title: string; message?: string; icon?: IconName };
  children: (items: T[]) => ReactNode;
}) {
  if (error && !data) return <ErrorNote error={error} onRetry={onRetry} />;
  if (!data) return <Loading />;
  if (data.length === 0) return <Empty {...empty} />;
  return <>{children(data)}</>;
}

export const textStyles = StyleSheet.create({
  muted: { color: colors.muted, fontSize: 12 } as TextStyle,
});

const styles = StyleSheet.create({
  logoMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.orange,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    backgroundColor: colors.white,
  },
  button: {
    height: 50,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 50,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.tile,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  tile: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: radius.card,
    backgroundColor: colors.orangeSoft,
    borderWidth: 1.5,
    borderColor: colors.orangeSoft,
  },
  campus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    marginTop: 14,
  },
});
