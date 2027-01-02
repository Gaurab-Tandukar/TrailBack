import {
  Circle,
  DashPathEffect,
  Group,
  Line,
  Path,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import React, { useMemo } from "react";
import { SharedValue, useDerivedValue } from "react-native-reanimated";
import { BRANDING_VIEWBOX, TRAIL_CURVE_SVG_PATH } from "./splashAssets";
import type { SplashTheme } from "./splashTheme";

type SplashTrailProps = {
  width: number;
  height: number;
  progress: SharedValue<number>;
  theme: SplashTheme;
};

type CheckpointNode = {
  x: number;
  y: number;
  at: number;
  kind: "start" | "waypoint" | "end";
};

// Reference anchor points from dashed-lines.svg (viewBox 326 x 704)
const CHECKPOINT_ANCHORS: { x: number; y: number; kind: CheckpointNode["kind"] }[] = [
  { x: 44, y: 660, kind: "start" },
  { x: 274, y: 536, kind: "waypoint" },
  { x: 56, y: 354, kind: "waypoint" },
  { x: 178, y: 160, kind: "waypoint" },
  { x: 282, y: 44, kind: "end" },
];

function computeCheckpointProgress(
  path: ReturnType<typeof Skia.Path.Make>,
  anchors: typeof CHECKPOINT_ANCHORS,
): CheckpointNode[] {
  const iter = Skia.ContourMeasureIter(path, false, 1);
  const contour = iter.next();
  if (!contour) {
    return anchors.map((a, i) => ({ ...a, at: i / (anchors.length - 1) }));
  }

  const totalLen = contour.length();
  const samples = 120;
  const pts: { x: number; y: number; t: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const p = contour.getPosTan(t * totalLen)[0];
    pts.push({ x: p.x, y: p.y, t });
  }

  return anchors.map((a) => {
    if (a.kind === "start") return { ...a, at: 0 };
    if (a.kind === "end") return { ...a, at: 1 };
    let bestT = 0;
    let bestDist = Infinity;
    for (const p of pts) {
      const d = (p.x - a.x) * (p.x - a.x) + (p.y - a.y) * (p.y - a.y);
      if (d < bestDist) {
        bestDist = d;
        bestT = p.t;
      }
    }
    return { ...a, at: bestT };
  });
}

function Checkpoint({
  node,
  progress,
  theme,
}: {
  node: CheckpointNode;
  progress: SharedValue<number>;
  theme: SplashTheme;
}) {
  const appear = useDerivedValue(() => {
    const window = node.kind === "start" ? 0.09 : 0.09;
    const raw = (progress.value - Math.max(0, node.at - 0.025)) / window;
    const clamped = Math.max(0, Math.min(1, raw));
    // Gentle ease-out overshoot for a smooth, fluid pop-in
    const c1 = 1.1;
    const c3 = c1 + 1;
    return node.kind === "start"
      ? 1 - Math.pow(1 - clamped, 3)
      : 1 + c3 * Math.pow(clamped - 1, 3) + c1 * Math.pow(clamped - 1, 2);
  });

  const opacity = useDerivedValue(() => {
    const raw = (progress.value - Math.max(0, node.at - 0.035)) / 0.055;
    return Math.max(0, Math.min(1, raw));
  });

  const transform = useDerivedValue(() => [{ scale: Math.max(0, appear.value) }]);

  if (node.kind === "start") {
    return (
      <Group origin={vec(node.x, node.y)} transform={transform} opacity={opacity}>
        <Circle
          cx={node.x}
          cy={node.y}
          r={9}
          color={theme.startRing}
          style="stroke"
          strokeWidth={1.2}
        />
        <Circle cx={node.x} cy={node.y} r={3.5} color={theme.trail} />
      </Group>
    );
  }

  if (node.kind === "end") {
    return (
      <Group origin={vec(node.x, node.y)} transform={transform} opacity={opacity}>
        {/* Faint dashed outer target ring */}
        <Circle
          cx={node.x}
          cy={node.y}
          r={19}
          color={theme.startRing}
          style="stroke"
          strokeWidth={1.1}
        >
          <DashPathEffect intervals={[3, 3]} />
        </Circle>
        {/* Inner solid ring with background fill so trail ends cleanly */}
        <Circle cx={node.x} cy={node.y} r={13} color={theme.background} />
        <Circle
          cx={node.x}
          cy={node.y}
          r={13}
          color={theme.trail}
          style="stroke"
          strokeWidth={1.4}
        />
        {/* Crisp destination X */}
        <Line
          p1={vec(node.x - 6.5, node.y - 6.5)}
          p2={vec(node.x + 6.5, node.y + 6.5)}
          color={theme.trail}
          style="stroke"
          strokeWidth={2.4}
          strokeCap="round"
        />
        <Line
          p1={vec(node.x + 6.5, node.y - 6.5)}
          p2={vec(node.x - 6.5, node.y + 6.5)}
          color={theme.trail}
          style="stroke"
          strokeWidth={2.4}
          strokeCap="round"
        />
      </Group>
    );
  }

  // Intermediate waypoint: subtle halo background + crisp ring + dot
  return (
    <Group origin={vec(node.x, node.y)} transform={transform} opacity={opacity}>
      <Circle cx={node.x} cy={node.y} r={7.5} color={theme.background} />
      <Circle
        cx={node.x}
        cy={node.y}
        r={6.8}
        color={theme.trail}
        style="stroke"
        strokeWidth={1.5}
      />
      <Circle cx={node.x} cy={node.y} r={2.3} color={theme.trail} />
    </Group>
  );
}

export function SplashTrail({ width, height, progress, theme }: SplashTrailProps) {
  const { trailPath, checkpoints, scale, offsetX, offsetY } = useMemo(() => {
    const vb = BRANDING_VIEWBOX.trail;
    const targetW = width * 0.84;
    const targetH = height * 0.84;
    const s = Math.min(targetW / vb.width, targetH / vb.height);
    const ox = (width - vb.width * s) / 2;
    const oy = (height - vb.height * s) / 2;

    const path = Skia.Path.MakeFromSVGString(TRAIL_CURVE_SVG_PATH) ?? Skia.Path.Make();
    const nodes = computeCheckpointProgress(path, CHECKPOINT_ANCHORS);

    return { trailPath: path, checkpoints: nodes, scale: s, offsetX: ox, offsetY: oy };
  }, [width, height]);

  return (
    <Group transform={[{ translateX: offsetX }, { translateY: offsetY }, { scale }]}>
      <Path
        path={trailPath}
        color={theme.trail}
        style="stroke"
        strokeWidth={1.8}
        strokeCap="round"
        start={0}
        end={progress}
      >
        <DashPathEffect intervals={[1.2, 6.2]} />
      </Path>

      {checkpoints.map((node, index) => (
        <Checkpoint key={index} node={node} progress={progress} theme={theme} />
      ))}
    </Group>
  );
}
