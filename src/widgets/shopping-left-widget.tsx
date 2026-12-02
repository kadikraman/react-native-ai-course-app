import type { ShoppingLeftProps } from '@/widgets/shopping-left-types';

/**
 * The "ShoppingLeft" widget on platforms without home screen widgets (web).
 * Metro picks shopping-left-widget.ios.tsx and shopping-left-widget.android.tsx on the phones;
 * this file must not import expo-widgets, so that the web build does not load its native code.
 * It has the same `updateSnapshot` as the expo-widgets `Widget`, so TypeScript (which resolves
 * this file) checks the callers. See docs/plans/008-shopping-widget.md (step 2)
 */
const ShoppingLeftWidget: { updateSnapshot: (props: ShoppingLeftProps) => void } = {
  updateSnapshot: () => {},
};

export default ShoppingLeftWidget;
