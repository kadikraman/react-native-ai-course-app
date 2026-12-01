import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useEffect, useState } from 'react';

import {
  DEFAULT_SPHERE_SIZE,
  type LiquidSphereProps,
  SphereFrame,
} from '@/components/shopping-list/plain-sphere';

/**
 * On web, Skia needs CanvasKit (public/canvaskit.wasm) before any Skia call. A plain circle
 * shows until it loads. The server render and the first client render also show the plain
 * circle, so that the HTML from the server matches.
 * See docs/decisions/2026-12-01-skia-web-canvaskit.md
 */
export function LiquidSphere(props: LiquidSphereProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // Runs once after hydration, to start the CanvasKit load only in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const plain = (
    <SphereFrame
      ticked={props.ticked}
      total={props.total}
      size={props.size ?? DEFAULT_SPHERE_SIZE}
      loading={props.loading}
      compact={props.compact}
    />
  );
  if (!mounted) return plain;

  return (
    <WithSkiaWeb<LiquidSphereProps>
      opts={{ locateFile: (file: string) => `/${file}` }}
      getComponent={() =>
        import('@/components/shopping-list/liquid-sphere-canvas').then((module) => ({
          default: module.LiquidSphere,
        }))
      }
      fallback={plain}
      componentProps={props}
    />
  );
}
