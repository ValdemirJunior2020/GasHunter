import React from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Button, Card, SegmentedButtons, Text } from "react-native-paper";
import { useAuth } from "@/providers/AuthProvider";
import { signOutUser } from "@/services/auth";
import { useAppStore } from "@/store/useAppStore";
import { PriceAlertManager } from "@/components/PriceAlertManager";
import { DeleteAccountCard } from "@/components/DeleteAccountCard";
import { PermissionCard } from "@/components/PermissionCard";
import { SupportGasHunterCard } from "@/components/SupportGasHunterCard";

export default function ProfileTabScreen() {
  const { user } = useAuth();
  const themePreference = useAppStore((state) => state.themePreference);
  const setThemePreference = useAppStore((state) => state.setThemePreference);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <Text variant="headlineSmall" style={styles.title}>
            Profile
          </Text>
          <Text variant="bodyLarge">{user?.displayName || "GasHunter User"}</Text>
          <Text variant="bodyMedium">{user?.email}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <Text variant="titleMedium" style={styles.title}>
            Appearance
          </Text>
          <SegmentedButtons
            value={themePreference}
            onValueChange={(value) => setThemePreference(value as "system" | "light" | "dark")}
            buttons={[
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" }
            ]}
          />
        </Card.Content>
      </Card>

      <PermissionCard />
      <SupportGasHunterCard />
      <PriceAlertManager />
      <DeleteAccountCard />

      <Button mode="contained-tonal" onPress={signOutUser}>
        Sign out
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 120
  },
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
