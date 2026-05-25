import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/src/lib/supabase";
import { getMyMembership } from "./farms.api";
import type { ActiveMembership } from "./farms.types";

export function useActiveMembership() {
  const [membership, setMembership] = useState<ActiveMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const result = await getMyMembership();
      setMembership(result);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal memuat data membership.";

      setErrorMessage(message);
      setMembership(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      refresh();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refresh]);

  return {
    membership,
    loading,
    errorMessage,
    refresh,
  };
}