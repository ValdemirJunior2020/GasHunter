import React, { useMemo } from "react";
import { FlatList, View } from "react-native";
import { router } from "expo-router";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { StationCard } from "@/components/StationCard";
import { useNearbyStations } from "@/hooks/useNearbyStations";
import { useAppStore } from "@/store/useAppStore";
import { addFavoriteStation, removeFavoriteStation } from "@/services/userData";
import { auth } from "@/services/firebase";

export default function FavoritesTabScreen() {
  const { stations } = useNearbyStations();
  const filters = useAppStore((state) => state.filters);
  const favoriteStationIds = useAppStore((state) => state.favoriteStationIds);
  const toggleFavoriteStation = useAppStore((state) => state.toggleFavoriteStation);

  const favorites = useMemo(
    () => stations.filter((station) => favoriteStationIds.includes(station.id)),
    [stations, favoriteStationIds]
  );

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
    <View style={{ flex: 1 }}>
      <AppHeader
        title="Favorites"
        subtitle="Keep your go-to stations one tap away."
      />

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <StationCard
            station={item}
            fuelType={filters.fuelType}
            favorite={true}
            onPress={() => router.push(`/station/${item.id}`)}
            onFavoritePress={() => toggleFavorite(item.id)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No favorites yet"
            subtitle="Favorite stations from the map or list to see them here."
          />
        }
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 120 }}
      />
    </View>
  );
}
