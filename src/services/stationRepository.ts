import type { Station, StationFilters, Coordinates } from "@/types/station";
import { OverpassStationProvider } from "@/services/providers/overpassStationProvider";
import { getStationSummaries, mapSummaryToPrices } from "@/services/stationPrices";
import { readCachedStations, writeCachedStations } from "@/services/cache";

const provider = new OverpassStationProvider();

export async function getNearbyStations(params: {
  center: Coordinates;
  filters: StationFilters;
  forceRefresh?: boolean;
}): Promise<Station[]> {
  const cacheKey = JSON.stringify({
    center: {
      latitude: Number(params.center.latitude.toFixed(3)),
      longitude: Number(params.center.longitude.toFixed(3))
    },
    filters: params.filters
  });

  if (!params.forceRefresh) {
    const cached = await readCachedStations(cacheKey);
    if (cached?.length) {
      return sortStations(cached, params.filters);
    }
  }

  const discovered = await provider.discoverStations({
    center: params.center,
    radiusMiles: params.filters.radiusMiles
  });

  const summaries = await getStationSummaries(discovered.map((item) => item.id));

  const merged = discovered.map((station) => {
    const summary = summaries[station.id];
    const prices = mapSummaryToPrices(summary?.latestPrices);

    return {
      ...station,
      prices,
      lastUpdated: summary?.latestUpdatedAt,
      source: prices.length ? "community" : "unknown"
    };
  });

  await writeCachedStations(cacheKey, merged);
  return sortStations(merged, params.filters);
}

export function sortStations(stations: Station[], filters: StationFilters) {
  return [...stations].sort((a, b) => {
    const aPrice = a.prices.find((price) => price.fuelType === filters.fuelType)?.price ?? Number.POSITIVE_INFINITY;
    const bPrice = b.prices.find((price) => price.fuelType === filters.fuelType)?.price ?? Number.POSITIVE_INFINITY;

    if (aPrice !== bPrice) return aPrice - bPrice;
    return a.distanceMiles - b.distanceMiles;
  });
}

export function stationColorScore(params: {
  station: Station;
  stations: Station[];
  fuelType: StationFilters["fuelType"];
}) {
  const stationPrice = params.station.prices.find(
    (price) => price.fuelType === params.fuelType
  )?.price;

  if (stationPrice == null) return "#64748B";

  const prices = params.stations
    .map((station) => station.prices.find((price) => price.fuelType === params.fuelType)?.price)
    .filter((value): value is number => typeof value === "number");

  if (!prices.length) return "#64748B";

  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (stationPrice === min) return "#22C55E";
  if (stationPrice <= min + Math.max(0.1, (max - min) / 3)) return "#84CC16";
  if (stationPrice <= min + Math.max(0.2, ((max - min) * 2) / 3)) return "#F59E0B";
  return "#EF4444";
}
