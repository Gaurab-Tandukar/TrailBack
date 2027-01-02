import { router } from "expo-router";
import { useState } from "react";
import { Alert, Button, ScrollView, TextInput } from "react-native";
import { register } from "../../services/auth.service";

export default function Register() {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleRegister() {
    setLoading(true);
    try {
      await register(form);
      Alert.alert("Account created", "You can now log in.");
      router.replace("/login");
    } catch (error) {
      Alert.alert("Registration failed", (error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const input = {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    color: "black",
  };

  return (
    <ScrollView
      style={{ backgroundColor: "white" }}
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
        gap: 12,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <TextInput
        style={input}
        placeholder="First name"
        placeholderTextColor="gray"
        value={form.firstName}
        onChangeText={update("firstName")}
      />
      <TextInput
        style={input}
        placeholder="Last name"
        placeholderTextColor="gray"
        value={form.lastName}
        onChangeText={update("lastName")}
      />
      <TextInput
        style={input}
        placeholder="Email"
        placeholderTextColor="gray"
        autoCapitalize="none"
        keyboardType="email-address"
        value={form.email}
        onChangeText={update("email")}
      />
      <TextInput
        style={input}
        placeholder="Password (8+ characters)"
        placeholderTextColor="gray"
        secureTextEntry
        value={form.password}
        onChangeText={update("password")}
      />
      <Button
        title={loading ? "Creating..." : "Create account"}
        onPress={handleRegister}
        disabled={loading}
      />
      <Button
        title="I already have an account"
        onPress={() => router.replace("/login")}
      />
    </ScrollView>
  );
}
