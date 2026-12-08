import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect } from "react";
import { Platform } from "react-native";

import { isDemoMode, registerPushToken } from "@/lib/api/client";
import { useSession } from "@/lib/auth";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function getExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  if (!projectId) return null; // set once the app is linked to Expo (eas init)

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("updates", {
      name: "Updates",
      // eslint-disable-next-line import/namespace -- re-exported enum the lint rule cannot follow
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const { status: existing } = await Notifications.getPermissionsAsync();
  const status = existing === "granted" ? existing : (await Notifications.requestPermissionsAsync()).status;
  if (status !== "granted") return null;
  return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
}

/**
 * Registers this phone for "your post was approved" notifications, and opens
 * the post when a notification is tapped. Mounted once in the signed-in area.
 */
export function useNotifications() {
  const { isSignedIn, getToken } = useSession();

  useEffect(() => {
    if (!isSignedIn || isDemoMode) return;
    getExpoPushToken()
      .then((token) => (token ? registerPushToken(getToken, token) : null))
      .catch(() => {});
  }, [isSignedIn, getToken]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { type?: string; id?: string };
      if (data?.type && data?.id) router.push(`/post/${data.type}/${data.id}` as never);
      else router.push("/my-posts");
    });
    return () => sub.remove();
  }, []);
}
