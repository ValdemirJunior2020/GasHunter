import { create } from "zustand";
import type { FuelType } from "@/types/fuel";
import type { PriceAlert, Station, StationFilters } from "@/types/station";

type ThemePreference = "system" | "light" | "dark";

type AppState = {
  themePreference: ThemePreference;
  filters: StationFilters;
  searchQuery: string;
  selectedStation: Station | null;
  favoriteStationIds: string[];
  priceAlerts: PriceAlert[];
  setThemePreference: (value: ThemePreference) => void;
  setFuelType: (value: FuelType) => void;
  setRadiusMiles: (value: 5 | 10 | 25) => void;
  setSearchQuery: (value: string) => void;
  setSelectedStation: (station: Station | null) => void;
  setFavoriteStationIds: (value: string[]) => void;
  toggleFavoriteStation: (stationId: string) => void;
  setPriceAlerts: (alerts: PriceAlert[]) => void;
  upsertPriceAlert: (alert: PriceAlert) => void;
  removePriceAlert: (alertId: string) => void;
};

export const useAppStore = create<AppState>((set) => ({
  themePreference: "system",
  filters: {
    fuelType: "Regular",
    radiusMiles: 10
  },
  searchQuery: "",
  selectedStation: null,
  favoriteStationIds: [],
  priceAlerts: [],
  setThemePreference: (value) => set({ themePreference: value }),
  setFuelType: (value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        fuelType: value
      }
    })),
  setRadiusMiles: (value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        radiusMiles: value
      }
    })),
  setSearchQuery: (value) => set({ searchQuery: value }),
  setSelectedStation: (station) => set({ selectedStation: station }),
  setFavoriteStationIds: (value) => set({ favoriteStationIds: value }),
  toggleFavoriteStation: (stationId) =>
    set((state) => ({
      favoriteStationIds: state.favoriteStationIds.includes(stationId)
        ? state.favoriteStationIds.filter((item) => item !== stationId)
        : [...state.favoriteStationIds, stationId]
    })),
  setPriceAlerts: (alerts) => set({ priceAlerts: alerts }),
  upsertPriceAlert: (alert) =>
    set((state) => ({
      priceAlerts: state.priceAlerts.some((item) => item.id === alert.id)
        ? state.priceAlerts.map((item) => (item.id === alert.id ? alert : item))
        : [...state.priceAlerts, alert]
    })),
  removePriceAlert: (alertId) =>
    set((state) => ({
      priceAlerts: state.priceAlerts.filter((item) => item.id !== alertId)
    }))
}));
