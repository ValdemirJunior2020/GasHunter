import { Linking } from "react-native";
import { SUPPORT_EXTERNAL_URL } from "@/constants/monetization";
import type { SupportFlowResult, SupportProvider } from "@/services/monetization/types";

export class ExternalLinkSupportProvider implements SupportProvider {
  async beginOneTimeSupport(): Promise<SupportFlowResult> {
    const supported = await Linking.canOpenURL(SUPPORT_EXTERNAL_URL);

    if (!supported) {
      return { status: "unavailable" };
    }

    await Linking.openURL(SUPPORT_EXTERNAL_URL);
    return { status: "opened" };
  }
}
