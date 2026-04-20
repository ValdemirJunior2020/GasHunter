import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/providers/AuthProvider";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function IndexScreen() {
  const { user, initializing } = useAuth();
  const onboarding = useOnboarding();

  useEffect(() => {
    if (initializing || onboarding.loading) return;

    if (!onboarding.completed) {
      router.replace("/onboarding");
      return;
    }

    if (!user) {
      router.replace("/(auth)/login");
      return;
    }

    router.replace("/(tabs)/map");
  }, [user, initializing, onboarding.loading, onboarding.completed]);

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator />
    </View>
  );
}
