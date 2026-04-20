import React, { useMemo } from "react";
import { ThemeProvider, DarkTheme as NavigationDarkTheme, DefaultTheme as NavigationLightTheme } from "@react-navigation/native";
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme, adaptNavigationTheme } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useColorScheme } from "react-native";
import { AuthProvider } from "@/providers/AuthProvider";
import { useAppStore } from "@/store/useAppStore";

const { LightTheme, DarkTheme } = adaptNavigationTheme({
  reactNavigationLight: NavigationLightTheme,
  reactNavigationDark: NavigationDarkTheme
});

export function AppProviders({ children }: React.PropsWithChildren) {
  const systemScheme = useColorScheme();
  const themePreference = useAppStore((state) => state.themePreference);

  const isDark =
    themePreference === "system" ? systemScheme === "dark" : themePreference === "dark";

  const theme = useMemo(() => {
    const basePaper = isDark ? MD3DarkTheme : MD3LightTheme;
    const baseNavigation = isDark ? DarkTheme : LightTheme;

    return {
      ...basePaper,
      ...baseNavigation,
      colors: {
        ...basePaper.colors,
        ...baseNavigation.colors,
        primary: "#22C55E",
        secondary: "#0EA5E9",
        tertiary: "#F59E0B",
        background: isDark ? "#020617" : "#F8FAFC",
        surface: isDark ? "#0F172A" : "#FFFFFF"
      }
    };
  }, [isDark]);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PaperProvider theme={theme}>
          <ThemeProvider value={theme}>{children}</ThemeProvider>
        </PaperProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
