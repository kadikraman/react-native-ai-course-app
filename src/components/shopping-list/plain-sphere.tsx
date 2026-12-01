import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export type LiquidSphereProps = {
  ticked: number;
  total: number;
  /** Goes up by one each time the last item gets ticked off. */
  celebration: number;
  size?: number;
};

export const DEFAULT_SPHERE_SIZE = 140;

function labelFor(ticked: number, total: number) {
  if (total === 0) return 'No items on the list';
  return `${ticked} of ${total} ticked off`;
}

type SphereFrameProps = {
  ticked: number;
  total: number;
  size: number;
  /** The drawing of the sphere. A plain circle when it is left out. */
  children?: ReactNode;
};

/**
 * The accessible frame of the sphere, with the count (for example "2/5") in the center.
 * Without children it draws a plain circle: when the shader does not compile, and on web
 * until CanvasKit loads.
 */
export function SphereFrame({ ticked, total, size, children }: SphereFrameProps) {
  const theme = useTheme();
  const circle = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={labelFor(ticked, total)}
      style={[styles.container, circle]}>
      {children ?? (
        <View
          style={[
            circle,
            { backgroundColor: theme.backgroundElement, borderColor: theme.accent },
            styles.plain,
          ]}
        />
      )}
      {/* The parent's accessibility label already reads the count out. */}
      <View style={styles.countLayer}>
        <View style={[styles.countPill, { backgroundColor: theme.background }]}>
          <Text style={[styles.countText, { color: theme.text }]}>
            {ticked}/{total}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
  },
  plain: {
    borderWidth: 2,
  },
  countLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  countPill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    opacity: 0.9,
  },
  countText: {
    fontSize: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
