import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthScaffold({ title, subtitle, children }: Props) {
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          <Text variant="displaySmall" style={styles.logo}>
            ⛽
          </Text>
          <Text variant="headlineMedium" style={styles.title}>
            {title}
          </Text>
          <Text variant="bodyLarge" style={styles.subtitle}>
            {subtitle}
          </Text>
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1
  },
  container: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center"
  },
  inner: {
    gap: 14
  },
  logo: {
    textAlign: "center"
  },
  title: {
    fontWeight: "900",
    textAlign: "center"
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 16
  }
});
