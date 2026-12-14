import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useSession } from "./session";
import type { CaptureInput } from "./types";

export const keys = {
  mine: ["discoveries", "mine"] as const,
  discovery: (id: string) => ["discoveries", id] as const,
  network: ["discoveries", "network"] as const,
  missions: ["missions"] as const,
  me: ["me"] as const,
  member: (ref: string) => ["member", ref] as const,
};

export const useMyDiscoveries = () => useQuery({ queryKey: keys.mine, queryFn: api.listMine });
export const useDiscovery = (id: string) =>
  useQuery({ queryKey: keys.discovery(id), queryFn: () => api.getDiscovery(id), retry: false });
export const useNetworkDiscoveries = () =>
  useQuery({ queryKey: keys.network, queryFn: api.listNetwork });
export const useMissions = () => useQuery({ queryKey: keys.missions, queryFn: api.listMissions });
export const useMe = () => {
  const session = useSession();
  return useQuery({
    queryKey: [...keys.me, session?.user.name],
    queryFn: api.me,
    staleTime: Infinity,
  });
};
export const useMemberByRef = (ref: string) =>
  useQuery({ queryKey: keys.member(ref), queryFn: () => api.findMemberByRef(ref) });

export function useCaptureDiscovery() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CaptureInput) => api.captureDiscovery(input),
    onSuccess: (discovery) => {
      client.setQueryData(keys.discovery(discovery.id), discovery);
      void client.invalidateQueries({ queryKey: keys.mine });
    },
  });
}

export function useSubmitDiscovery() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.submitDiscovery(id),
    onSuccess: (discovery) => {
      client.setQueryData(keys.discovery(discovery.id), { ...discovery });
      void client.invalidateQueries({ queryKey: keys.mine });
    },
  });
}
