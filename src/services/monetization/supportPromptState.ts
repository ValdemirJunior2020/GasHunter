import AsyncStorage from "@react-native-async-storage/async-storage";
import { SUPPORT_PROMPT_THRESHOLD } from "@/constants/monetization";
import type { SupportDecision, SupportPromptSnapshot } from "@/services/monetization/types";

const USAGE_COUNT_PREFIX = "@gashunter:support_usage_count:";
const SUPPORT_DECISION_PREFIX = "@gashunter:support_decision:";
const SUPPORT_HANDLED_AT_PREFIX = "@gashunter:support_handled_at:";

const usageCountKey = (userId: string) => `${USAGE_COUNT_PREFIX}${userId}`;
const decisionKey = (userId: string) => `${SUPPORT_DECISION_PREFIX}${userId}`;
const handledAtKey = (userId: string) => `${SUPPORT_HANDLED_AT_PREFIX}${userId}`;

export async function getSupportPromptSnapshot(userId: string): Promise<SupportPromptSnapshot> {
  const [usageCountValue, decision, handledAt] = await Promise.all([
    AsyncStorage.getItem(usageCountKey(userId)),
    AsyncStorage.getItem(decisionKey(userId)),
    AsyncStorage.getItem(handledAtKey(userId))
  ]);

  return {
    usageCount: Number.parseInt(usageCountValue ?? "0", 10),
    handled: typeof decision === "string",
    decision: decision === "dismissed" || decision === "supported" ? decision : null,
    handledAt: handledAt ?? null
  };
}

export async function registerSupportEligibleUse(userId: string) {
  const snapshot = await getSupportPromptSnapshot(userId);
  const nextUsageCount = snapshot.usageCount + 1;

  await AsyncStorage.setItem(usageCountKey(userId), String(nextUsageCount));

  return {
    usageCount: nextUsageCount,
    shouldShowPrompt: !snapshot.handled && nextUsageCount >= SUPPORT_PROMPT_THRESHOLD
  };
}

export async function markSupportPromptHandled(userId: string, decision: SupportDecision) {
  const handledAt = new Date().toISOString();

  await Promise.all([
    AsyncStorage.setItem(decisionKey(userId), decision),
    AsyncStorage.setItem(handledAtKey(userId), handledAt)
  ]);
}

export async function resetSupportPromptState(userId: string) {
  await Promise.all([
    AsyncStorage.removeItem(usageCountKey(userId)),
    AsyncStorage.removeItem(decisionKey(userId)),
    AsyncStorage.removeItem(handledAtKey(userId))
  ]);
}
