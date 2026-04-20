import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { Button, Card, Dialog, Portal, Text, TextInput } from "react-native-paper";
import { deleteAccountWithPassword } from "@/services/auth";

export function DeleteAccountCard() {
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const confirmDelete = async () => {
    try {
      setLoading(true);
      setError("");
      await deleteAccountWithPassword(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <Text variant="titleMedium" style={styles.title}>
            Delete account
          </Text>
          <Text variant="bodyMedium">
            For security, you must re-enter your password before account deletion.
          </Text>
          <Button mode="contained-tonal" onPress={() => setVisible(true)}>
            Delete my account
          </Button>
        </Card.Content>
      </Card>

      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Delete account</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Current password"
              value={password}
              secureTextEntry
              onChangeText={setPassword}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setVisible(false)}>Cancel</Button>
            <Button loading={loading} onPress={confirmDelete} textColor="#DC2626">
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20
  },
  content: {
    gap: 12
  },
  title: {
    fontWeight: "800"
  },
  error: {
    marginTop: 8,
    color: "#DC2626"
  }
});
