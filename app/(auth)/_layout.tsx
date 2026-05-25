import { useEffect } from "react";
import { Stack, router } from "expo-router";
import { LoadingScreen } from "../../src/components/ui/LoadingScreen";
import { useSession } from "../../src/features/auth/useSession";
import { useActiveMembership } from "../../src/features/farms/useActiveMembership";
import { resolveRedirectRoute, ROUTES } from "../../src/features/auth/redirect";

export default function AuthLayout() {
  const { session, user, loading: sessionLoading } = useSession();
  const { membership, loading: membershipLoading } = useActiveMembership(user?.id);

  const isChecking = sessionLoading || Boolean(session && membershipLoading);

  useEffect(() => {
    if (isChecking) return;

    if (session) {
      const nextRoute = resolveRedirectRoute({ session, membership });

      if (nextRoute !== ROUTES.authLogin) {
        router.replace(nextRoute);
      }
    }
  }, [isChecking, session, membership]);

  if (isChecking || session) {
    return <LoadingScreen />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}