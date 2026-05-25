import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bell, CloudSun, MapPin, Trees } from "lucide-react-native";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { WorkerDashboardSections } from "@/src/components/dashboard/WorkerDashboardSections";
import { getWorkerDashboardData } from "@/src/features/dashboard/workerDashboard.api";
import type { WorkerDashboardData } from "@/src/features/dashboard/dashboard.types";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { useAuth } from "@/src/features/auth/useAuth";

export default function WorkerDashboardScreen() {
  const { user, profile } = useAuth();
  const { membership, loading: membershipLoading, errorMessage, refresh } = useActiveMembership();
  const farmId = membership?.farm_id;
  const [dashboardData, setDashboardData] = useState<WorkerDashboardData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!farmId) return;

    try {
      setLoadingDashboard(true);
      setDashboardError("");
      const result = await getWorkerDashboardData(farmId);
      setDashboardData(result);
    } catch (error) {
      setDashboardError(error instanceof Error ? error.message : "Gagal memuat dashboard pekerja.");
      setDashboardData(null);
    } finally {
      setLoadingDashboard(false);
    }
  }, [farmId]);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  if (membershipLoading) {
    return <LoadingState message="Memuat dashboard pekerja..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={refresh} />;
  }

  if (!membership) {
    return <LoadingState message="Mengalihkan..." />;
  }

  const farmName = membership.farm_name || "Kebun Baru";
  const farmLocation = membership.farm_location || "Lokasi kebun belum diisi";
  const metadata = (user?.user_metadata || {}) as Record<string, unknown>;
  const displayName =
    profile?.full_name?.trim() ||
    getString(metadata.full_name) ||
    getString(metadata.name) ||
    user?.email?.split("@")[0] ||
    "Pengguna";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.greenArea}>
          <View style={styles.topBar}>
            <View style={styles.weatherBadge}>
              <CloudSun size={20} color="#FBBF24" strokeWidth={2.4} />
              <Text style={styles.weatherText}>29°C</Text>
            </View>

            <Pressable style={styles.notificationButton}>
              <Bell size={21} color="#ECFDF5" strokeWidth={2.4} />
              <View style={styles.notificationDot} />
            </Pressable>
          </View>

          <View style={styles.workerHeader}>
            <View>
              <Text style={styles.workerLabel}>Pekerja Kebun</Text>
              <Text style={styles.greeting}>Halo, {displayName}</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.farmCard, pressed && styles.pressed]}
            onPress={() => router.push("/(worker)/trees" as never)}
          >
            <View style={styles.farmInfo}>
              <Text style={styles.farmLabel}>Bertugas di</Text>
              <Text style={styles.farmName} numberOfLines={1}>
                Kebun {farmName.replace(/^Kebun\s+/i, "")}
              </Text>
              <View style={styles.farmLocationRow}>
                <MapPin size={16} color="#BBF7D0" strokeWidth={2.4} />
                <Text style={styles.farmLocation} numberOfLines={1}>
                  {farmLocation}
                </Text>
              </View>
            </View>

            <View style={styles.farmIconButton}>
              <Trees size={18} color="#ECFDF5" strokeWidth={2.5} />
            </View>
          </Pressable>
        </View>

        <View style={styles.dashboardContent}>
          {loadingDashboard ? <LoadingState message="Memuat pekerjaan hari ini..." /> : null}

          {!loadingDashboard && dashboardError ? (
            <ErrorState message={dashboardError} onRetry={loadDashboard} />
          ) : null}

          {!loadingDashboard && !dashboardError && dashboardData ? (
            <WorkerDashboardSections data={dashboardData} />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getString(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : "";
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  content: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  greenArea: {
    backgroundColor: "#052E16",
    borderBottomLeftRadius: 48,
    borderBottomRightRadius: 48,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    shadowColor: "#000000",
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  weatherBadge: {
    minHeight: 40,
    borderRadius: 16,
    backgroundColor: "rgba(6, 78, 59, 0.74)",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  weatherText: {
    color: "#ECFDF5",
    fontSize: 13,
    fontWeight: "900",
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 16,
    backgroundColor: "#064E3B",
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 9,
    height: 9,
    borderRadius: 99,
    backgroundColor: "#F43F5E",
    borderWidth: 2,
    borderColor: "#064E3B",
  },
  workerHeader: {
    marginBottom: 18,
  },
  workerLabel: {
    color: "#6EE7B7",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.9,
    textTransform: "uppercase",
  },
  greeting: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  farmCard: {
    minHeight: 108,
    borderRadius: 32,
    backgroundColor: "#064E3B",
    borderWidth: 1,
    borderColor: "#065F46",
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  farmInfo: {
    flex: 1,
  },
  farmLabel: {
    color: "#6EE7B7",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
  farmName: {
    marginTop: 5,
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "900",
  },
  farmLocationRow: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  farmLocation: {
    flex: 1,
    color: "#BBF7D0",
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "700",
  },
  farmIconButton: {
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: "#047857",
    alignItems: "center",
    justifyContent: "center",
  },
  dashboardContent: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
});
