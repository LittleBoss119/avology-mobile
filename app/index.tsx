import { useEffect } from "react";
import { router } from "expo-router";
import { LoadingState } from "@/src/components/ui/Basic";
import {
  getHomeRouteByMembership,
  getMyMembership,
} from "@/src/features/farms/farms.api";
import { supabase } from "@/src/lib/supabase";

export default function IndexScreen() {
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (!session) {
        router.replace("/(auth)/login" as never);
        return;
      }

      const membership = await getMyMembership();

      if (!mounted) return;

      router.replace(getHomeRouteByMembership(membership) as never);
    }

    checkSession();

    return () => {
      mounted = false;
    };
  }, []);

  return <LoadingState text="Memeriksa sesi dan relasi kebun..." />;
}