import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { getMe, updateMe } from "@/lib/api/client";
import type { University } from "@/lib/api/types";
import { useSession } from "@/lib/auth";
import { readJson, writeJson } from "@/lib/storage";

/**
 * Which university the student belongs to ("home"), and which one they are
 * browsing right now ("viewing": their own campus, another one, or all of Kenya).
 */
type CampusState = {
  /** False until we know whether the student has chosen a university. */
  ready: boolean;
  home: University | null;
  /** null = all universities. */
  viewing: University | null;
  /** Value to send as the `university` filter. */
  filter: string;
  setHome: (u: University) => Promise<void>;
  setViewing: (u: University | null) => void;
};

const CampusContext = createContext<CampusState | null>(null);
const FILE = "campus.json";

type Stored = { home: University | null; viewing: University | null | "home" };

export function CampusProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, getToken } = useSession();
  const [stored, setStored] = useState<Stored>(() => readJson<Stored>(FILE, { home: null, viewing: "home" }));
  const [ready, setReady] = useState(stored.home !== null);

  const save = useCallback((next: Stored) => {
    setStored(next);
    writeJson(FILE, next);
  }, []);

  // After sign-in, the server knows the student's university (e.g. on a new phone).
  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;
    getMe(getToken)
      .then((me) => {
        if (cancelled) return;
        if (me.university) save({ home: me.university, viewing: stored.home ? stored.viewing : "home" });
        // Chosen on this phone before the account existed on the server: copy it up.
        else if (stored.home) void updateMe(getToken, { universityId: stored.home.id }).catch(() => {});
        setReady(true);
      })
      .catch(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn]);

  const setHome = useCallback(
    async (u: University) => {
      await updateMe(getToken, { universityId: u.id });
      save({ home: u, viewing: "home" });
      setReady(true);
    },
    [getToken, save],
  );

  const setViewing = useCallback(
    (u: University | null) => save({ ...stored, viewing: u && u.id === stored.home?.id ? "home" : u }),
    [save, stored],
  );

  const value = useMemo<CampusState>(() => {
    const viewing = stored.viewing === "home" ? stored.home : stored.viewing;
    return { ready, home: stored.home, viewing, filter: viewing?.id ?? "all", setHome, setViewing };
  }, [ready, stored, setHome, setViewing]);

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error("useCampus must be used inside CampusProvider");
  return ctx;
}
