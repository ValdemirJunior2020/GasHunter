import { useCallback, useEffect, useMemo, useState } from "react";
import { getCurrentCoordinates, geocodeQuery, getCachedCoordinates } from "@/services/location";
import { getNearbyStations } from "@/services/stationRepository";
import type { Coordinates, SearchTarget, Station } from "@/types/station";
import { useAppStore } from "@/store/useAppStore";

export function useNearbyStations() {
  const filters = useAppStore((state) => state.filters);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const [stations, setStations] = useState<Station[]>([]);
  const [center, setCenter] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolvedTarget: SearchTarget = useMemo(
    () =>
      searchQuery.trim()
        ? { kind: "query", query: searchQuery.trim() }
        : { kind: "current-location" },
    [searchQuery]
  );

  const resolveCenter = useCallback(async () => {
    if (resolvedTarget.kind === "query") {
      return geocodeQuery(resolvedTarget.query);
    }

    try {
      return await getCurrentCoordinates();
    } catch {
      const cached = await getCachedCoordinates();
      if (cached) return cached;
      throw new Error("Location is unavailable and no cached location was found.");
    }
  }, [resolvedTarget]);

  const refresh = useCallback(
    async (forceRefresh = true): Promise<Station[]> => {
      try {
        setError(null);
        setRefreshing(true);
        const nextCenter = await resolveCenter();
        setCenter(nextCenter);

        const results = await getNearbyStations({
          center: nextCenter,
          filters,
          forceRefresh
        });

        setStations(results);
        return results;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load stations.");
        return [];
      } finally {
        setRefreshing(false);
        setLoading(false);
      }
    },
    [resolveCenter, filters]
  );

  useEffect(() => {
    refresh(false);
  }, [filters.fuelType, filters.radiusMiles, resolvedTarget.kind, resolvedTarget.kind === "query" ? resolvedTarget.query : "", refresh]);

  return {
    stations,
    center,
    loading,
    refreshing,
    error,
    refresh
  };
}
