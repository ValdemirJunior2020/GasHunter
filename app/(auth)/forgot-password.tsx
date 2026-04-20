import React, { useState } from "react";
import { router } from "expo-router";
import { Button, HelperText, TextInput } from "react-native-paper";
import { AuthScaffold } from "@/components/AuthScaffold";
import { sendPasswordReset } from "@/services/auth";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    try {
      setLoading(true);
      setMessage("");
      await sendPasswordReset(email);
      setMessage("Password reset email sent.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not send password reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold title="Reset password" subtitle="Enter your email and we’ll send you a reset link.">
      <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      {message ? <HelperText type="info">{message}</HelperText> : null}
      <Button mode="contained" loading={loading} onPress={handleReset}>
        Send reset email
      </Button>
      <Button mode="text" onPress={() => router.back()}>
        Back
      </Button>
    </AuthScaffold>
  );
}
