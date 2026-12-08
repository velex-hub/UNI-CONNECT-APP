import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppText, Button } from "@/components/ui";
import { useGoogleSignIn } from "@/hooks/use-google-sign-in";
import { colors, gutter } from "@/theme";

export default function WelcomeScreen() {
  const [error, setError] = useState("");
  const google = useGoogleSignIn(setError);

  return (
    <View style={{ flex: 1, backgroundColor: colors.black }}>
      <View style={{ position: "absolute", right: -80, top: -60, width: 300, height: 300, borderRadius: 150, backgroundColor: colors.orange, opacity: 0.9 }} />
      <View style={{ position: "absolute", left: -100, bottom: 160, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.orange, opacity: 0.25 }} />
      <SafeAreaView style={{ flex: 1, paddingHorizontal: gutter, justifyContent: "space-between" }}>
        <View style={{ marginTop: 80 }}>
          <View style={{ width: 64, height: 64, borderRadius: 18, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="school" size={34} color={colors.white} />
          </View>
          <AppText weight="bold" style={{ color: colors.white, fontSize: 38, lineHeight: 46, marginTop: 24 }}>
            Your campus.{"\n"}
            <AppText weight="bold" style={{ color: colors.orange, fontSize: 38 }}>All in one place.</AppText>
          </AppText>
          <AppText style={{ color: "rgba(255,255,255,0.8)", fontSize: 15, marginTop: 12, lineHeight: 22 }}>
            News, events, opportunities, the student marketplace and more, from universities across Kenya.
          </AppText>
        </View>

        <View style={{ gap: 12, paddingBottom: 24 }}>
          {error ? <AppText style={{ color: "#FF9E80", textAlign: "center" }}>{error}</AppText> : null}
          <Button title="Continue with Google" icon="logo-google" onPress={google.signInWithGoogle} loading={google.isLoading} />
          <Button title="Sign in with email" variant="outline" onPress={() => router.push("/sign-in")} />
          <Button
            title="Create an account"
            variant="dark"
            onPress={() => router.push("/sign-up")}
            style={{ borderColor: "rgba(255,255,255,0.5)" }}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}
