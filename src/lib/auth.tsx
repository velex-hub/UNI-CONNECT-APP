import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import type { ReactNode } from "react";

import type { TokenGetter } from "@/lib/api/client";

/**
 * Sign-in wrapper.
 *
 * With EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY set, real Clerk sign-in is used.
 * Without it (while building), the app runs signed in as a demo student so
 * every screen can be tried.
 */
const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

export const authEnabled = Boolean(publishableKey);

export type Session = {
  isLoaded: boolean;
  isSignedIn: boolean;
  getToken: TokenGetter;
  signOut: () => Promise<void>;
  name: string;
  email: string | null;
  imageUrl: string | null;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  if (!publishableKey) return <>{children}</>;
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      {children}
    </ClerkProvider>
  );
}

function useClerkSession(): Session {
  const { isLoaded, isSignedIn, getToken, signOut } = useAuth();
  const { user } = useUser();
  return {
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    getToken: () => getToken(),
    signOut: () => signOut(),
    name: user?.firstName ?? user?.fullName ?? "",
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    imageUrl: user?.imageUrl ?? null,
  };
}

const demoSession: Session = {
  isLoaded: true,
  isSignedIn: true,
  getToken: async () => null,
  signOut: async () => {},
  name: "Demo",
  email: null,
  imageUrl: null,
};

function useDemoSession(): Session {
  return demoSession;
}

/** The current user's session. The choice of hook is fixed for the whole build. */
export const useSession: () => Session = authEnabled ? useClerkSession : useDemoSession;
