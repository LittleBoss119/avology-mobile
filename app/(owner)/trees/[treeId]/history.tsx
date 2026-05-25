import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { AppButton } from "@/src/components/ui/AppButton";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { TreeHistoryTimeline } from "@/src/components/trees/TreeHistoryTimeline";
import { getTreeHistoryEvents, type TreeHistoryEvent } from "@/src/features/trees/treeHistory.api";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function OwnerTreeHistoryScreen() {
  const params = useLocalSearchParams<{ treeId: string }>();
  const treeId = params.treeId;
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;
  const [events, setEvents] = useState<TreeHistoryEvent[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState("");

  const loadHistory = useCallback(async () => {
    if (!farmId || !treeId) return;

    try {
      setLoadingHistory(true);
      setHistoryError("");
      const result = await getTreeHistoryEvents({ farmId, treeId });
      setEvents(result);
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : "Gagal memuat riwayat pohon.");
      setEvents([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [farmId, treeId]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  if (membershipLoading) {
    return <LoadingState message="Memuat akses riwayat..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  return (
    <ScreenContainer scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Riwayat Pohon</Text>
        <Text style={styles.subtitle}>Timeline gabungan berdasarkan urutan waktu: data awal, kondisi, fase pertumbuhan, perawatan, dan panen.</Text>
      </View>

      {loadingHistory ? <LoadingState message="Memuat timeline pohon..." /> : null}

      {!loadingHistory && historyError ? (
        <ErrorState message={historyError} onRetry={loadHistory} />
      ) : null}

      {!loadingHistory && !historyError ? <TreeHistoryTimeline events={events} /> : null}

      <View style={styles.backAction}>
        <AppButton title="Kembali ke Detail Pohon" variant="secondary" onPress={() => router.back()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 16,
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
  },
  backAction: {
    marginTop: 24,
    marginBottom: 12,
  },
});
