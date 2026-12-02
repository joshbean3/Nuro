import {
  Canvas,
  Circle,
  DashPathEffect,
  Group,
  Line,
  Path,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { areaLabel } from '@/copy/today';
import { youCopy } from '@/copy/you';
import type { FocusArea } from '@/domain/habits';
import type { MapState } from '@/domain/map';
import { color } from '@/theme/tokens';
import { Text } from '@/ui/Text';

const HEIGHT = 300;
/** Fixed fan order, left to right (v1 fixed layout, FRAMEWORK §11). */
const ORDER: FocusArea[] = ['sleep', 'move', 'learn', 'read', 'write', 'stillness', 'connect'];

function tipFor(i: number, w: number) {
  const angle = Math.PI * (0.92 - (0.84 * i) / (ORDER.length - 1));
  const r = Math.min(w * 0.44, HEIGHT * 0.78);
  return { x: w / 2 + Math.cos(angle) * r, y: HEIGHT - 24 - Math.sin(angle) * r };
}

/** The practice map: a fan of branches that glow with reps and fade with rest. */
export function PracticeMap({ state }: { state: MapState }) {
  const [width, setWidth] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const geo = useMemo(() => {
    if (!width) return null;
    const base = { x: width / 2, y: HEIGHT - 24 };
    const tips = new Map(ORDER.map((a, i) => [a, tipFor(i, width)]));
    const paths = ORDER.map((area) => {
      const tip = tips.get(area)!;
      const path = Skia.PathBuilder.Make()
        .moveTo(base.x, base.y)
        .quadTo(base.x + (tip.x - base.x) * 0.15, tip.y + (base.y - tip.y) * 0.45, tip.x, tip.y)
        .build();
      return { area, path, tip };
    });
    return { base, tips, paths };
  }, [width]);

  const byArea = new Map(state.branches.map((b) => [b.area, b]));
  const summary = state.branches
    .filter((b) => b.lifetimeReps > 0)
    .map(
      (b) =>
        `${areaLabel[b.area]}: ${youCopy.state(b.brightness, b.dormant)}, ${b.lifetimeReps} reps`,
    );

  return (
    <View
      onLayout={onLayout}
      style={styles.wrap}
      accessible
      accessibilityRole="image"
      accessibilityLabel={youCopy.a11ySummary(summary)}
    >
      {geo ? (
        <>
          <Canvas style={StyleSheet.absoluteFill}>
            <Line
              p1={vec(geo.base.x, geo.base.y)}
              p2={vec(geo.base.x, HEIGHT)}
              color={color.textMuted}
              strokeWidth={1.5}
            />
            {state.links.map((l) => {
              const a = geo.tips.get(l.a)!;
              const b = geo.tips.get(l.b)!;
              return (
                <Line
                  key={`${l.a}-${l.b}`}
                  p1={vec(a.x, a.y)}
                  p2={vec(b.x, b.y)}
                  color={color.accentGlow}
                  opacity={0.15 + l.strength * 0.5}
                  strokeWidth={1}
                >
                  <DashPathEffect intervals={[3, 5]} />
                </Line>
              );
            })}
            {geo.paths.map(({ area, path, tip }) => {
              const b = byArea.get(area)!;
              const practiced = b.lifetimeReps > 0;
              const visible = practiced || b.inPlan;
              const stroke = b.dormant ? color.textFaint : color.text;
              return (
                <Group key={area} opacity={visible ? 0.3 + b.brightness * 0.7 : 0.18}>
                  <Path
                    path={path}
                    style="stroke"
                    strokeWidth={1.25 + b.brightness * 3}
                    strokeCap="round"
                    color={stroke}
                  >
                    {!practiced ? <DashPathEffect intervals={[2, 6]} /> : null}
                  </Path>
                  <Circle
                    cx={tip.x}
                    cy={tip.y}
                    r={6 + b.brightness * 4}
                    color={b.brightness > 0.6 && !b.dormant ? color.accentGlow : stroke}
                    style={practiced ? 'fill' : 'stroke'}
                    strokeWidth={1.5}
                  />
                </Group>
              );
            })}
          </Canvas>
          {geo.paths.map(({ area, tip }) => {
            const b = byArea.get(area)!;
            const left = Math.max(0, Math.min(width - 84, tip.x - 42));
            return (
              <View
                key={area}
                style={[styles.label, { left, top: tip.y - 30 }]}
                pointerEvents="none"
              >
                <Text variant="label" color={b.inPlan || b.lifetimeReps ? 'text' : 'textFaint'}>
                  {areaLabel[area]}
                </Text>
              </View>
            );
          })}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: HEIGHT, width: '100%' },
  label: { position: 'absolute', width: 84, alignItems: 'center' },
});
