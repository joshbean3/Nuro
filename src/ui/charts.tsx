import { Canvas, Circle, DashPathEffect, Path, Rect, Skia } from '@shopify/react-native-skia';
import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';

/**
 * Evidence charts. Shapes only: no axes, no invented numbers. Any number shown on a card
 * comes from the study's `number` field and is passed in as a label (CLAUDE.md science rules).
 */
function useWidth() {
  const [w, setW] = useState(0);
  return [w, (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)] as const;
}

/** A line through normalized points (0..1), with optional point labels underneath. */
export function ShapeLine({
  points,
  labels,
  height = 140,
}: {
  points: number[];
  labels?: string[];
  height?: number;
}) {
  const [w, onLayout] = useWidth();
  const pad = 12;
  const xy = points.map((p, i) => ({
    x: pad + (i * (w - pad * 2)) / Math.max(1, points.length - 1),
    y: height - pad - p * (height - pad * 2),
  }));
  const b = Skia.PathBuilder.Make();
  xy.forEach((p, i) => (i === 0 ? b.moveTo(p.x, p.y) : b.lineTo(p.x, p.y)));
  return (
    <View>
      <View style={{ height }} onLayout={onLayout} accessibilityElementsHidden>
        {w ? (
          <Canvas style={StyleSheet.absoluteFill}>
            <Path
              path={b.build()}
              style="stroke"
              strokeWidth={2}
              color={color.text}
              strokeJoin="round"
            />
            {xy.map((p, i) => (
              <Circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={5}
                color={i === xy.length - 1 ? color.accentGlow : color.text}
              />
            ))}
          </Canvas>
        ) : null}
      </View>
      {labels ? (
        <View style={styles.labels}>
          {labels.map((l) => (
            <Text key={l} variant="label" color="textMuted">
              {l}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** A rising curve that levels off, with a wide band showing how much people vary. */
export function RangeCurve({ height = 140 }: { height?: number }) {
  const [w, onLayout] = useWidth();
  const pad = 12;
  const curve = (spread: number) => {
    const b = Skia.PathBuilder.Make();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = pad + t * (w - pad * 2);
      const y = height - pad - (1 - Math.exp(-t * 4 * spread)) * (height - pad * 2) * 0.9;
      if (i === 0) b.moveTo(x, y);
      else b.lineTo(x, y);
    }
    return b.build();
  };
  return (
    <View style={{ height }} onLayout={onLayout} accessibilityElementsHidden>
      {w ? (
        <Canvas style={StyleSheet.absoluteFill}>
          <Path path={curve(2.2)} style="stroke" strokeWidth={1} color={color.textFaint}>
            <DashPathEffect intervals={[3, 5]} />
          </Path>
          <Path path={curve(0.45)} style="stroke" strokeWidth={1} color={color.textFaint}>
            <DashPathEffect intervals={[3, 5]} />
          </Path>
          <Path path={curve(1)} style="stroke" strokeWidth={2.5} color={color.accentGlow} />
        </Canvas>
      ) : null}
    </View>
  );
}

/** Two or three bars with labels. Values are 0..1 shares, labels carry the study's numbers. */
export function Bars({
  bars,
  height = 140,
}: {
  bars: { value: number; label: string; accent?: boolean }[];
  height?: number;
}) {
  const [w, onLayout] = useWidth();
  const gap = 24;
  const bw = w ? (w - gap * (bars.length + 1)) / bars.length : 0;
  return (
    <View>
      <View style={{ height }} onLayout={onLayout} accessibilityElementsHidden>
        {w ? (
          <Canvas style={StyleSheet.absoluteFill}>
            {bars.map((b, i) => {
              const h = Math.max(4, b.value * (height - 8));
              return (
                <Rect
                  key={b.label}
                  x={gap + i * (bw + gap)}
                  y={height - h}
                  width={bw}
                  height={h}
                  color={b.accent ? color.accentGlow : color.textMuted}
                />
              );
            })}
          </Canvas>
        ) : null}
      </View>
      <View style={styles.labels}>
        {bars.map((b) => (
          <Text
            key={b.label}
            variant="label"
            color={b.accent ? 'accentGlow' : 'textMuted'}
            style={styles.barLabel}
          >
            {b.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: space.sm,
    gap: space.sm,
  },
  barLabel: { flex: 1, textAlign: 'center' },
});
