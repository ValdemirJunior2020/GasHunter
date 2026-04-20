import AsyncStorage from "@react-native-async-storage/async-storage";
import { DONATION_PROMPT_THRESHOLD } from "@/constants/app";

const USAGE_COUNT_PREFIX = "@gashunter:usage_count:";
const DONATION_COMPLETED_PREFIX = "@gashunter:donation_prompt_completed:";

const usageCountKey = (userId: string) => `${USAGE_COUNT_PREFIX}${userId}`;
const donationCompletedKey = (userId: string) => `${DONATION_COMPLETED_PREFIX}${userId}`;

export async function registerAppUseAndCheckDonationPrompt(userId: string) {
  const [storedCount, promptCompleted] = await Promise.all([
    AsyncStorage.getItem(usageCountKey(userId)),
    AsyncStorage.getItem(donationCompletedKey(userId))
  ]);

  const nextCount = Number.parseInt(storedCount ?? "0", 10) + 1;

  await AsyncStorage.setItem(usageCountKey(userId), String(nextCount));

  return {
    usageCount: nextCount,
    shouldShowPrompt: promptCompleted !== "true" && nextCount >= DONATION_PROMPT_THRESHOLD
  };
}

export async function markDonationPromptCompleted(userId: string) {
  await AsyncStorage.setItem(donationCompletedKey(userId), "true");
}

export async function getUsageCount(userId: string) {
  const storedCount = await AsyncStorage.getItem(usageCountKey(userId));
  return Number.parseInt(storedCount ?? "0", 10);
}

export async function resetDonationPromptState(userId: string) {
  await Promise.all([
    AsyncStorage.removeItem(usageCountKey(userId)),
    AsyncStorage.removeItem(donationCompletedKey(userId))
  ]);
}
