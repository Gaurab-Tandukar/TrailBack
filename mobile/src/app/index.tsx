import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Button, Text, View } from "react-native";
import { logout } from "../services/auth.service";
import { getRefreshToken } from "../services/tokenStorage";

export default function Home() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    getRefreshToken()
      .then((token) => {
        if (active) setLoggedIn(Boolean(token));
      })
      .catch(() => {
        if (active) setLoggedIn(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  if (loggedIn === null) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "white",
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  if (!loggedIn) return <Redirect href="/login" />;

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
        backgroundColor: "white",
      }}
    >
      <Text style={{ color: "black", fontSize: 20 }}>Logged in</Text>
      <Button title="Log out" onPress={handleLogout} />
    </View>
  );
}
