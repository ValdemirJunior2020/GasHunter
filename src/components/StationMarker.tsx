import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import type { Station } from "@/types/station";
import { formatPrice } from "@/utils/format";

type Props = {
  station: Station;
  price?: number;
  color: string;
};

export function StationMarker({ station, price, color }: Props) {
  return (
    <View style={[styles.container, { borderColor: color }]}>
      <Text style={[styles.price, { color }]}>{formatPrice(price)}</Text>
      <Text style={styles.name} numberOfLines={1}>
        {station.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minWidth: 72,
    maxWidth: 112,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4
    },
    elevation: 3
  },
  price: {
    fontWeight: "900",
    fontSize: 16
  },
  name: {
    fontSize: 10,
    marginTop: 2
  }
});
