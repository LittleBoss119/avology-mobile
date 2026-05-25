import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { CalendarDays, Sprout } from "lucide-react-native";
import { getHarvestEstimateContextByTree } from "@/src/features/harvest/harvestRecords.api";
import type { HarvestEstimateContext } from "@/src/features/harvest/harvestRecords.types";
import {
  formatHarvestDate,
  getHarvestEstimateStatusLabel,
} from "@/src/features/harvest/harvestRecords.utils";
import { formatGrowthPhase } from "@/src/features/trees/tree.utils";

function formatCurrentPhaseLabel(context: HarvestEstimateContext | null) {
  return context?.currentGrowthPhase ? formatGrowthPhase(context.currentGrowthPhase) : "Belum diketahui";
}

type Props = {
  farmId: string;
  treeId: string;
  mode?: "owner" | "worker";
};

export function HarvestEstimateSection({ farmId, treeId, mode = "owner" }: Props) {
  const [context, setContext] = useState<HarvestEstimateContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadEstimate = useCallback(async () => {
    if (!farmId || !treeId) return;

    try {
      setLoading(true);
      setErrorMessage("");
      const result = await getHarvestEstimateContextByTree({ farmId, treeId });
      setContext(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat estimasi panen."
      );
      setContext(null);
    } finally {
      setLoading(false);
    }
  }, [farmId, treeId]);

  useFocusEffect(
    useCallback(() => {
      loadEstimate();
    }, [loadEstimate])
  );

  const estimate = context?.estimate ?? null;
  const floweringPhase = context?.floweringPhase ?? null;
  const isEmpty = !estimate?.estimated_harvest_date;
  const isInactive = Boolean(estimate?.estimated_harvest_date) && context?.isActiveEstimate === false;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Text style={styles.kicker}>Monitoring Panen</Text>
          <Text style={styles.title}>Estimasi Panen</Text>
        </View>
        <View style={styles.iconWrap}>
          <CalendarDays size={20} color="#047857" strokeWidth={2.2} />
        </View>
      </View>

      {loading ? (
        <View style={styles.stateRow}>
          <ActivityIndicator color="#047857" />
          <Text style={styles.stateText}>Memuat estimasi panen...</Text>
        </View>
      ) : null}

      {!loading && errorMessage ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      {!loading && !errorMessage && isEmpty ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Belum tersedia</Text>
          <Text style={styles.emptyText}>
            {mode === "owner"
              ? "Estimasi aktif akan muncul setelah fase berbunga tercatat dan trigger database membuat record estimasi. Frontend tidak menghitung ulang estimasi."
              : "Estimasi belum tersedia untuk pohon ini. Pekerja hanya melihat data estimasi jika sudah dibuat oleh sistem."}
          </Text>
        </View>
      ) : null}

      {!loading && !errorMessage && isInactive ? (
        <View style={styles.inactiveBox}>
          <Text style={styles.inactiveTitle}>Estimasi tidak aktif</Text>
          <Text style={styles.inactiveText}>
            Pernah ada estimasi panen pada {formatHarvestDate(estimate?.estimated_harvest_date)}, tetapi fase terbaru pohon adalah {formatCurrentPhaseLabel(context)}. Monitoring panen aktif hanya menampilkan pohon dengan fase Berbunga, Berbuah, atau Siap Panen.
          </Text>
        </View>
      ) : null}

      {!loading && !errorMessage && !isEmpty && !isInactive ? (
        <>
          <View style={styles.metaGrid}>
            <View style={styles.metaCardPrimary}>
              <Text style={styles.metaLabel}>Tanggal estimasi</Text>
              <Text style={styles.metaValue}>
                {formatHarvestDate(estimate?.estimated_harvest_date)}
              </Text>
            </View>

            <View style={styles.metaCard}>
              <Text style={styles.metaLabel}>Status</Text>
              <Text style={styles.metaValueSmall}>
                {getHarvestEstimateStatusLabel(estimate)}
              </Text>
            </View>
          </View>

          <View style={styles.sourceBox}>
            <View style={styles.sourceIconWrap}>
              <Sprout size={16} color="#047857" strokeWidth={2.2} />
            </View>
            <View style={styles.sourceTextWrap}>
              <Text style={styles.sourceLabel}>Sumber estimasi</Text>
              <Text style={styles.sourceText}>
                {floweringPhase
                  ? `Fase berbunga dicatat pada ${formatHarvestDate(floweringPhase.phase_date)}`
                  : "Dibuat dari fase berbunga oleh trigger database."}
              </Text>
            </View>
          </View>

          <Text style={styles.noteText}>
            {estimate?.notes ||
              "Estimasi ini berasal dari harvest_records. Frontend hanya membaca data, bukan membuat estimasi baru saat halaman dibuka."}
          </Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    backgroundColor: "#FFFFFF",
    padding: 16,
    shadowColor: "#0F172A",
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  titleWrap: {
    flex: 1,
  },
  kicker: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  title: {
    marginTop: 4,
    color: "#064E3B",
    fontSize: 20,
    fontWeight: "700",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#DCFCE7",
  },
  stateRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stateText: {
    color: "#64748B",
    fontSize: 13,
  },
  errorBox: {
    marginTop: 14,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
    padding: 12,
  },
  errorText: {
    color: "#991B1B",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "700",
  },
  emptyBox: {
    marginTop: 14,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
  },
  emptyTitle: {
    color: "#0F172A",
    fontSize: 15,
    fontWeight: "800",
  },
  emptyText: {
    marginTop: 5,
    color: "#64748B",
    fontSize: 13,
    lineHeight: 19,
  },
  inactiveBox: {
    marginTop: 14,
    borderRadius: 16,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 14,
  },
  inactiveTitle: {
    color: "#92400E",
    fontSize: 15,
    fontWeight: "900",
  },
  inactiveText: {
    marginTop: 5,
    color: "#92400E",
    fontSize: 13,
    lineHeight: 19,
    fontWeight: "600",
  },
  metaGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  metaCardPrimary: {
    flex: 1.25,
    borderRadius: 14,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#BBF7D0",
    padding: 12,
  },
  metaCard: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
  },
  metaLabel: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
  },
  metaValue: {
    marginTop: 5,
    color: "#065F46",
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 20,
  },
  metaValueSmall: {
    marginTop: 5,
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
  },
  sourceBox: {
    marginTop: 12,
    borderRadius: 16,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 12,
    flexDirection: "row",
    gap: 10,
  },
  sourceIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
  },
  sourceTextWrap: {
    flex: 1,
  },
  sourceLabel: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "900",
  },
  sourceText: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 13,
    lineHeight: 18,
  },
  noteText: {
    marginTop: 12,
    color: "#475569",
    fontSize: 13,
    lineHeight: 19,
  },
});
