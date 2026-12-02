import { useSyncExternalStore } from 'react';
import { Dimensions, Platform } from 'react-native';

import { breakpoints } from '@/constants/theme';

export type Breakpoint = 'phone' | 'tablet' | 'desktop';

function subscribe(onChange: () => void) {
  const subscription = Dimensions.addEventListener('change', onChange);
  return () => subscription.remove();
}

function current(): Breakpoint {
  if (Platform.OS !== 'web') return 'phone';
  const width = Dimensions.get('window').width;
  if (width >= breakpoints.desktop) return 'desktop';
  if (width >= breakpoints.tablet) return 'tablet';
  return 'phone';
}

// The server does not know the width. It renders the desktop layout, and the browser
// switches after hydration, so the HTML from the server matches the first client render.
const serverSnapshot = (): Breakpoint => 'desktop';

/**
 * The layout of the window: 'phone' below 768 px, 'tablet' to 1199 px, 'desktop' from 1200 px.
 * The phone apps are always 'phone'. See docs/decisions/2026-12-01-web-top-bar-two-columns.md
 */
export function useBreakpoint(): Breakpoint {
  return useSyncExternalStore(subscribe, current, serverSnapshot);
}
