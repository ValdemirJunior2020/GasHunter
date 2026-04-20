import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "@/constants/storage";

export function useOnboarding() {
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEYS.onboardingComplete)
      .then((value) => {
        setCompleted(value === "true");
      })
      .finally(() => setLoading(false));
  }, []);

  const finishOnboarding = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingComplete, "true");
    setCompleted(true);
  };

  return {
    loading,
    completed,
    finishOnboarding
  };
}
