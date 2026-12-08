import { router } from "expo-router";

import { AppText, Screen, StackHeader } from "@/components/ui";
import { UniversityList } from "@/components/university-list";
import { useCampus } from "@/lib/campus";
import { colors } from "@/theme";

/** Switch which campus you're browsing (your own, another, or all of Kenya). */
export default function UniversitiesScreen() {
  const { viewing, setViewing, home } = useCampus();
  return (
    <Screen tabBar={false} header={<StackHeader title="Choose a university" />}>
      <AppText style={{ color: colors.muted, marginBottom: 16 }}>
        Your university: <AppText weight="semibold">{home?.name}</AppText>
      </AppText>
      <UniversityList
        allOption
        selectedId={viewing ? viewing.id : null}
        onSelect={(u) => {
          setViewing(u);
          router.back();
        }}
      />
    </Screen>
  );
}
