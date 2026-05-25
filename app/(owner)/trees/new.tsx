import { Alert } from "react-native";
import { router } from "expo-router";
import { TreeForm } from "@/src/components/trees/TreeForm";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { useCreateTree } from "@/src/features/trees/useTreeMutations";
import type { TreeFormValues } from "@/src/features/trees/trees.types";

export default function AddTreeScreen() {
  const { membership, loading: membershipLoading } = useActiveMembership();
  const { createTree, loading } = useCreateTree();

  if (membershipLoading) {
    return <LoadingState message="Menyiapkan form pohon..." />;
  }

  async function handleSubmit(values: TreeFormValues) {
    if (!membership?.farm_id) {
      Alert.alert("Gagal", "Farm aktif tidak ditemukan.");
      return;
    }

    try {
      const created = await createTree({
        ...values,
        farm_id: membership.farm_id,
      });

      router.replace({
        pathname: "/(owner)/trees/[treeId]",
        params: { treeId: created.id },
      });
    } catch (error) {
      Alert.alert(
        "Gagal menyimpan pohon",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  }

  return (
    <TreeForm
      mode="create"
      loading={loading}
      onSubmit={handleSubmit}
      onCancel={() => router.back()}
    />
  );
}