import { useCallback, useState } from "react";
import { useFocusEffect, router } from "expo-router";
import {
  Body,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
  Subtitle,
  Title,
} from "@/src/components/ui/Basic";
import {
  getPendingWorkerRequests,
} from "@/src/features/farms/farms.api";
import type { WorkerRequest } from "@/src/features/farms/farms.types";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";

export default function WorkerRequestListScreen() {
  const { membership } = useActiveMembership();
  const [requests, setRequests] = useState<WorkerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadRequests = useCallback(async () => {
    if (!membership?.farm_id) return;

    try {
      setLoading(true);
      setErrorMessage("");

      const result = await getPendingWorkerRequests(membership.farm_id);
      setRequests(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal memuat request pekerja."
      );
    } finally {
      setLoading(false);
    }
  }, [membership?.farm_id]);

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [loadRequests])
  );

  if (loading) {
    return <LoadingState text="Memuat permintaan pekerja..." />;
  }

  if (errorMessage) {
    return <ErrorState message={errorMessage} onRetry={loadRequests} />;
  }

  return (
    <Screen>
      <Title>Permintaan Pekerja</Title>
      <Subtitle>Daftar worker yang menunggu approval.</Subtitle>

      {requests.length === 0 ? (
        <EmptyState text="Belum ada request pending." />
      ) : (
        requests.map((item) => (
          <Card key={item.member_id}>
            <Title>{item.full_name}</Title>
            <Body>{item.email}</Body>
            <Body>Status: {item.status}</Body>
            <Body>
              Request: {new Date(item.requested_at).toLocaleDateString("id-ID")}
            </Body>

            <Button
              title="Lihat Detail"
              onPress={() =>
                router.push({
                  pathname: "/(owner)/worker-requests/[memberId]",
                  params: { memberId: item.member_id },
                } as never)
              }
            />
          </Card>
        ))
      )}
    </Screen>
  );
}