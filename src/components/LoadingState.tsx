import React from "react";
import { StyleSheet, View } from "react-native";
import { ActivityIndicator, Card } from "react-native-paper";

export function LoadingState() {
  return (
    <View style={styles.container}>
      {[1, 2, 3].map((item) => (
        <Card key={item} style={styles.card} />
      ))}
      <ActivityIndicator style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 20
  },
  card: {
    height: 96,
    borderRadius: 20,
    marginHorizontal: 16,
    marginBottom: 12,
    opacity: 0.45
  },
  spinner: {
    marginTop: 16
  }
});
