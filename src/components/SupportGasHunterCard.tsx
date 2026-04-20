import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Card, Text, useTheme } from "react-native-paper";
import { useAuth } from "@/providers/AuthProvider";
import { SUPPORT_PROMPT_MESSAGE } from "@/constants/monetization";
import { getSupportStatus, launchSupportFlow } from "@/services/monetization/supportService";

export function SupportGasHunterCard() {
  const { user } = useAuth();
  const theme = useTheme();
  const [usageCount, setUsageCount] = useState(0);
  const [handled, setHandled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadStatus() {
      if (!user?.uid) return;
      const snapshot = await getSupportStatus(user.uid);

      if (!active) return;
      setUsageCount(snapshot.usageCount);
      setHandled(snapshot.handled);
    }

    loadStatus();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const handleSupport = async () => {
    try {
      setLoading(true);
      await launchSupportFlow();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={styles.card}>
      <Card.Content style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          Support GasHunter
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {SUPPORT_PROMPT_MESSAGE}
        </Text>
        <View style={styles.metaRow}>
          <Text variant="labelMedium">Your tracked uses: {usageCount}</Text>
          <Text variant="labelMedium">Prompt handled: {handled ? "Yes" : "No"}</Text>
        </View>
        <Button mode="contained-tonal" onPress={handleSupport} loading={loading} disabled={loading}>
          Support with $1.00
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
  },
  metaRow: {
    gap: 4
  }
});
