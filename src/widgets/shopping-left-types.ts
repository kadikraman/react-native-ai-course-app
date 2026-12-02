/**
 * The props of the "ShoppingLeft" home screen widget. See docs/plans/008-shopping-widget.md
 *
 * The widget runs in an isolated runtime and gets all its data from these props
 * (sent by the app with `updateSnapshot`). It picks `colors.light` or `colors.dark`
 * from the widget environment's `colorScheme`.
 */
export type ShoppingWidgetColors = {
  background: string;
  text: string;
  textSecondary: string;
  accent: string;
};

/**
 * No value may be null or undefined: on iOS, expo-widgets saves the props in UserDefaults,
 * which cannot store null (NSNull), and the app throws "Exception in HostFunction".
 */
export type ShoppingLeftProps = {
  /** False until the device has a household; the widget then shows "Open My Home". */
  hasHousehold: boolean;
  /** Unticked items in the current household. 0 when `hasHousehold` is false. */
  remaining: number;
  colors: { light: ShoppingWidgetColors; dark: ShoppingWidgetColors };
};

/** The name in the expo-widgets config plugin in app.json. */
export const SHOPPING_WIDGET_NAME = 'ShoppingLeft';
