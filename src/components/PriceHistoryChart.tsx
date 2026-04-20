import React from "react";
import { Dimensions, View } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { Text, useTheme } from "react-native-paper";
import type { PricePoint } from "@/types/station";

type Props = {
  history: PricePoint[];
};

export function PriceHistoryChart({ history }: Props) {
  const theme = useTheme();
  const width = Dimensions.get("window").width - 32;

  if (!history.length) {
    return (
      <View>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          No price history yet.
        </Text>
      </View>
    );
  }

  return (
    <LineChart
      data={{
        labels: history.map((item) =>
          new Date(item.reportedAt).toLocaleDateString(undefined, { month: "numeric", day: "numeric" })
        ),
        datasets: [
          {
            data: history.map((item) => item.price)
          }
        ]
      }}
      width={width}
      height={220}
      yAxisLabel="$"
      withInnerLines
      withOuterLines={false}
      fromZero={false}
      chartConfig={{
        backgroundGradientFrom: theme.colors.surface,
        backgroundGradientTo: theme.colors.surface,
        decimalPlaces: 2,
        color: (opacity = 1) => `rgba(34, 197, 94, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
        propsForDots: {
          r: "4"
        }
      }}
      bezier
      style={{
        marginVertical: 8,
        borderRadius: 16
      }}
    />
  );
}
