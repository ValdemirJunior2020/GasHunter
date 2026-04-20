import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { requestForegroundPermission, requestBackgroundPermission } from "@/services/location";
import { startBackgroundLocation, stopBackgroundLocation } from "@/services/backgroundLocation";
import { setupNotifications } from "@/services/notifications";

export function PermissionCard() {
  const [message, setMessage] = useState("Grant location and notifications for the full GasHunter experience.");

  const handleEnable = async () => {
    try {
      const foreground = await requestForegroundPermission();
      if (!foreground.granted) {
        setMessage("Foreground location permission was denied.");
        return;
      }

      await setupNotifications();
      await requestBackgroundPermission();
      await startBackgroundLocation();
      setMessage("Permissions enabled. GasHunter can now refresh location and send local alerts.");
    } catch {
      setMessage("Could not enable every permission. You can continue using manual refresh.");
    }
  };

  const handleDisableBackground = async () => {
    await stopBackgroundLocation();
    setMessage("Background location updates were stopped.");
  };

  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          Permissions
        </Text>
        <Text variant="bodyMedium">{message}</Text>
        <Button mode="contained" onPress={handleEnable}>
          Enable alerts + location
        </Button>
        <Button mode="text" onPress={handleDisableBackground}>
          Stop background location
        </Button>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20
  },
  content: {
    gap: 12
  },
  title: {
    fontWeight: "800"
  }
});
