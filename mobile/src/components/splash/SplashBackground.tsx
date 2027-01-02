import { Group, Path, RadialGradient, Rect, Skia, vec } from "@shopify/react-native-skia";
import React, { useMemo } from "react";
import {
  BACKGROUND_MAP_MAJOR_SVG_PATH,
  BACKGROUND_MAP_MINOR_SVG_PATH,
  BRANDING_VIEWBOX,
} from "./splashAssets";
import type { SplashTheme } from "./splashTheme";

type SplashBackgroundProps = {
  width: number;
  height: number;
  theme: SplashTheme;
};

const GRID_COLS = 5;
const GRID_ROWS = 9;
const PLUS_HALF = 3.5;
const MAP_ZOOM = 1.28;

export function SplashBackground({ width, height, theme }: SplashBackgroundProps) {
  const { minorPath, majorPath, gridPath, scale, offsetX, offsetY } = useMemo(() => {
    const vb = BRANDING_VIEWBOX.backgroundMap;
    const s = Math.max(width / vb.width, height / vb.height) * MAP_ZOOM;
    const ox = (width - vb.width * s) / 2;
    const oy = (height - vb.height * s) / 2;

    const minor = Skia.Path.MakeFromSVGString(BACKGROUND_MAP_MINOR_SVG_PATH);
    const major = Skia.Path.MakeFromSVGString(BACKGROUND_MAP_MAJOR_SVG_PATH);

    const gridCommands: string[] = [];
    const stepX = width / GRID_COLS;
    const stepY = height / GRID_ROWS;
    for (let r = 1; r < GRID_ROWS; r++) {
      for (let c = 1; c < GRID_COLS; c++) {
        const cx = c * stepX;
        const cy = r * stepY;
        gridCommands.push(
          `M${cx - PLUS_HALF} ${cy}L${cx + PLUS_HALF} ${cy}M${cx} ${cy - PLUS_HALF}L${cx} ${cy + PLUS_HALF}`,
        );
      }
    }
    const grid = Skia.Path.MakeFromSVGString(gridCommands.join(""));

    return { minorPath: minor, majorPath: major, gridPath: grid, scale: s, offsetX: ox, offsetY: oy };
  }, [width, height]);

  const haloRadius = Math.min(width, height) * 0.44;

  return (
    <Group>
      <Rect x={0} y={0} width={width} height={height} color={theme.background} />

      <Group transform={[{ translateX: offsetX }, { translateY: offsetY }, { scale }]}>
        {minorPath && (
          <Path
            path={minorPath}
            color={theme.contourMinor}
            style="stroke"
            strokeWidth={1}
            strokeCap="round"
            strokeJoin="round"
          />
        )}
        {majorPath && (
          <Path
            path={majorPath}
            color={theme.contourMajor}
            style="stroke"
            strokeWidth={1.5}
            strokeCap="round"
            strokeJoin="round"
          />
        )}
      </Group>

      {gridPath && (
        <Path
          path={gridPath}
          color={theme.gridMark}
          style="stroke"
          strokeWidth={1}
          strokeCap="round"
        />
      )}

      {/* Soft halo so the contour lines fade cleanly behind the centered logo */}
      <Rect x={0} y={0} width={width} height={height}>
        <RadialGradient
          c={vec(width / 2, height / 2)}
          r={haloRadius}
          colors={[theme.haloInner, theme.haloInner, theme.haloOuter]}
          positions={[0, 0.38, 1]}
        />
      </Rect>
    </Group>
  );
}
