import { useState } from "react";
import {
  archiveTree,
  createTree,
  deleteTreeSafely,
  restoreTree,
  updateTree,
} from "./trees.api";
import type {
  CreateTreePayload,
  DeleteTreeResult,
  Tree,
  UpdateTreePayload,
} from "./trees.types";

export function useCreateTree() {
  const [loading, setLoading] = useState(false);

  async function mutate(payload: CreateTreePayload): Promise<Tree> {
    try {
      setLoading(true);
      return await createTree(payload);
    } finally {
      setLoading(false);
    }
  }

  return { createTree: mutate, loading };
}

export function useUpdateTree() {
  const [loading, setLoading] = useState(false);

  async function mutate(payload: UpdateTreePayload): Promise<Tree> {
    try {
      setLoading(true);
      return await updateTree(payload);
    } finally {
      setLoading(false);
    }
  }

  return { updateTree: mutate, loading };
}

export function useArchiveTree() {
  const [loading, setLoading] = useState(false);

  async function mutate(params: { farmId: string; treeId: string }) {
    try {
      setLoading(true);
      await archiveTree(params);
    } finally {
      setLoading(false);
    }
  }

  return { archiveTree: mutate, loading };
}

export function useRestoreTree() {
  const [loading, setLoading] = useState(false);

  async function mutate(params: { farmId: string; treeId: string }) {
    try {
      setLoading(true);
      await restoreTree(params);
    } finally {
      setLoading(false);
    }
  }

  return { restoreTree: mutate, loading };
}

export function useDeleteTreeSafely() {
  const [loading, setLoading] = useState(false);

  async function mutate(params: { treeId: string }): Promise<DeleteTreeResult> {
    try {
      setLoading(true);
      return await deleteTreeSafely(params);
    } finally {
      setLoading(false);
    }
  }

  return { deleteTreeSafely: mutate, loading };
}
