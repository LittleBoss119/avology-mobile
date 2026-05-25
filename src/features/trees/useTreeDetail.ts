import { useCallback, useEffect, useState } from "react";
import type { Tree } from "./trees.types";
import { getTreeById } from "./trees.api";

export function useTreeDetail(params: {
  farmId?: string | null;
  treeId?: string | null;
  includeArchived?: boolean;
}) {
  const { farmId, treeId, includeArchived = false } = params;

  const [tree, setTree] = useState<Tree | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTree = useCallback(
    async (mode: "initial" | "refresh" | "silent" = "initial") => {
      if (!farmId || !treeId) {
        setTree(null);
        setLoading(false);
        return;
      }

      try {
        if (mode === "initial") {
          setLoading(true);
        }

        if (mode === "refresh") {
          setRefreshing(true);
        }

        setError(null);

        const result = await getTreeById({ farmId, treeId, includeArchived });
        setTree(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat detail pohon.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [farmId, treeId, includeArchived]
  );

  useEffect(() => {
    fetchTree("initial");
  }, [fetchTree]);

  const refetch = useCallback(() => fetchTree("refresh"), [fetchTree]);
  const refetchSilently = useCallback(() => fetchTree("silent"), [fetchTree]);

  return {
    tree,
    loading,
    refreshing,
    error,
    refetch,
    refetchSilently,
  };
}
