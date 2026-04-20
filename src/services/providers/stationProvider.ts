import type { Coordinates, Station } from "@/types/station";

export interface StationProvider {
  discoverStations(params: {
    center: Coordinates;
    radiusMiles: number;
  }): Promise<Station[]>;
}
