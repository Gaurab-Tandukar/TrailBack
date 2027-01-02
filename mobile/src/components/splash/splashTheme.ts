export type SplashTheme = {
  background: string;
  ink: string;
  contourMinor: string;
  contourMajor: string;
  gridMark: string;
  trail: string;
  startRing: string;
  haloInner: string;
  haloOuter: string;
  logoGlowInner: string;
  logoGlowMid: string;
  logoGlowOuter: string;
};

export const DARK_SPLASH_THEME: SplashTheme = {
  background: "#0A0B0E",
  ink: "#FFFFFF",
  contourMinor: "rgba(255, 255, 255, 0.08)",
  contourMajor: "rgba(255, 255, 255, 0.16)",
  gridMark: "rgba(255, 255, 255, 0.08)",
  trail: "#FFFFFF",
  startRing: "rgba(255, 255, 255, 0.32)",
  haloInner: "rgba(10, 11, 14, 0.96)",
  haloOuter: "rgba(10, 11, 14, 0)",
  logoGlowInner: "rgba(255, 255, 255, 0.22)",
  logoGlowMid: "rgba(255, 255, 255, 0.06)",
  logoGlowOuter: "rgba(255, 255, 255, 0)",
};

export const LIGHT_SPLASH_THEME: SplashTheme = {
  background: "#F9F9F7",
  ink: "#0D1520",
  contourMinor: "rgba(13, 21, 32, 0.045)",
  contourMajor: "rgba(13, 21, 32, 0.095)",
  gridMark: "rgba(13, 21, 32, 0.07)",
  trail: "#0D1520",
  startRing: "rgba(13, 21, 32, 0.26)",
  haloInner: "rgba(249, 249, 247, 0.96)",
  haloOuter: "rgba(249, 249, 247, 0)",
  logoGlowInner: "rgba(13, 21, 32, 0.12)",
  logoGlowMid: "rgba(13, 21, 32, 0.03)",
  logoGlowOuter: "rgba(13, 21, 32, 0)",
};

export function getSplashTheme(scheme: "light" | "dark" | null | undefined): SplashTheme {
  return scheme === "light" ? LIGHT_SPLASH_THEME : DARK_SPLASH_THEME;
}
