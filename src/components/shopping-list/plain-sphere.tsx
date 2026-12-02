import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { size as sizes, sphereShadow } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

export type LiquidSphereProps = {
  ticked: number;
  total: number;
  /** Goes up by one each time the last item gets ticked off. */
  celebration: number;
  /** While the list loads: an empty sphere and "…" in the pill. */
  loading?: boolean;
  /** The 44 pt sphere of the compact header: a thinner ring and no pill. */
  compact?: boolean;
  /** The outer size, with the ring. */
  size?: number;
};

export const DEFAULT_SPHERE_SIZE = sizes.sphere.phone;

function ringWidth(compact?: boolean) {
  return compact ? 3 : sizes.sphereRing;
}

/** The size of the liquid circle inside the ring. */
export function innerSize(size: number, compact?: boolean) {
  return size - 2 * ringWidth(compact);
}

function labelFor(ticked: number, total: number, loading?: boolean) {
  if (loading) return 'Loading the list';
  if (total === 0) return 'No items on the list';
  return `${ticked} of ${total} items done`;
}

type SphereFrameProps = {
  ticked: number;
  total: number;
  size: number;
  loading?: boolean;
  compact?: boolean;
  /** The drawing of the sphere. A plain circle when it is left out. */
  children?: ReactNode;
};

/**
 * The accessible frame of the sphere: the ring, the highlight and the count pill.
 * Without children it draws a plain circle: when the shader does not compile, and on web
 * until CanvasKit loads. See docs/decisions/2026-12-01-sphere-theme-colors.md
 */
export function SphereFrame({ ticked, total, size, loading, compact, children }: SphereFrameProps) {
  const { colors, fonts, scheme } = useAppearance();
  const ring = ringWidth(compact);
  const inner = innerSize(size, compact);
  const outer = { width: size, height: size, borderRadius: size / 2 };
  const circle = { width: inner, height: inner, borderRadius: inner / 2 };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={labelFor(ticked, total, loading)}
      style={[
        styles.ring,
        outer,
        { padding: ring, backgroundColor: colors.backgroundElement },
        scheme === 'light' && !compact ? { boxShadow: sphereShadow } : null,
      ]}>
      <View style={[circle, styles.clip]}>
        {loading ? null : children}
        {loading || !children ? (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.sphereEmpty }]} />
        ) : null}
        {/* The soft highlight at the top left. */}
        <View
          style={[
            styles.highlight,
            {
              width: inner * 0.24,
              height: inner * 0.16,
              top: inner * 0.16,
              left: inner * 0.2,
              borderRadius: inner,
            },
          ]}
        />
      </View>
      {compact ? null : (
        // The parent's accessibility label already reads the count out.
        <View style={styles.countLayer}>
          <View style={[styles.countPill, { backgroundColor: colors.backgroundElement }]}>
            <Text
              // The pill sits inside a fixed circle, so its text grows only a little.
              maxFontSizeMultiplier={1.3}
              style={[
                styles.countText,
                { color: colors.text, fontFamily: fonts.semibold, fontSize: size > 160 ? 15 : 13 },
              ]}>
              {loading ? '…' : `${ticked}/${total}`}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    alignSelf: 'center',
  },
  clip: {
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.28)',
    transform: [{ rotate: '-35deg' }],
  },
  countLayer: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  countPill: {
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 3,
  },
  countText: {
    fontVariant: ['tabular-nums'],
  },
});
