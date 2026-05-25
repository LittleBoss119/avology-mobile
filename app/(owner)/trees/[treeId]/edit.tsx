import { Alert } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { TreeForm } from "@/src/components/trees/TreeForm";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { LoadingState } from "@/src/components/ui/LoadingState";
import { useActiveMembership } from "@/src/features/farms/useActiveMembership";
import { mapTreeToFormValues } from "@/src/features/trees/tree.utils";
import { useTreeDetail } from "@/src/features/trees/useTreeDetail";
import { useUpdateTree } from "@/src/features/trees/useTreeMutations";
import type { TreeFormValues } from "@/src/features/trees/trees.types";

export default function EditTreeScreen() {
  const params = useLocalSearchParams<{ treeId: string }>();
  const treeId = params.treeId;

  const { membership, loading: membershipLoading } = useActiveMembership();
  const farmId = membership?.farm_id;

  const { tree, loading, error } = useTreeDetail({ farmId, treeId });
  const { updateTree, loading: updateLoading } = useUpdateTree();

  if (membershipLoading || loading) {
    return <LoadingState message="Memuat form edit pohon..." />;
  }

  if (error || !tree || !farmId) {
    return (
      <ErrorState
        title="Pohon tidak ditemukan"
        message={error ?? "Data pohon tidak tersedia."}
        actionLabel="Kembali"
        onAction={() => router.back()}
      />
    );
  }

  async function handleSubmit(values: TreeFormValues) {
    try {
      await updateTree({
        ...values,
        tree_id: tree.id,
        farm_id: farmId,
      });

      router.replace({
        pathname: "/(owner)/trees/[treeId]",
        params: { treeId: tree.id },
      });
    } catch (error) {
      Alert.alert(
        "Gagal memperbarui pohon",
        error instanceof Error ? error.message : "Terjadi kesalahan."
      );
    }
  }

  return (
    <TreeForm
      mode="edit"
      initialValues={mapTreeToFormValues(tree)}
      loading={updateLoading}
      submitLabel="Simpan Perubahan"
      onSubmit={handleSubmit}
      onCancel={() => router.back()}
    />
  );
}