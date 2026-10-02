import { QueryClient, useQuery } from "@tanstack/react-query";
import type { Entry, EntrySummary } from "@shared/types";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, retry: 1 },
  },
});

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "same-origin" });
  if (res.status === 401) {
    // Signed out (or the password changed): back to the door, then here again.
    window.location.href = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
    throw new ApiError(401, "Please sign in.");
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error ?? "Something went wrong.");
  return body as T;
}

export function useEntries() {
  return useQuery({ queryKey: ["entries"], queryFn: () => getJson<EntrySummary[]>("/api/entries") });
}

export function useEntry(id: string) {
  return useQuery({
    queryKey: ["entry", id],
    queryFn: () => getJson<Entry>(`/api/entry?id=${encodeURIComponent(id)}`),
    enabled: !!id,
  });
}
