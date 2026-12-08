import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Loads data for a screen, with a shared in-memory cache so revisiting a screen
 * is instant. Data older than STALE_MS is quietly refreshed when the screen
 * comes back into view. `refresh()` is for pull-to-refresh.
 */
const STALE_MS = 30_000;
const cache = new Map<string, { value: unknown; at: number }>();

/** Forget cached data whose key starts with `prefix` (e.g. after posting). */
export function invalidate(prefix: string) {
  for (const key of cache.keys()) if (key.startsWith(prefix)) cache.delete(key);
}

type Loaded<T> = { key: string; value?: T; error?: Error };

export function useResource<T>(key: string | null, fetcher: () => Promise<T>) {
  // Results are tagged with their key, so a changed key never shows stale data.
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const fetcherRef = useRef(fetcher);
  const keyRef = useRef(key);
  useEffect(() => {
    fetcherRef.current = fetcher;
    keyRef.current = key;
  });

  const load = useCallback(async (force: boolean) => {
    const k = keyRef.current;
    if (!k) return;
    const cached = cache.get(k);
    if (!force && cached && Date.now() - cached.at < STALE_MS) return;
    try {
      const value = await fetcherRef.current();
      cache.set(k, { value, at: Date.now() });
      if (keyRef.current === k) setLoaded({ key: k, value });
    } catch (e) {
      if (keyRef.current === k) setLoaded({ key: k, error: e instanceof Error ? e : new Error(String(e)) });
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [key, load]);

  useFocusEffect(
    useCallback(() => {
      void load(false);
    }, [load]),
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  }, [load]);

  const mine = loaded && loaded.key === key ? loaded : null;
  const data = (mine?.value ?? (key ? cache.get(key)?.value : undefined)) as T | undefined;
  const error = mine?.error;
  return { data, error, isLoading: data === undefined && !error, refreshing, refresh };
}
