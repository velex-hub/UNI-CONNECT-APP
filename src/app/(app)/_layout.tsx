import { Stack } from "expo-router";

import { Loading } from "@/components/ui";
import { useCampus } from "@/lib/campus";
import { useNotifications } from "@/lib/notifications";
import { colors } from "@/theme";

/** Signed-in area. Until a university is chosen, only the picker is reachable. */
export default function AppLayout() {
  const { ready, home } = useCampus();
  useNotifications();

  if (!ready) return <Loading />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="choose-university" />
      <Stack.Protected guard={!!home}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="post/[type]/[id]" />
        <Stack.Screen name="universities" options={{ presentation: "modal" }} />
        <Stack.Screen name="submit" options={{ presentation: "modal" }} />
        <Stack.Screen name="report/[id]" options={{ presentation: "modal" }} />
        <Stack.Screen name="articles" />
        <Stack.Screen name="media" />
        <Stack.Screen name="saved" />
        <Stack.Screen name="my-posts" />
      </Stack.Protected>
    </Stack>
  );
}
