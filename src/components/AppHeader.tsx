import React from "react";
import { View, StyleSheet } from "react-native";
import { Text, Searchbar, useTheme } from "react-native-paper";
import { useAppStore } from "@/store/useAppStore";

type Props = {
  title: string;
  subtitle?: string;
  showSearch?: boolean;
};

export function AppHeader({ title, subtitle, showSearch = false }: Props) {
  const theme = useTheme();
  const searchQuery = useAppStore((state) => state.searchQuery);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);

  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.title}>
        {title}
      </Text>

      {subtitle ? (
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {subtitle}
        </Text>
      ) : null}

      {showSearch ? (
        <Searchbar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search city or ZIP"
          style={styles.search}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8
  },
  title: {
    fontWeight: "800"
  },
  search: {
    marginTop: 4,
    borderRadius: 18
  }
});
