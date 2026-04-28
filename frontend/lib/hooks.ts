import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

export function useGenerate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.generate,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["drafts"] }),
  });
}

export function useImprove() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.improve,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["drafts"] }),
  });
}

export function useRagEmbed() {
  return useMutation({
    mutationFn: api.ragEmbed,
  });
}

export function useRagQuery() {
  return useMutation({
    mutationFn: api.ragQuery,
  });
}

export function useDrafts(userId: string) {
  return useQuery({
    queryKey: ["drafts", userId],
    queryFn: () => api.listDrafts(userId),
    refetchOnWindowFocus: false,
    enabled: !!userId && userId.trim() !== "", // Only query if userId is valid
  });
}

export function useAutomationCreate() {
  return useMutation({
    mutationFn: api.createAutomation,
  });
}

