import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Chip, Text } from "react-native-paper";
import { FUEL_TYPES } from "@/types/fuel";
import { useAppStore } from "@/store/useAppStore";

export function FilterBar() {
  const { fuelType, radiusMiles } = useAppStore((state) => state.filters);
  const setFuelType = useAppStore((state) => state.setFuelType);
  const setRadiusMiles = useAppStore((state) => state.setRadiusMiles);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {FUEL_TYPES.map((item) => (
          <Chip
            key={item}
            selected={item === fuelType}
            onPress={() => setFuelType(item)}
            compact
            style={styles.chip}
          >
            {item}
          </Chip>
        ))}
      </ScrollView>

      <View style={styles.row}>
        <Text variant="labelLarge">Radius</Text>
        {[5, 10, 25].map((item) => (
          <Chip
            key={item}
            selected={item === radiusMiles}
            onPress={() => setRadiusMiles(item as 5 | 10 | 25)}
            compact
            style={styles.chip}
          >
            {item} mi
          </Chip>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 10
  },
  row: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center"
  },
  chip: {
    marginRight: 6
  }
});
