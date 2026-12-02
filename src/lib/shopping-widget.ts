import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

import type { ShoppingLeftProps } from '@/widgets/shopping-left-types';

type ShoppingLeftWidget = typeof import('@/widgets/shopping-left-widget').default;

// undefined until the first send, null when this app has no widget support.
let widget: ShoppingLeftWidget | null | undefined;
let warned = false;

function warnOnce(error: unknown) {
  if (warned) return;
  warned = true;
  console.warn('Could not update the shopping widget', error);
}

function loadWidget(): ShoppingLeftWidget | null {
  if (widget !== undefined) return widget;
  widget = null;
  // Web has no home screen widgets.
  if (Platform.OS === 'web') return widget;
  // Expo Go has no ExpoWidgets native module, and expo-widgets calls requireNativeModule at
  // import time, so a static import would crash the app there. Check first, then require.
  if (!requireOptionalNativeModule('ExpoWidgets')) return widget;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    widget = (require('@/widgets/shopping-left-widget') as { default: ShoppingLeftWidget }).default;
  } catch (error) {
    warnOnce(error);
  }
  return widget;
}

/**
 * Sends the shopping list count and colors to the "ShoppingLeft" home screen widget.
 * Does nothing on web and in Expo Go, and never throws: the widget is extra, the app is not.
 * See docs/plans/008-shopping-widget.md (step 2) and
 * docs/decisions/2026-12-02-widget-updates-from-app.md
 */
export function updateShoppingWidget(props: ShoppingLeftProps): void {
  try {
    loadWidget()?.updateSnapshot(props);
  } catch (error) {
    warnOnce(error);
  }
}
