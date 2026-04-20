import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { AppHeader } from "@/components/AppHeader";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { StationCard } from "@/components/StationCard";
import { useNearbyStations } from "@/hooks/useNearbyStations";
import { useAppStore } from "@/store/useAppStore";
import { addFavoriteStation, removeFavoriteStation } from "@/services/userData";
import { auth } from "@/services/firebase";

export default function ListTabScreen() {
  const { stations, loading, refreshing, refresh, error } = useNearbyStations();
  const filters = useAppStore((state) => state.filters);
  const favoriteStationIds = useAppStore((state) => state.favoriteStationIds);
  const toggleFavoriteStation = useAppStore((state) => state.toggleFavoriteStation);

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
      <AppHeader title="Nearby prices" subtitle="Sorted by your selected fuel type." showSearch />
      <FilterBar />

      {loading && !stations.length ? (
        <LoadingState />
      ) : error && !stations.length ? (
        <EmptyState title="Could not load station list" subtitle={error} actionLabel="Retry" onAction={() => refresh(true)} />
      ) : (
        <FlatList
          data={stations}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => refresh(true)} />}
          renderItem={({ item }) => (
            <StationCard
              station={item}
              fuelType={filters.fuelType}
              favorite={favoriteStationIds.includes(item.id)}
              onPress={() => router.push(`/station/${item.id}`)}
              onFavoritePress={() => toggleFavorite(item.id)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="No stations yet"
              subtitle="Try a bigger radius or search a different city or ZIP."
            />
          }
          contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }}
        />
      )}
    </View>
  );
}
