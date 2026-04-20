import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "@/constants/storage";
import type { Station } from "@/types/station";

type CacheShape = Record<
  string,
  {
    updatedAt: string;
    stations: Station[];
  }
>;

export async function readCachedStations(cacheKey: string): Promise<Station[] | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.stationCache);
  if (!raw) return null;

  const data: CacheShape = JSON.parse(raw);
  return data[cacheKey]?.stations ?? null;
}

export async function writeCachedStations(cacheKey: string, stations: Station[]) {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.stationCache);
  const data: CacheShape = raw ? JSON.parse(raw) : {};

  data[cacheKey] = {
    updatedAt: new Date().toISOString(),
    stations
  };

  await AsyncStorage.setItem(STORAGE_KEYS.stationCache, JSON.stringify(data));
}
