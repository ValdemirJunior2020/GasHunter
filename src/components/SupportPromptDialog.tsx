import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Button, Dialog, Portal, Text, useTheme } from "react-native-paper";

type Props = {
  visible: boolean;
  loading?: boolean;
  title: string;
  headline: string;
  message: string;
  dismissLabel: string;
  confirmLabel: string;
  onDismiss: () => void;
  onConfirm: () => void;
};

export function SupportPromptDialog({
  visible,
  loading = false,
  title,
  headline,
  message,
  dismissLabel,
  confirmLabel,
  onDismiss,
  onConfirm
}: Props) {
  const theme = useTheme();

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={loading ? undefined : onDismiss} style={styles.dialog}>
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Content>
          <Text variant="titleMedium" style={styles.headline}>
            {headline}
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {message}
          </Text>

          {loading ? (
            <View style={styles.loaderWrap}>
              <ActivityIndicator />
            </View>
          ) : null}
        </Dialog.Content>
        <Dialog.Actions>
          <Button disabled={loading} onPress={onDismiss}>
            {dismissLabel}
          </Button>
          <Button mode="contained" disabled={loading} onPress={onConfirm}>
            {confirmLabel}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const styles = StyleSheet.create({
  dialog: {
    borderRadius: 24
  },
  headline: {
    fontWeight: "800",
    marginBottom: 12
  },
  loaderWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18
  }
});
