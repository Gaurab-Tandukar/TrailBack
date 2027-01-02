import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import { View, useColorScheme } from "react-native";
import { AnimatedSplashScreen } from "../components/splash";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Layout() {
  const colorScheme = useColorScheme();
  const [splashDone, setSplashDone] = useState(false);

  const handleSplashFinish = useCallback(() => {
    setSplashDone(true);
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={colorScheme === "light" ? "dark" : "light"} />
      <Stack screenOptions={{ headerShown: false }} />
      {!splashDone && <AnimatedSplashScreen onFinish={handleSplashFinish} />}
    </View>
  );
}
