import { RowCard } from "@/components/cards";
import { BigTitle, ListState, Screen, StackHeader } from "@/components/ui";
import { useSaved } from "@/lib/saved";

export default function SavedScreen() {
  const { items } = useSaved();
  return (
    <Screen tabBar={false} header={<StackHeader />}>
      <BigTitle first="Your" accent="Saved" subtitle="News, events, opportunities and listings you bookmarked." />
      <ListState
        data={items}
        empty={{ icon: "bookmark-outline", title: "Nothing saved yet", message: "Tap the bookmark on anything to keep it here." }}
      >
        {(list) => list.map((p) => <RowCard key={`${p.type}:${p.id}`} post={p} showSection />)}
      </ListState>
    </Screen>
  );
}
