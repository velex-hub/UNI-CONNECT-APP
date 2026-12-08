import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AppText, Button, Screen, StackHeader } from "@/components/ui";
import { UniversityList } from "@/components/university-list";
import type { University } from "@/lib/api/types";
import { useCampus } from "@/lib/campus";
import { colors } from "@/theme";

/** First step after signing up: pick your university. */
export default function ChooseUniversityScreen() {
  const { home, setHome } = useCampus();
  const [picked, setPicked] = useState<University | null>(home);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    if (!picked) return;
    setSaving(true);
    setError("");
    try {
      await setHome(picked);
      router.replace("/home");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save. Please try again.");
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Screen tabBar={false} header={home ? <StackHeader /> : undefined}>
        <AppText weight="bold" style={{ fontSize: 28, marginTop: 24 }}>
          Which is <AppText weight="bold" style={{ fontSize: 28, color: colors.orange }}>your</AppText> university?
        </AppText>
        <AppText style={{ color: colors.muted, marginBottom: 20 }}>
          We’ll show your campus first. You can still browse every university.
        </AppText>
        <UniversityList selectedId={picked?.id} onSelect={(u) => u && setPicked(u)} />
        <View style={{ height: 90 }} />
      </Screen>
      <View style={{ position: "absolute", left: 20, right: 20, bottom: 28 }}>
        {error ? <AppText style={{ color: colors.error, marginBottom: 8, textAlign: "center" }}>{error}</AppText> : null}
        <Button title={picked ? `Continue with ${picked.shortName}` : "Choose a university"} onPress={save} disabled={!picked} loading={saving} />
      </View>
    </View>
  );
}
