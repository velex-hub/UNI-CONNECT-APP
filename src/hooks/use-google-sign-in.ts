import { useSSO } from "@clerk/expo/experimental";
import { useState } from "react";

/** "Continue with Google" via Clerk. The session activates automatically. */
export function useGoogleSignIn(onError: (message: string) => void) {
  const { startSSOFlow } = useSSO();
  const [isLoading, setIsLoading] = useState(false);

  const signInWithGoogle = async () => {
    setIsLoading(true);
    try {
      const { createdSessionId, authSessionResult } = await startSSOFlow({ strategy: "oauth_google" });
      if (authSessionResult?.type === "success" && !createdSessionId) {
        onError("Google sign-in did not complete. Please try again.");
      }
    } catch (error) {
      onError(error instanceof Error ? error.message : "Unable to start Google sign-in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return { signInWithGoogle, isLoading };
}
