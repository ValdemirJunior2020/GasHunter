import React, { useEffect, useState } from "react";
import { Snackbar } from "react-native-paper";
import { useAuth } from "@/providers/AuthProvider";
import {
  SUPPORT_PROMPT_HEADLINE,
  SUPPORT_PROMPT_MESSAGE,
  SUPPORT_PROMPT_TITLE
} from "@/constants/monetization";
import {
  handleSupportPromptDecision,
  launchSupportFlow,
  registerAppUseForSupportPrompt
} from "@/services/monetization/supportService";
import { SupportPromptDialog } from "@/components/SupportPromptDialog";

export function SupportPromptGate() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function trackUsage() {
      if (!user?.uid) return;

      try {
        const result = await registerAppUseForSupportPrompt(user.uid);

        if (active && result.shouldShowPrompt) {
          setVisible(true);
        }
      } catch (error) {
        console.warn("Support prompt tracking failed", error);
      }
    }

    trackUsage();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const dismiss = async () => {
    if (!user?.uid || busy) {
      setVisible(false);
      return;
    }

    await handleSupportPromptDecision(user.uid, "dismissed");
    setVisible(false);
  };

  const supportNow = async () => {
    if (!user?.uid || busy) return;

    try {
      setBusy(true);
      const result = await launchSupportFlow();
      await handleSupportPromptDecision(user.uid, "supported");
      setVisible(false);

      if (result.status === "unavailable") {
        setSnackbarMessage("Support link is not available right now.");
      }
    } catch (error) {
      console.warn("Support flow failed", error);
      setSnackbarMessage("We could not open support right now.");
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <SupportPromptDialog
        visible={visible}
        loading={busy}
        title={SUPPORT_PROMPT_TITLE}
        headline={SUPPORT_PROMPT_HEADLINE}
        message={SUPPORT_PROMPT_MESSAGE}
        onDismiss={dismiss}
        onConfirm={supportNow}
        confirmLabel="Support with $1.00"
        dismissLabel="No thanks"
      />
      <Snackbar visible={Boolean(snackbarMessage)} onDismiss={() => setSnackbarMessage(null)}>
        {snackbarMessage}
      </Snackbar>
    </>
  );
}
