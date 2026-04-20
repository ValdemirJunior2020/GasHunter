import { SUPPORT_PROVIDER } from "@/constants/monetization";
import { ExternalLinkSupportProvider } from "@/services/monetization/providers/externalLinkSupportProvider";
import { RevenueCatSupportProvider } from "@/services/monetization/providers/revenueCatSupportProvider";
import {
  getSupportPromptSnapshot,
  markSupportPromptHandled,
  registerSupportEligibleUse,
  resetSupportPromptState
} from "@/services/monetization/supportPromptState";
import type { SupportDecision, SupportProvider } from "@/services/monetization/types";

function getSupportProvider(): SupportProvider {
  if (SUPPORT_PROVIDER === "revenuecat") {
    return new RevenueCatSupportProvider();
  }

  return new ExternalLinkSupportProvider();
}

export async function registerAppUseForSupportPrompt(userId: string) {
  return registerSupportEligibleUse(userId);
}

export async function handleSupportPromptDecision(userId: string, decision: SupportDecision) {
  await markSupportPromptHandled(userId, decision);
}

export async function launchSupportFlow() {
  const provider = getSupportProvider();
  return provider.beginOneTimeSupport();
}

export async function getSupportStatus(userId: string) {
  return getSupportPromptSnapshot(userId);
}

export async function resetSupportStatus(userId: string) {
  return resetSupportPromptState(userId);
}
