import { Redirect, Stack } from "expo-router";

import { useSession } from "@/lib/auth";
import { colors } from "@/theme";

export default function AuthLayout() {
  const { isSignedIn } = useSession();
  // As soon as sign-in or sign-up finishes, leave these screens (index picks
  // the university picker or Home).
  if (isSignedIn) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
