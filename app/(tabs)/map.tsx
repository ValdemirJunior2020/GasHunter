import React, { useCallback, useMemo } from "react";
import { RefreshControl, StyleSheet, View, ScrollView } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { router } from "expo-router";
import { Button, Card, Text, useTheme } from "react-native-paper";
import { AppHeader } from "@/components/AppHeader";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { StationMarker } from "@/components/StationMarker";
import { useNearbyStations } from "@/hooks/useNearbyStations";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { notifyIfPriceTargetsMatched } from "@/services/notifications";
import { useAppStore } from "@/store/useAppStore";
import { stationColorScore } from "@/services/stationRepository";
import { addFavoriteStation, removeFavoriteStation } from "@/services/userData";
import { auth } from "@/services/firebase";
import { formatDistanceMiles, formatPrice, formatRelativeTime } from "@/utils/format";

export default function MapTabScreen() {
  const theme = useTheme();
  const { stations, center, loading, refreshing, error, refresh } = useNearbyStations();
  const filters = useAppStore((state) => state.filters);
  const favoriteStationIds = useAppStore((state) => state.favoriteStationIds);
  const toggleFavoriteStation = useAppStore((state) => state.toggleFavoriteStation);
  const selectedStation = useAppStore((state) => state.selectedStation);
  const setSelectedStation = useAppStore((state) => state.setSelectedStation);
  const alerts = useAppStore((state) => state.priceAlerts);

  const sortedStations = useMemo(() => stations.slice(0, 100), [stations]);

  const onRefresh = useCallback(async () => {
    const latestStations = await refresh(true);
    await notifyIfPriceTargetsMatched(latestStations, alerts);
  }, [refresh, alerts]);

  useAutoRefresh(() => {
    onRefresh();
  }, true);

  const toggleFavorite = async (stationId: string) => {
    if (!auth.currentUser) return;

    const currentlyFavorite = favoriteStationIds.includes(stationId);
    toggleFavoriteStation(stationId);

    if (currentlyFavorite) {
      await removeFavoriteStation(auth.currentUser.uid, stationId);
    } else {
      await addFavoriteStation(auth.currentUser.uid, stationId);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="GasHunter"
        subtitle="Never overpay for gas again."
        showSearch
      />
      <FilterBar />

      {loading && !stations.length ? (
        <LoadingState />
      ) : error && !stations.length ? (
        <EmptyState title="Could not load stations" subtitle={error} actionLabel="Try again" onAction={onRefresh} />
      ) : !center ? (
        <EmptyState title="Location needed" subtitle="Search a city or ZIP, or grant location access to see nearby stations." />
      ) : (
        <>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={{ paddingBottom: 200 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <View style={styles.mapWrap}>
              <MapView
                key={`${center.latitude}-${center.longitude}`}
                style={styles.map}
                initialRegion={{
                  latitude: center.latitude,
                  longitude: center.longitude,
                  latitudeDelta: 0.15,
                  longitudeDelta: 0.15
                }}
                showsUserLocation
                showsCompass
                toolbarEnabled={false}
              >
                {sortedStations.map((station) => {
                  const price = station.prices.find((item) => item.fuelType === filters.fuelType)?.price;
                  const color = stationColorScore({
                    station,
                    stations: sortedStations,
                    fuelType: filters.fuelType
                  });

                  return (
                    <Marker
                      key={station.id}
                      coordinate={station.coordinates}
                      onPress={() => setSelectedStation(station)}
                    >
                      <StationMarker station={station} price={price} color={color} />
                    </Marker>
                  );
                })}
              </MapView>
            </View>
          </ScrollView>

          {selectedStation ? (
            <Card style={styles.bottomCard}>
              <Card.Content style={{ gap: 8 }}>
                <Text variant="titleLarge" style={{ fontWeight: "900" }}>
                  {selectedStation.name}
                </Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  {selectedStation.address}
                </Text>
                <Text variant="headlineSmall">
                  {formatPrice(selectedStation.prices.find((item) => item.fuelType === filters.fuelType)?.price)}
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  {formatDistanceMiles(selectedStation.distanceMiles)} • {formatRelativeTime(selectedStation.lastUpdated)}
                </Text>
                <View style={styles.actions}>
                  <Button mode="contained" onPress={() => router.push(`/station/${selectedStation.id}`)}>
                    View details
                  </Button>
                  <Button
                    mode="contained-tonal"
                    onPress={() => toggleFavorite(selectedStation.id)}
                  >
                    {favoriteStationIds.includes(selectedStation.id) ? "Favorited" : "Favorite"}
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  flex: {
    flex: 1
  },
  mapWrap: {
    height: 520,
    margin: 16,
    borderRadius: 24,
    overflow: "hidden"
  },
  map: {
    flex: 1
  },
  bottomCard: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    borderRadius: 24
  },
  actions: {
    flexDirection: "row",
    gap: 10
  }
});
