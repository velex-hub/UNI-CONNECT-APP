import { router } from "expo-router";
import { View } from "react-native";

import { RowCard } from "@/components/cards";
import { AppText, BigTitle, Button, ListState, Screen, StackHeader } from "@/components/ui";
import { getMyPosts } from "@/lib/api/client";
import { useSession } from "@/lib/auth";
import { useResource } from "@/lib/use-resource";
import { colors, radius } from "@/theme";

export default function MyPostsScreen() {
  const { getToken } = useSession();
  const list = useResource("my-posts", () => getMyPosts(getToken));

  return (
    <Screen tabBar={false} header={<StackHeader />} onRefresh={list.refresh} refreshing={list.refreshing}>
      <BigTitle first="My" accent="Posts" />
      <View style={{ backgroundColor: colors.orangeSoft, borderRadius: radius.tile, padding: 12, marginBottom: 16 }}>
        <AppText style={{ fontSize: 13 }}>
          Posts are checked by your campus admin before they go live. Marketplace listings go live straight away.
        </AppText>
      </View>
      <ListState
        data={list.data}
        error={list.error}
        onRetry={list.refresh}
        empty={{ icon: "document-text-outline", title: "You haven't posted yet" }}
      >
        {(items) =>
          items.map((p) => (
            <View key={`${p.type}:${p.id}`}>
              <RowCard post={p} showSection />
              {p.status === "rejected" && p.rejectionReason ? (
                <AppText style={{ color: colors.error, fontSize: 12, marginTop: -6, marginBottom: 10, marginLeft: 8 }}>
                  Reason: {p.rejectionReason}
                </AppText>
              ) : null}
            </View>
          ))
        }
      </ListState>
      <Button title="Post something" icon="add" onPress={() => router.push("/submit")} style={{ marginTop: 16 }} />
    </Screen>
  );
}
