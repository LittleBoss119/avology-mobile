import { useEffect, useState } from "react";
import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  Body,
  Button,
  Card,
  ErrorState,
  LoadingState,
  Screen,
  Subtitle,
  Title,
} from "@/src/components/ui/Basic";
import {
  approveWorker,
  getWorkerRequestDetail,
  rejectWorker,
} from "@/src/features/farms/farms.api";
import type { WorkerRequest } from "@/src/features/farms/farms.types";

export default function WorkerRequestDetailScreen() {
  const { memberId } = useLocalSearchParams<{ memberId: string }>();
  const [request, setRequest] = useState<WorkerRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadDetail() {
    if (!memberId) {
      setLoading(false);
      setErrorMessage("Member ID tidak ditemukan. Route detail harus dibuka dari list request.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");

      const result = await getWorkerRequestDetail(memberId);
      setRequest(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Gagal memuat detail request."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [memberId]);

  async function handleApprove() {
    if (!memberId) return;

    try {
      setSaving(true);
      await approveWorker(memberId);

      Alert.alert("Berhasil", "Worker berhasil disetujui.");
      router.replace("/(owner)/worker-requests" as never);
    } catch (error) {
      Alert.alert(
        "Approve gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleReject() {
    if (!memberId) return;

    Alert.alert(
      "Tolak Pengajuan?",
      "Worker ini tidak akan bisa mengakses data kebun.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Reject",
          style: "destructive",
          onPress: async () => {
            try {
              setSaving(true);
              await rejectWorker(memberId);

              Alert.alert("Berhasil", "Pengajuan worker ditolak.");
              router.replace("/(owner)/worker-requests" as never);
            } catch (error) {
              Alert.alert(
                "Reject gagal",
                error instanceof Error ? error.message : "Terjadi kesalahan."
              );
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  }

  if (loading) {
    return <LoadingState text="Memuat detail request..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={loadDetail} />;
  }

  if (!request) {
    return <ErrorState message="Request tidak ditemukan." onRetry={loadDetail} />;
  }

  return (
    <Screen>
      <Title>Detail Request</Title>
      <Subtitle>Setujui atau tolak akses worker ke kebun.</Subtitle>

      <Card>
        <Title>{request.full_name}</Title>
        <Body>Email: {request.email}</Body>
        <Body>Kebun: {request.farm_name}</Body>
        <Body>Status: {request.status}</Body>
        <Body>
          Tanggal request:{" "}
          {new Date(request.requested_at).toLocaleDateString("id-ID")}
        </Body>
      </Card>

      <Button
        title={saving ? "Memproses..." : "Approve"}
        onPress={handleApprove}
        disabled={saving}
      />

      <Button
        title="Reject"
        variant="danger"
        onPress={handleReject}
        disabled={saving}
      />
    </Screen>
  );
}