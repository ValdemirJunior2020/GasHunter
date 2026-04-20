import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, SegmentedButtons, Switch, Text, TextInput } from "react-native-paper";
import { useAppStore } from "@/store/useAppStore";
import { auth } from "@/services/firebase";
import { savePriceAlerts } from "@/services/userData";
import type { FuelType } from "@/types/fuel";
import { FUEL_TYPES } from "@/types/fuel";

function randomId() {
  return Math.random().toString(36).slice(2, 10);
}

export function PriceAlertManager() {
  const alerts = useAppStore((state) => state.priceAlerts);
  const upsertPriceAlert = useAppStore((state) => state.upsertPriceAlert);
  const removePriceAlert = useAppStore((state) => state.removePriceAlert);
  const [fuelType, setFuelType] = useState<FuelType>("Regular");
  const [targetPrice, setTargetPrice] = useState("3.25");
  const [radiusMiles, setRadiusMiles] = useState<"5" | "10" | "25">("10");

  const canSave = useMemo(() => Number(targetPrice) > 0, [targetPrice]);

  const addAlert = async () => {
    if (!auth.currentUser || !canSave) return;

    const alert = {
      id: randomId(),
      fuelType,
      targetPrice: Number(targetPrice),
      radiusMiles: Number(radiusMiles) as 5 | 10 | 25,
      enabled: true
    };

    const next = [...alerts, alert];
    upsertPriceAlert(alert);
    await savePriceAlerts(auth.currentUser.uid, next);
  };

  const toggleAlert = async (id: string, enabled: boolean) => {
    if (!auth.currentUser) return;

    const next = alerts.map((item) => (item.id === id ? { ...item, enabled } : item));
    useAppStore.setState({ priceAlerts: next });
    await savePriceAlerts(auth.currentUser.uid, next);
  };

  const deleteAlert = async (id: string) => {
    if (!auth.currentUser) return;

    const next = alerts.filter((item) => item.id !== id);
    removePriceAlert(id);
    await savePriceAlerts(auth.currentUser.uid, next);
  };

  return (
    <View style={styles.container}>
      <Text variant="titleMedium" style={styles.title}>
        Price Alerts
      </Text>

      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <SegmentedButtons
            value={fuelType}
            onValueChange={(value) => setFuelType(value as FuelType)}
            buttons={FUEL_TYPES.map((item) => ({ value: item, label: item }))}
          />
          <TextInput
            label="Target price"
            value={targetPrice}
            keyboardType="decimal-pad"
            onChangeText={setTargetPrice}
            left={<TextInput.Affix text="$" />}
          />
          <SegmentedButtons
            value={radiusMiles}
            onValueChange={(value) => setRadiusMiles(value as "5" | "10" | "25")}
            buttons={[
              { value: "5", label: "5 mi" },
              { value: "10", label: "10 mi" },
              { value: "25", label: "25 mi" }
            ]}
          />
          <Button mode="contained" onPress={addAlert} disabled={!canSave}>
            Add alert
          </Button>
        </Card.Content>
      </Card>

      {alerts.map((alert) => (
        <Card key={alert.id} style={styles.card}>
          <Card.Content style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall">
                {alert.fuelType} at or below ${alert.targetPrice.toFixed(2)}
              </Text>
              <Text variant="bodySmall">{alert.radiusMiles} mile radius</Text>
            </View>
            <Switch value={alert.enabled} onValueChange={(value) => toggleAlert(alert.id, value)} />
            <Button onPress={() => deleteAlert(alert.id)}>Delete</Button>
          </Card.Content>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12
  },
  title: {
    fontWeight: "800"
  },
  card: {
    borderRadius: 20
  },
  content: {
    gap: 12
  },
  row: {
    gap: 12,
    flexDirection: "row",
    alignItems: "center"
  }
});
