import React, { useEffect, useState } from "react";
import { Linking } from "react-native";
import { Button, Dialog, Portal, Text } from "react-native-paper";
import { useAuth } from "@/providers/AuthProvider";
import { DONATION_URL } from "@/constants/app";
import {
  markDonationPromptCompleted,
  registerAppUseAndCheckDonationPrompt
} from "@/services/donationPrompt";

export function DonationPromptGate() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function trackUsage() {
      if (!user?.uid) return;

      try {
        const result = await registerAppUseAndCheckDonationPrompt(user.uid);

        if (isMounted && result.shouldShowPrompt) {
          setVisible(true);
        }
      } catch (error) {
        console.warn("Donation prompt tracking failed", error);
      }
    }

    trackUsage();

    return () => {
      isMounted = false;
    };
  }, [user?.uid]);

  const closePrompt = async () => {
    if (!user?.uid) {
      setVisible(false);
      return;
    }

    await markDonationPromptCompleted(user.uid);
    setVisible(false);
  };

  const handleDonate = async () => {
    await closePrompt();

    const supported = await Linking.canOpenURL(DONATION_URL);
    if (supported) {
      await Linking.openURL(DONATION_URL);
    }
  };

  if (!user) return null;

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={closePrompt}>
        <Dialog.Title>GasHunter</Dialog.Title>
        <Dialog.Content>
          <Text variant="titleMedium" style={{ marginBottom: 12, fontWeight: "700" }}>
            Do you think this App has helped you?
          </Text>
          <Text variant="bodyMedium">
            If so, please make a one-time $1.00 donation so we can keep this App available for you at no other cost.
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={closePrompt}>Not now</Button>
          <Button mode="contained" onPress={handleDonate}>
            Donate $1.00
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}
