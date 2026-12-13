import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/utils/api";

// ── Types: the BE contract ─────────────────────────────────

/** One person matching a natural-language search ("backend engineer who scaled Kafka"). */
export interface PeopleMatch {
  /** Internal id, for connection requests. */
  id: string;
  /** Public handle, for profile links. */
  user_id: string;
  name: string;
  icon: string | null;
  title: string | null;
  location: string | null;
  /** 1 = direct connection, 2+ = through your network, null = outside it. */
  hops: number | null;
}

// ── Query keys ─────────────────────────────────────────────

const PEOPLE_SEARCH_KEY = ["people-search"] as const;

// ── Normalisation ──────────────────────────────────────────

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value : null;

/** One row with every field defaulted, or null when it has no id to act on. */
export function normalizePeopleMatch(raw: unknown): PeopleMatch | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const id = text(row.id);
  if (!id) return null;
  const hops = Number(row.hops);
  return {
    id,
    user_id: text(row.user_id) ?? "",
    name: text(row.name) ?? "",
    icon: text(row.icon),
    title: text(row.title),
    location: text(row.location),
    hops: row.hops != null && Number.isInteger(hops) && hops > 0 ? hops : null,
  };
}

/** Results split for display, each keeping the BE's relevance order. */
export function groupByNetwork(matches: PeopleMatch[]): { inNetwork: PeopleMatch[]; outside: PeopleMatch[] } {
  return {
    inNetwork: matches.filter((m) => m.hops !== null),
    outside: matches.filter((m) => m.hops === null),
  };
}

// ── Queries ────────────────────────────────────────────────

export function usePeopleSearch(rawQuery: string) {
  // trimmed, so "kafka" and "kafka " are one cache entry and one paid call
  const query = rawQuery.trim();
  return useQuery({
    queryKey: [...PEOPLE_SEARCH_KEY, query],
    queryFn: async () => {
      const raw = await apiFetch<unknown>(`/api/search/people?q=${encodeURIComponent(query)}`);
      return (Array.isArray(raw) ? raw : []).flatMap((r) => normalizePeopleMatch(r) ?? []);
    },
    enabled: query.length > 0,
    staleTime: 60_000,
    // the last results stay up while the next search loads, instead of flashing a spinner
    placeholderData: keepPreviousData,
  });
}
