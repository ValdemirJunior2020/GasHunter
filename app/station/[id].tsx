import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Button, Card, Dialog, Portal, Text, TextInput, useTheme } from "react-native-paper";
import { useNearbyStations } from "@/hooks/useNearbyStations";
import { useAppStore } from "@/store/useAppStore";
import { EmptyState } from "@/components/EmptyState";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { formatDistanceMiles, formatPrice, formatRelativeTime } from "@/utils/format";
import { getStationPriceHistory, reportCurrentPrice } from "@/services/stationPrices";
import { auth } from "@/services/firebase";
import type { PricePoint } from "@/types/station";

export default function StationDetailScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { stations } = useNearbyStations();
  const filters = useAppStore((state) => state.filters);
  const station = useMemo(() => stations.find((item) => item.id === id), [stations, id]);
  const [history, setHistory] = useState<PricePoint[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [price, setPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const currentPrice = station?.prices.find((item) => item.fuelType === filters.fuelType);

  useEffect(() => {
    if (!station) return;
    getStationPriceHistory(station.id, filters.fuelType).then(setHistory).catch(() => setHistory([]));
  }, [station?.id, filters.fuelType]);

  const submitPrice = async () => {
    if (!station || !auth.currentUser || !Number(price)) return;

    try {
      setSubmitting(true);
      await reportCurrentPrice({
        stationId: station.id,
        stationName: station.name,
        address: station.address,
        latitude: station.coordinates.latitude,
        longitude: station.coordinates.longitude,
        fuelType: filters.fuelType,
        price: Number(price),
        reportedByUid: auth.currentUser.uid
      });

      const updatedHistory = await getStationPriceHistory(station.id, filters.fuelType);
      setHistory(updatedHistory);
      setDialogVisible(false);
      setPrice("");
    } finally {
      setSubmitting(false);
    }
  };

  if (!station) {
    return <EmptyState title="Station not found" subtitle="Go back and select a nearby station again." />;
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.container}>
        <Card style={styles.hero}>
          <Card.Content style={styles.content}>
            <Text variant="headlineMedium" style={styles.title}>
              {station.name}
            </Text>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurfaceVariant }}>
              {station.address}
            </Text>
            <Text variant="displaySmall">{formatPrice(currentPrice?.price)}</Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              {filters.fuelType} • {formatDistanceMiles(station.distanceMiles)} • {formatRelativeTime(currentPrice?.updatedAt ?? station.lastUpdated)}
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content style={styles.content}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Details
            </Text>
            <Text>Address: {station.address}</Text>
            <Text>Phone: {station.phone || "Not available"}</Text>
            <Text>Hours: {station.hours || "Not available"}</Text>
            <Text>Source: {station.source}</Text>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content style={styles.content}>
            <Text variant="titleLarge" style={styles.sectionTitle}>
              Price history
            </Text>
            <PriceHistoryChart history={history} />
          </Card.Content>
        </Card>

        <Button mode="contained" onPress={() => setDialogVisible(true)}>
          Report current price
        </Button>
      </ScrollView>

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Report {filters.fuelType} price</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Current price"
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              left={<TextInput.Affix text="$" />}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button loading={submitting} onPress={submitPrice}>
              Submit
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 120
  },
  hero: {
    borderRadius: 28
  },
  card: {
    borderRadius: 20
  },
  content: {
    gap: 12
  },
  title: {
    fontWeight: "900"
  },
  sectionTitle: {
    fontWeight: "800"
  }
});
