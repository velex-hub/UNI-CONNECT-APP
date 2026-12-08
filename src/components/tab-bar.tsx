import { Ionicons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText, type IconName } from "@/components/ui";
import { colors } from "@/theme";

const TABS: { name: string; label: string; icon: IconName; activeIcon: IconName }[] = [
  { name: "home", label: "Home", icon: "home-outline", activeIcon: "home" },
  { name: "marketplace", label: "Marketplace", icon: "storefront-outline", activeIcon: "storefront" },
  { name: "events", label: "Events", icon: "calendar-outline", activeIcon: "calendar" },
  { name: "opportunities", label: "Opportunities", icon: "briefcase-outline", activeIcon: "briefcase" },
  { name: "more", label: "More", icon: "ellipsis-horizontal", activeIcon: "ellipsis-horizontal" },
];

/**
 * White bar with orange active tab and underline (Marketplace mockup).
 * SDK 58's JS tabs pass `emitter` + `navigateToTab` instead of `navigation`.
 */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const activeName = state.routes[state.index]?.name;

  return (
    <View
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
        backgroundColor: colors.white,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        flexDirection: "row",
      }}
    >
      {TABS.map((tab) => {
        const route = state.routes.find((r) => r.name === tab.name);
        if (!route) return null;
        const focused = activeName === tab.name;
        const color = focused ? colors.orange : colors.muted;

        const onPress = () => {
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={tab.name}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: focused }}
            style={{ flex: 1, alignItems: "center" }}
          >
            <Ionicons name={focused ? tab.activeIcon : tab.icon} size={24} color={color} />
            <AppText weight={focused ? "semibold" : "regular"} style={{ color, fontSize: 11, marginTop: 2 }} numberOfLines={1}>
              {tab.label}
            </AppText>
            <View style={{ height: 3, width: 32, borderRadius: 2, marginTop: 4, backgroundColor: focused ? colors.orange : "transparent" }} />
          </Pressable>
        );
      })}
    </View>
  );
}
