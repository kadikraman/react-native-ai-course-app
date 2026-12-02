import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  accessibilityElement,
  accessibilityLabel,
  containerBackground,
  font,
  foregroundStyle,
  lineLimit,
  minimumScaleFactor,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { ShoppingLeftProps } from './shopping-left-types';

/**
 * The "ShoppingLeft" home screen widget (systemSmall): how many items are left on the shopping list.
 *
 * The 'widget' directive turns this function into a string at build time, and the widget
 * runtime evaluates it on its own. So it must not use hooks or reference anything outside
 * its body, except the @expo/ui components and modifiers and its two arguments.
 *
 * In the tinted (accented) and Lock Screen (vibrant) rendering modes the system recolors the
 * widget, so the text uses hierarchical styles there instead of the app's own colors.
 */
function ShoppingLeftWidget(props: ShoppingLeftProps, environment: WidgetEnvironment) {
  'widget';

  const palette = environment.colorScheme === 'dark' ? props.colors.dark : props.colors.light;
  const systemTinted =
    environment.widgetRenderingMode === 'accented' || environment.widgetRenderingMode === 'vibrant';
  const textStyle = systemTinted ? ({ type: 'hierarchical', style: 'primary' } as const) : palette.text;
  const secondaryStyle = systemTinted
    ? ({ type: 'hierarchical', style: 'secondary' } as const)
    : palette.textSecondary;
  const accentStyle = systemTinted ? ({ type: 'hierarchical', style: 'primary' } as const) : palette.accent;

  const remaining = props.remaining;
  let a11y: string;
  let body: React.JSX.Element;

  if (!props.hasHousehold) {
    a11y = 'Open My Home to see your shopping list';
    body = (
      <Text modifiers={[font({ textStyle: 'subheadline', weight: 'semibold' }), foregroundStyle(textStyle)]}>
        Open My Home
      </Text>
    );
  } else if (remaining === 0) {
    a11y = 'All done. Nothing left to buy on the shopping list';
    body = (
      <VStack alignment="leading" spacing={2}>
        <Text
          modifiers={[
            font({ textStyle: 'title', weight: 'bold' }),
            foregroundStyle(accentStyle),
            lineLimit(1),
            minimumScaleFactor(0.6),
          ]}>
          All done
        </Text>
        <Text modifiers={[font({ textStyle: 'caption' }), foregroundStyle(secondaryStyle)]}>
          Nothing left to buy
        </Text>
      </VStack>
    );
  } else {
    const label = remaining === 1 ? 'item left' : 'items left';
    a11y = `${remaining} ${label} on the shopping list`;
    body = (
      <VStack alignment="leading" spacing={0}>
        <Text
          modifiers={[
            font({ size: 52, weight: 'bold', design: 'rounded' }),
            foregroundStyle(accentStyle),
            lineLimit(1),
            minimumScaleFactor(0.5),
          ]}>
          {String(remaining)}
        </Text>
        <Text modifiers={[font({ textStyle: 'subheadline', weight: 'medium' }), foregroundStyle(secondaryStyle)]}>
          {label}
        </Text>
      </VStack>
    );
  }

  return (
    <VStack
      alignment="leading"
      spacing={0}
      modifiers={[
        containerBackground(palette.background, 'widget'),
        accessibilityElement('ignore'),
        accessibilityLabel(a11y),
      ]}>
      <HStack spacing={0}>
        <Text modifiers={[font({ textStyle: 'caption', weight: 'semibold' }), foregroundStyle(secondaryStyle)]}>
          Shopping
        </Text>
        <Spacer />
      </HStack>
      <Spacer />
      {body}
    </VStack>
  );
}

const INITIAL: ShoppingLeftProps = {
  hasHousehold: false,
  remaining: 0,
  colors: {
    light: { background: '#FFFDF8', text: '#2B2621', textSecondary: '#6B6056', accent: '#3D5E8C' },
    dark: { background: '#262220', text: '#F3ECE2', textSecondary: '#B8AB9A', accent: '#A2BCE3' },
  },
};

export default createWidget<ShoppingLeftProps>('ShoppingLeft', ShoppingLeftWidget, INITIAL);
