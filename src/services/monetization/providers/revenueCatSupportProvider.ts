import type { SupportFlowResult, SupportProvider } from "@/services/monetization/types";

/**
 * RevenueCat placeholder.
 *
 * Later, install `react-native-purchases` and implement this provider by:
 * 1. Configuring Purchases in app startup.
 * 2. Fetching the support offering.
 * 3. Purchasing the one-time support package.
 * 4. Optionally checking the `supporter` entitlement before offering it again.
 */
export class RevenueCatSupportProvider implements SupportProvider {
  async beginOneTimeSupport(): Promise<SupportFlowResult> {
    throw new Error("RevenueCat provider is not connected yet.");
  }
}
