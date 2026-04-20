import React, { useState } from "react";
import { router } from "expo-router";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { AuthScaffold } from "@/components/AuthScaffold";
import { signInWithEmail } from "@/services/auth";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    try {
      setLoading(true);
      setError("");
      await signInWithEmail(email, password);
      router.replace("/(tabs)/map");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScaffold title="Welcome back" subtitle="Sign in to keep favorites, alerts, and price reports synced.">
      <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      {error ? <HelperText type="error">{error}</HelperText> : null}
      <Button mode="contained" loading={loading} onPress={handleLogin}>
        Sign in
      </Button>
      <Button mode="text" onPress={() => router.push("/(auth)/forgot-password")}>
        Forgot password
      </Button>
      <Text style={{ textAlign: "center" }}>
        New here? <Text onPress={() => router.push("/(auth)/signup")}>Create an account</Text>
      </Text>
    </AuthScaffold>
  );
}
