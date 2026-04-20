export type SupportProviderType = "external-link" | "revenuecat";

export type SupportDecision = "dismissed" | "supported";

export type SupportPromptSnapshot = {
  usageCount: number;
  handled: boolean;
  decision: SupportDecision | null;
  handledAt: string | null;
};

export type SupportFlowResult = {
  status: "opened" | "completed" | "cancelled" | "unavailable";
};

export type SupportProvider = {
  beginOneTimeSupport(): Promise<SupportFlowResult>;
};
