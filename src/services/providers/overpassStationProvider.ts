import type { StationProvider } from "@/services/providers/stationProvider";
import type { Coordinates, Station } from "@/types/station";
import { distanceInMiles } from "@/services/location";

type OverpassElement = {
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
};

type OverpassResponse = {
  elements: OverpassElement[];
};

export class OverpassStationProvider implements StationProvider {
  async discoverStations(params: {
    center: Coordinates;
    radiusMiles: number;
  }): Promise<Station[]> {
    const radiusMeters = Math.round(params.radiusMiles * 1609.344);
    const query = `
      [out:json][timeout:25];
      (
        node["amenity"="fuel"](around:${radiusMeters},${params.center.latitude},${params.center.longitude});
        way["amenity"="fuel"](around:${radiusMeters},${params.center.latitude},${params.center.longitude});
        relation["amenity"="fuel"](around:${radiusMeters},${params.center.latitude},${params.center.longitude});
      );
      out center tags;
    `;

    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "text/plain"
      },
      body: query
    });

    if (!response.ok) {
      throw new Error("Could not load nearby stations.");
    }

    const data = (await response.json()) as OverpassResponse;

    return data.elements
      .map((element): Station | null => {
        const lat = element.lat ?? element.center?.lat;
        const lon = element.lon ?? element.center?.lon;

        if (lat == null || lon == null) return null;

        const tags = element.tags ?? {};
        const distanceMiles = distanceInMiles(params.center, {
          latitude: lat,
          longitude: lon
        });

        const addressParts = [
          tags["addr:housenumber"],
          tags["addr:street"]
        ].filter(Boolean);

        const city = tags["addr:city"] || tags["addr:town"] || tags["addr:village"];
        const state = tags["addr:state"];
        const postalCode = tags["addr:postcode"];

        return {
          id: `osm-${element.id}`,
          name: tags.name || "Fuel Station",
          address:
            addressParts.join(" ").trim() ||
            [city, state, postalCode].filter(Boolean).join(", ") ||
            "Address unavailable",
          city,
          state,
          postalCode,
          phone: tags.phone || tags["contact:phone"],
          hours: tags.opening_hours,
          coordinates: {
            latitude: lat,
            longitude: lon
          },
          distanceMiles,
          lastUpdated: undefined,
          prices: [],
          source: "unknown"
        };
      })
      .filter((station): station is Station => Boolean(station))
      .sort((a, b) => a.distanceMiles - b.distanceMiles);
  }
}
