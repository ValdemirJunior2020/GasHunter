import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import type { Station, PriceAlert } from "@/types/station";
import { STORAGE_KEYS } from "@/constants/storage";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

type AlertStateMap = Record<string, string>;

export async function setupNotifications() {
  await Notifications.requestPermissionsAsync();
}

export async function notifyIfPriceTargetsMatched(
  stations: Station[],
  alerts: PriceAlert[]
) {
  const enabledAlerts = alerts.filter((alert) => alert.enabled);
  if (!enabledAlerts.length) return;

  const raw = await AsyncStorage.getItem(STORAGE_KEYS.alertState);
  const state: AlertStateMap = raw ? JSON.parse(raw) : {};
  const nextState: AlertStateMap = { ...state };
  const now = Date.now();

  for (const alert of enabledAlerts) {
    for (const station of stations) {
      if (station.distanceMiles > alert.radiusMiles) continue;

      const matchingPrice = station.prices.find((price) => price.fuelType === alert.fuelType);
      if (!matchingPrice) continue;
      if (matchingPrice.price > alert.targetPrice) continue;

      const dedupeKey = `${alert.id}:${station.id}:${alert.fuelType}`;
      const lastAlertAt = state[dedupeKey] ? Number(state[dedupeKey]) : 0;

      if (now - lastAlertAt < 60 * 60 * 1000) continue;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Gas price alert",
          body: `${station.name} has ${alert.fuelType} for $${matchingPrice.price.toFixed(2)} nearby.`
        },
        trigger: null
      });

      nextState[dedupeKey] = String(now);
    }
  }

  await AsyncStorage.setItem(STORAGE_KEYS.alertState, JSON.stringify(nextState));
}
