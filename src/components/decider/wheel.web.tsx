import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import type { WheelProps } from '@/components/decider/wheel-types';

export type { WheelController, WheelProps } from '@/components/decider/wheel-types';

/**
 * On web, Skia needs CanvasKit before any Skia call, so the wheel loads after it. The server
 * render and the first client render show an empty space of the same size (the Spin button
 * appears with the wheel), so that the HTML from the server matches.
 * See docs/decisions/2026-12-01-skia-web-canvaskit.md
 */
export function Wheel(props: WheelProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // Runs once after hydration, to start the CanvasKit load only in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const placeholder = <View style={{ width: props.size, height: props.size, alignSelf: 'center' }} />;
  if (!mounted) return placeholder;

  return (
    <WithSkiaWeb<WheelProps>
      opts={{ locateFile: (file: string) => `/${file}` }}
      getComponent={() =>
        import('@/components/decider/wheel-canvas').then((module) => ({ default: module.WheelCanvas }))
      }
      fallback={placeholder}
      componentProps={props}
    />
  );
}
