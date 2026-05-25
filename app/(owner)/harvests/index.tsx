import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { ScreenContainer } from "@/src/components/ui/ScreenContainer";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { getUpcomingHarvestEstimatesByFarm } from "@/src/features/harvest/harvestRecords.api";
import type { HarvestEstimateRecord } from "@/src/features/harvest/harvestRecords.types";
import {
  formatHarvestDate,
  getHarvestEstimateStatusLabel,
  getHarvestEstimateTreeCode,
  getHarvestEstimateTreeVariety,
} from "@/src/features/harvest/harvestRecords.utils";

export default function OwnerHarvestEstimateListScreen() {
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;
  const [records, setRecords] = useState<HarvestEstimateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHarvestEstimates = useCallback(async () => {
    if (!farmId) {
      setLoading(false);
      setRecords([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      const result = await getUpcomingHarvestEstimatesByFarm({
        farmId,
        limit: 50,
        includePast: true,
      });
      setRecords(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat daftar estimasi panen.");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [farmId]);

  useFocusEffect(
    useCallback(() => {
      loadHarvestEstimates();
    }, [loadHarvestEstimates])
  );

  if (membershipLoading) {
    return <LoadingState message="Memuat akses estimasi panen..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  return (
    <ScreenContainer scroll contentStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Monitoring</Text>
        <Text style={styles.title}>Estimasi Panen</Text>
        <Text style={styles.subtitle}>
          Daftar ini membaca estimasi aktif dari harvest_records. Record estimasi dibuat oleh database saat fase berbunga tercatat, lalu ditampilkan hanya jika fase terbaru masih masuk siklus panen.
        </Text>
      </View>

      {loading ? <LoadingState message="Memuat estimasi panen..." /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={loadHarvestEstimates} /> : null}

      {!loading && !error && records.length === 0 ? (
        <EmptyState
          title="Belum ada estimasi panen"
          description="Catat fase berbunga pada pohon. Jika trigger Supabase aktif, estimasi otomatis dibuat dengan rumus fase berbunga + 6 bulan dan muncul di sini selama fase terbaru masih Berbunga, Berbuah, atau Siap Panen."
        />
      ) : null}

      {!loading && !error && records.length > 0 ? (
        <View style={styles.list}>
          {records.map((record) => (
            <Pressable
              key={record.id}
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/(owner)/trees/[treeId]",
                  params: { treeId: record.tree_id },
                })
              }
            >
              <View style={styles.cardTop}>
                <View style={styles.treeTextWrap}>
                  <Text style={styles.treeCode}>{getHarvestEstimateTreeCode(record)}</Text>
                  <Text style={styles.treeVariety}>{getHarvestEstimateTreeVariety(record)}</Text>
                </View>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{getHarvestEstimateStatusLabel(record)}</Text>
                </View>
              </View>

              <View style={styles.dateRow}>
                <CalendarDays size={17} color="#047857" strokeWidth={2.3} />
                <Text style={styles.dateText}>{formatHarvestDate(record.estimated_harvest_date)}</Text>
              </View>

              <Text style={styles.noteText} numberOfLines={2}>
                {record.notes || "Estimasi otomatis dari fase berbunga."}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: 104,
  },
  header: {
    marginBottom: 18,
    gap: 5,
  },
  kicker: {
    color: "#047857",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: {
    color: "#0F172A",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: "#64748B",
    fontSize: 13,
    lineHeight: 20,
    fontWeight: "600",
  },
  list: {
    gap: 12,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    backgroundColor: "#FFFFFF",
    padding: 15,
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  treeTextWrap: {
    flex: 1,
  },
  treeCode: {
    color: "#0F172A",
    fontSize: 17,
    fontWeight: "900",
  },
  treeVariety: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 13,
    fontWeight: "800",
  },
  badge: {
    borderRadius: 999,
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: "#047857",
    fontSize: 11,
    fontWeight: "900",
  },
  dateRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateText: {
    color: "#065F46",
    fontSize: 14,
    fontWeight: "900",
  },
  noteText: {
    marginTop: 10,
    color: "#475569",
    fontSize: 13,
    lineHeight: 19,
  },
});
