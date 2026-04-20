import type { FuelType } from "@/types/fuel";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type PricePoint = {
  fuelType: FuelType;
  price: number;
  reportedAt: string;
};

export type StationPrice = {
  fuelType: FuelType;
  price: number;
  updatedAt: string;
};

export type Station = {
  id: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  postalCode?: string;
  phone?: string;
  hours?: string;
  coordinates: Coordinates;
  distanceMiles: number;
  lastUpdated?: string;
  prices: StationPrice[];
  source: "community" | "provider" | "mixed" | "unknown";
};

export type StationFilters = {
  fuelType: FuelType;
  radiusMiles: 5 | 10 | 25;
};

export type PriceAlert = {
  id: string;
  fuelType: FuelType;
  targetPrice: number;
  radiusMiles: 5 | 10 | 25;
  enabled: boolean;
};

export type StationReportInput = {
  stationId: string;
  stationName: string;
  address: string;
  latitude: number;
  longitude: number;
  fuelType: FuelType;
  price: number;
  reportedByUid: string;
};

export type SearchTarget =
  | { kind: "current-location" }
  | { kind: "query"; query: string };
