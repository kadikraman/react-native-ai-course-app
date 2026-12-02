import { useEffect, useMemo, useRef } from 'react';
import { AppState } from 'react-native';

import { getColors, type Scheme, type ThemeName } from '@/constants/theme';
import { useHousehold } from '@/hooks/use-household';
import { useShoppingList } from '@/hooks/use-shopping-list';
import { useAppearance } from '@/hooks/use-theme';
import { updateShoppingWidget } from '@/lib/shopping-widget';
import type { ShoppingLeftProps, ShoppingWidgetColors } from '@/widgets/shopping-left-types';

function widgetColors(theme: ThemeName, scheme: Scheme): ShoppingWidgetColors {
  const colors = getColors(theme, scheme);
  return {
    background: colors.backgroundElement,
    text: colors.text,
    textSecondary: colors.textSecondary,
    accent: colors.accent,
  };
}

function sameProps(a: ShoppingLeftProps, b: ShoppingLeftProps) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Sends the count of unticked items in the current household to the home screen widget.
 * The widget cannot read Convex, so the app is its only source; it sends only when the count
 * or the colors change. Renders nothing.
 * See docs/plans/008-shopping-widget.md (steps 2 and 3),
 * docs/decisions/2026-12-02-widget-updates-from-app.md and
 * docs/decisions/2026-12-02-widget-current-household.md
 */
export function ShoppingWidgetSync() {
  const household = useHousehold();
  const { theme } = useAppearance();

  // Only the IDs matter; the household object changes with every member update. A switch or
  // a leave changes the current household, so the query and the count follow it.
  const householdId = household.status === 'ready' ? household.householdId : null;
  const memberSecretId = household.status === 'ready' ? household.memberSecretId : null;
  const access = useMemo(
    () => (householdId && memberSecretId ? { householdId, memberSecretId } : null),
    [householdId, memberSecretId],
  );
  // The same query as the Shopping tab, so Convex shares one subscription.
  const { items, loaded } = useShoppingList(access);

  // The widget picks light or dark itself, so it gets both schemes of the chosen theme.
  const colors = useMemo(
    () => ({ light: widgetColors(theme, 'light'), dark: widgetColors(theme, 'dark') }),
    [theme],
  );

  // undefined while the household or the list loads: send nothing, so the widget keeps its
  // last value. -1 when this device has no household yet ("Open My Home"). The props sent to
  // the widget never hold null; see ShoppingLeftProps.
  let remaining: number | undefined;
  if (household.status === 'needsName') remaining = -1;
  else if (household.status === 'ready' && loaded) {
    remaining = items.filter((item) => !item.checked).length;
  }
  const props = useMemo<ShoppingLeftProps | null>(() => {
    if (remaining === undefined) return null;
    return { hasHousehold: remaining >= 0, remaining: Math.max(remaining, 0), colors };
  }, [remaining, colors]);

  const latest = useRef<ShoppingLeftProps | null>(null);
  const lastSent = useRef<ShoppingLeftProps | null>(null);

  useEffect(() => {
    if (!props) return;
    latest.current = props;
    if (lastSent.current && sameProps(lastSent.current, props)) return;
    lastSent.current = props;
    updateShoppingWidget(props);
  }, [props]);

  // Send once more when the app leaves the screen, so the home screen shows the latest
  // value even if a send was skipped or the native side dropped it.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'background' || !latest.current) return;
      lastSent.current = latest.current;
      updateShoppingWidget(latest.current);
    });
    return () => subscription.remove();
  }, []);

  return null;
}
