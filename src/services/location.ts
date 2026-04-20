import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { STORAGE_KEYS } from "@/constants/storage";
import type { Coordinates } from "@/types/station";

export async function requestForegroundPermission() {
  return Location.requestForegroundPermissionsAsync();
}

export async function requestBackgroundPermission() {
  return Location.requestBackgroundPermissionsAsync();
}

export async function getCurrentCoordinates(): Promise<Coordinates> {
  const permission = await Location.getForegroundPermissionsAsync();

  if (!permission.granted) {
    const requested = await requestForegroundPermission();
    if (!requested.granted) {
      throw new Error("Location permission was denied.");
    }
  }

  const current = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Highest
  });

  const coords = {
    latitude: current.coords.latitude,
    longitude: current.coords.longitude
  };

  await AsyncStorage.setItem(STORAGE_KEYS.lastKnownLocation, JSON.stringify(coords));
  return coords;
}

export async function getCachedCoordinates(): Promise<Coordinates | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.lastKnownLocation);
  return raw ? JSON.parse(raw) : null;
}

export async function geocodeQuery(query: string): Promise<Coordinates> {
  const results = await Location.geocodeAsync(query);

  if (!results.length) {
    throw new Error("Could not find that city or ZIP code.");
  }

  return {
    latitude: results[0].latitude,
    longitude: results[0].longitude
  };
}

export function distanceInMiles(from: Coordinates, to: Coordinates) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusMiles = 3958.8;

  const dLat = toRad(to.latitude - from.latitude);
  const dLng = toRad(to.longitude - from.longitude);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusMiles * Math.asin(Math.sqrt(a));
}
