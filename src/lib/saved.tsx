import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import type { Post } from "@/lib/api/types";
import { readJson, writeJson } from "@/lib/storage";

/**
 * Saved (bookmarked) posts from any section, kept on the phone. A copy of each
 * post is stored so the Saved screen works offline and needs no extra calls.
 */
type SavedState = {
  items: Post[];
  isSaved: (post: Pick<Post, "type" | "id">) => boolean;
  toggle: (post: Post) => void;
};

const SavedContext = createContext<SavedState | null>(null);
const FILE = "saved.json";
const keyOf = (p: Pick<Post, "type" | "id">) => `${p.type}:${p.id}`;

export function SavedProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Post[]>(() => readJson<Post[]>(FILE, []));

  const toggle = useCallback((post: Post) => {
    setItems((current) => {
      const exists = current.some((p) => keyOf(p) === keyOf(post));
      const next = exists ? current.filter((p) => keyOf(p) !== keyOf(post)) : [post, ...current];
      writeJson(FILE, next);
      return next;
    });
  }, []);

  const value = useMemo<SavedState>(() => {
    const keys = new Set(items.map(keyOf));
    return { items, isSaved: (p) => keys.has(keyOf(p)), toggle };
  }, [items, toggle]);

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside SavedProvider");
  return ctx;
}
