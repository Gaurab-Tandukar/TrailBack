import { Canvas } from "@shopify/react-native-skia";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { StyleSheet, View, useColorScheme, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SplashBackground } from "./SplashBackground";
import { SplashLogo } from "./SplashLogo";
import { SplashTrail } from "./SplashTrail";
import { getSplashTheme } from "./splashTheme";

export type AnimatedSplashScreenProps = {
  onFinish: () => void;
};

const START_DELAY_MS = 80;
const TRAIL_DURATION_MS = 2300;
const LOGO_DELAY_MS = 380;
const LOGO_DURATION_MS = 750;
const HOLD_AFTER_DRAW_MS = 1150;
const EXIT_FADE_MS = 450;

export function AnimatedSplashScreen({ onFinish }: AnimatedSplashScreenProps) {
  const colorScheme = useColorScheme();
  const theme = getSplashTheme(colorScheme);
  const { width, height } = useWindowDimensions();

  const trailProgress = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.94);
  const screenOpacity = useSharedValue(1);

  useEffect(() => {
    // Hide the static native splash as soon as our animated Skia splash renders
    SplashScreen.hideAsync().catch(() => {});

    trailProgress.value = withDelay(
      START_DELAY_MS,
      withTiming(1, {
        duration: TRAIL_DURATION_MS,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      }),
    );

    logoOpacity.value = withDelay(
      START_DELAY_MS + LOGO_DELAY_MS,
      withTiming(1, {
        duration: LOGO_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }),
    );

    logoScale.value = withDelay(
      START_DELAY_MS + LOGO_DELAY_MS,
      withTiming(1, {
        duration: LOGO_DURATION_MS,
        easing: Easing.out(Easing.cubic),
      }),
    );

    const fadeStart = START_DELAY_MS + TRAIL_DURATION_MS + HOLD_AFTER_DRAW_MS;
    screenOpacity.value = withDelay(
      fadeStart,
      withTiming(0, {
        duration: EXIT_FADE_MS,
        easing: Easing.out(Easing.quad),
      }),
    );

    const doneTimer = setTimeout(onFinish, fadeStart + EXIT_FADE_MS);
    return () => clearTimeout(doneTimer);
  }, [logoOpacity, logoScale, onFinish, screenOpacity, trailProgress]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: screenOpacity.value,
  }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: theme.background, zIndex: 999 },
        containerStyle,
      ]}
      pointerEvents="none"
    >
      {/* Static contour map cached in its own hardware-backed layer so it never re-draws per frame */}
      <View style={StyleSheet.absoluteFill} renderToHardwareTextureAndroid>
        <Canvas style={{ width, height }}>
          <SplashBackground width={width} height={height} theme={theme} />
        </Canvas>
      </View>

      {/* Lightweight animated foreground layer: trail, checkpoints, and logo */}
      <Canvas style={[StyleSheet.absoluteFill, { width, height }]}>
        <SplashTrail
          width={width}
          height={height}
          progress={trailProgress}
          theme={theme}
        />
        <SplashLogo
          width={width}
          height={height}
          opacity={logoOpacity}
          scale={logoScale}
          theme={theme}
        />
      </Canvas>
    </Animated.View>
  );
}
