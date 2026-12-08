/**
 * In development, `EXPO_PUBLIC_API_URL` usually points at `http://localhost:3000`
 * (the dashboard on your PC). "localhost" inside a phone or emulator is the
 * device itself, so rewrite it to an address that reaches the PC:
 *
 * - Android emulator → 10.0.2.2 (the emulator's built-in alias for the host PC;
 *   works without `adb reverse`).
 * - Physical device  → the PC address the app already loads its code from
 *   (Expo's `hostUri`, e.g. "192.168.1.20:8081").
 *
 * Non-localhost URLs (staging/production) are returned unchanged.
 */
export function resolveDevApiUrl(
  url: string | undefined,
  env: { isAndroidEmulator: boolean; devServerHostUri?: string },
): string | undefined {
  if (!url || !__DEV__) return url;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") return url;

  if (env.isAndroidEmulator) {
    parsed.hostname = "10.0.2.2";
    return parsed.toString().replace(/\/$/, "");
  }

  const devHost = env.devServerHostUri?.split(":")[0];
  if (devHost && devHost !== "localhost" && devHost !== "127.0.0.1") {
    parsed.hostname = devHost;
    return parsed.toString().replace(/\/$/, "");
  }

  return url; // iOS simulator: localhost already reaches the PC
}
