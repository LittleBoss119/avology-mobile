import { useCallback, useState } from "react";
import { Alert } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { CareSopListScreen } from "@/src/components/sops/CareSopListScreen";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import {
  deleteCareSop,
  getCareSops,
} from "@/src/features/sops/careSops.api";
import type { CareSop } from "@/src/features/sops/careSops.types";

export default function OwnerCareSopListRoute() {
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;

  const [sops, setSops] = useState<CareSop[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadSops = useCallback(async (mode: "initial" | "refresh" = "initial") => {
    if (!farmId) {
      setSops([]);
      setLoading(false);
      return;
    }

    try {
      if (mode === "initial") setLoading(true);
      if (mode === "refresh") setRefreshing(true);
      setError("");
      const result = await getCareSops(farmId);
      setSops(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat SOP perawatan.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [farmId]);

  useFocusEffect(
    useCallback(() => {
      loadSops("initial");
    }, [loadSops])
  );

  function handleDelete(sop: CareSop) {
    if (!farmId) return;

    Alert.alert(
      "Hapus SOP?",
      `SOP "${sop.name}" akan diarsipkan dan tidak muncul lagi di pilihan template jadwal. Jadwal lama yang sudah memakai SOP ini tetap aman.`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCareSop({ farmId, sopId: sop.id });
              await loadSops("refresh");
              Alert.alert("Berhasil", "SOP berhasil dihapus.");
            } catch (err) {
              Alert.alert("Gagal", err instanceof Error ? err.message : "Gagal menghapus SOP.");
            }
          },
        },
      ]
    );
  }

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat SOP perawatan..." />;
  }

  if (errorMessage || error) {
    return (
      <ErrorState
        title="Gagal memuat SOP"
        message={errorMessage || error}
        actionLabel="Coba Lagi"
        onAction={errorMessage ? refresh : () => loadSops("refresh")}
      />
    );
  }

  return (
    <ScreenContainer scroll={false} contentStyle={{ padding: 0, backgroundColor: "#F8FAFC" }}>
      <CareSopListScreen
        sops={sops}
        farmName={membership?.farm_name}
        refreshing={refreshing}
        onRefresh={() => loadSops("refresh")}
        onAddPress={() => router.push("/(owner)/sops/new" as never)}
        onEditPress={(sop) => router.push(`/(owner)/sops/${sop.id}/edit` as never)}
        onDeletePress={handleDelete}
      />
    </ScreenContainer>
  );
}
