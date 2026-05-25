import { useCallback, useEffect, useState } from "react";
import type { Tree } from "./trees.types";
import { getTreesByFarm, type TreeListMode } from "./trees.api";

export function useTrees(farmId?: string | null, mode: TreeListMode = "active") {
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrees = useCallback(
    async (fetchMode: "initial" | "refresh" = "initial") => {
      if (!farmId) {
        setTrees([]);
        setLoading(false);
        return;
      }

      try {
        if (fetchMode === "initial") {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        setError(null);
        const result = await getTreesByFarm({ farmId, mode });
        setTrees(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memuat data pohon.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [farmId, mode]
  );

  useEffect(() => {
    fetchTrees("initial");
  }, [fetchTrees]);

  return {
    trees,
    loading,
    refreshing,
    error,
    refetch: () => fetchTrees("refresh"),
  };
}
