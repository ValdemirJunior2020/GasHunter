import React from "react";
import { StyleSheet, View } from "react-native";
import { Card, IconButton, Text, useTheme } from "react-native-paper";
import type { Station } from "@/types/station";
import type { FuelType } from "@/types/fuel";
import { formatDistanceMiles, formatPrice, formatRelativeTime } from "@/utils/format";

type Props = {
  station: Station;
  fuelType: FuelType;
  favorite: boolean;
  onPress: () => void;
  onFavoritePress: () => void;
};

export function StationCard({
  station,
  fuelType,
  favorite,
  onPress,
  onFavoritePress
}: Props) {
  const theme = useTheme();
  const price = station.prices.find((item) => item.fuelType === fuelType);

  return (
    <Card mode="elevated" style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.left}>
          <Text variant="titleMedium" style={styles.title}>
            {station.name}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {station.address}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {formatDistanceMiles(station.distanceMiles)} • {fuelType} • {formatRelativeTime(price?.updatedAt ?? station.lastUpdated)}
          </Text>
        </View>

        <View style={styles.right}>
          <Text variant="headlineSmall" style={styles.price}>
            {formatPrice(price?.price)}
          </Text>
          <IconButton
            icon={favorite ? "heart" : "heart-outline"}
            onPress={onFavoritePress}
            size={20}
          />
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 12
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  left: {
    flex: 1,
    gap: 4
  },
  right: {
    alignItems: "flex-end",
    justifyContent: "space-between"
  },
  title: {
    fontWeight: "800"
  },
  price: {
    fontWeight: "900"
  }
});
