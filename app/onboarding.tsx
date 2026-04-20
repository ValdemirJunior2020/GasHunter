// C:\Users\Valdemir Goncalves\Downloads\GasHunter-expo55-support-architecture-fixed-deps\app\onboarding.tsx
import React, { useMemo, useRef, useState } from "react";
import {
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { router } from "expo-router";
import { useOnboarding } from "@/hooks/useOnboarding";

const { width } = Dimensions.get("window");

const slides = [
  {
    title: "Find the cheapest gas nearby",
    body: "See nearby fuel stations on a live map, sort by price, and avoid overpaying.",
  },
  {
    title: "Privacy-first by design",
    body: "No ads. No tracking. Your location is used only to help you find fuel and optional alerts.",
  },
  {
    title: "Community pricing, smarter savings",
    body: "Report fresh prices, track your favorites, and get notified when prices drop.",
  },
];

export default function OnboardingScreen() {
  const [page, setPage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const { finishOnboarding } = useOnboarding();

  const isLastPage = useMemo(() => page === slides.length - 1, [page]);

  const goToPage = (nextPage: number) => {
    scrollRef.current?.scrollTo({
      x: nextPage * width,
      animated: true,
    });
    setPage(nextPage);
  };

  const handleContinue = async () => {
    if (!isLastPage) {
      goToPage(page + 1);
      return;
    }

    await finishOnboarding();
    router.replace("/(auth)/login");
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextPage = Math.round(offsetX / width);
    setPage(nextPage);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScrollEnd}
        contentContainerStyle={styles.scrollContent}
      >
        {slides.map((slide, index) => (
          <View key={index} style={styles.page}>
            <Card style={styles.card}>
              <Card.Content style={styles.content}>
                <Text variant="displaySmall" style={styles.emoji}>
                  ⛽
                </Text>

                <Text variant="headlineMedium" style={styles.title}>
                  {slide.title}
                </Text>

                <Text variant="bodyLarge" style={styles.body}>
                  {slide.body}
                </Text>
              </Card.Content>
            </Card>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === page && styles.dotActive]}
            />
          ))}
        </View>

        <Button mode="contained" onPress={handleContinue}>
          {isLastPage ? "Get started" : "Continue"}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 48,
  },
  scrollContent: {
    flexGrow: 1,
  },
  page: {
    width,
    flex: 1,
  },
  card: {
    flex: 1,
    margin: 20,
    borderRadius: 28,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    gap: 20,
  },
  emoji: {
    textAlign: "center",
  },
  title: {
    textAlign: "center",
    fontWeight: "900",
  },
  body: {
    textAlign: "center",
    lineHeight: 28,
  },
  footer: {
    padding: 20,
    gap: 12,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#CBD5E1",
  },
  dotActive: {
    backgroundColor: "#22C55E",
    width: 28,
  },
});