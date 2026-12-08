import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { AppText } from "@/components/ui";
import { useSession } from "@/lib/auth";
import { colors } from "@/theme";

/**
 * Return address for "Continue with Google" (campusconnect://sso-callback).
 * Clerk activates the session itself; we wait for it, then continue.
 */
export default function SsoCallbackScreen() {
  const { isLoaded, isSignedIn } = useSession();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 10_000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoaded && isSignedIn) return <Redirect href="/" />;
  if (timedOut) return <Redirect href="/welcome" />;

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16, backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.orange} size="large" />
      <AppText weight="medium" style={{ color: colors.muted }}>Signing you in…</AppText>
    </View>
  );
}
