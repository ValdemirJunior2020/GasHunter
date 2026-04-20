import React, { useState } from "react";
import { router } from "expo-router";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { AuthScaffold } from "@/components/AuthScaffold";
import { signUpWithEmail } from "@/services/auth";

export default function SignupScreen() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      await signUpWithEmail(email, password, displayName);
      router.replace("/(tabs)/map");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold title="Create account" subtitle="Save favorites, price alerts, and station reports across devices.">
      <TextInput label="Name" value={displayName} onChangeText={setDisplayName} />
      <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TextInput label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
      {error ? <HelperText type="error">{error}</HelperText> : null}
      <Button mode="contained" loading={loading} onPress={handleSignup}>
        Create account
      </Button>
      <Text style={{ textAlign: "center" }}>
        Already have an account? <Text onPress={() => router.replace("/(auth)/login")}>Sign in</Text>
      </Text>
    </AuthScaffold>
  );
}
