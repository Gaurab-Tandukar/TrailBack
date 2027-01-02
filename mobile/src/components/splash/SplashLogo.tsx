import { Circle, Group, Path, RadialGradient, Skia, vec } from "@shopify/react-native-skia";
import React, { useMemo } from "react";
import { SharedValue, useDerivedValue } from "react-native-reanimated";
import { BRANDING_VIEWBOX, LOGO_SVG_PATH } from "./splashAssets";
import type { SplashTheme } from "./splashTheme";

type SplashLogoProps = {
  width: number;
  height: number;
  opacity: SharedValue<number>;
  scale: SharedValue<number>;
  theme: SplashTheme;
};

export function SplashLogo({ width, height, opacity, scale, theme }: SplashLogoProps) {
  const { logoPath, baseScale, offsetX, offsetY, glowRadius } = useMemo(() => {
    const vb = BRANDING_VIEWBOX.logo;
    const desiredWidth = Math.min(width * 0.46, 190);
    const s = desiredWidth / vb.width;
    const ox = (width - vb.width * s) / 2;
    const oy = (height - vb.height * s) / 2;
    const path = Skia.Path.MakeFromSVGString(LOGO_SVG_PATH);
    return {
      logoPath: path,
      baseScale: s,
      offsetX: ox,
      offsetY: oy,
      glowRadius: desiredWidth * 0.58,
    };
  }, [width, height]);

  const animTransform = useDerivedValue(() => [{ scale: scale.value }]);

  if (!logoPath) return null;

  const cx = width / 2;
  const cy = height / 2;

  return (
    <Group origin={vec(cx, cy)} transform={animTransform} opacity={opacity}>
      {/* Soft GPU-composited radial glow around the logo (zero blur overhead) */}
      <Circle cx={cx} cy={cy} r={glowRadius}>
        <RadialGradient
          c={vec(cx, cy)}
          r={glowRadius}
          colors={[theme.logoGlowInner, theme.logoGlowMid, theme.logoGlowOuter]}
          positions={[0, 0.45, 1]}
        />
      </Circle>

      <Group transform={[{ translateX: offsetX }, { translateY: offsetY }, { scale: baseScale }]}>
        <Path path={logoPath} color={theme.ink} style="fill" fillType="evenOdd" />
      </Group>
    </Group>
  );
}
