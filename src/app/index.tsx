import { Redirect } from "expo-router";

import { Loading } from "@/components/ui";
import { useSession } from "@/lib/auth";
import { useCampus } from "@/lib/campus";

/** Sends the user to sign-in, the university picker, or Home. */
export default function Index() {
  const { isLoaded, isSignedIn } = useSession();
  const { ready, home } = useCampus();

  if (!isLoaded) return <Loading />;
  if (!isSignedIn) return <Redirect href="/welcome" />;
  if (!ready) return <Loading />;
  if (!home) return <Redirect href="/choose-university" />;
  return <Redirect href="/home" />;
}
