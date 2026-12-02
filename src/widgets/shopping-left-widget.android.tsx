import { Column, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  cornerRadius,
  fillMaxSize,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { ShoppingLeftProps } from './shopping-left-types';

/**
 * The Android layout of the "ShoppingLeft" home screen widget (2x2 cells).
 *
 * The 'widget' directive turns this function into a string that runs in an isolated
 * runtime. It must not use hooks or reference anything declared outside its body.
 */
function ShoppingLeftWidget(props: ShoppingLeftProps, environment: WidgetEnvironment) {
  'widget';

  const colors = environment.colorScheme === 'dark' ? props.colors.dark : props.colors.light;
  const remaining = props.remaining;

  const containerModifiers = [
    fillMaxSize(),
    cornerRadius(20),
    background(colors.background),
    paddingAll(16),
  ];

  if (!props.hasHousehold) {
    return (
      <Column
        modifiers={containerModifiers}
        horizontalAlignment="start"
        verticalArrangement="spaceBetween">
        <Text color={colors.textSecondary} style={{ fontSize: 14, fontWeight: '500' }}>
          Shopping
        </Text>
        <Text color={colors.text} style={{ fontSize: 18, fontWeight: '600' }}>
          Open My Home
        </Text>
      </Column>
    );
  }

  const big = remaining === 0 ? 'All done' : String(remaining);
  const bigSize = remaining === 0 ? 28 : 44;
  let label = 'items left';
  if (remaining === 0) {
    label = 'Nothing left to buy';
  } else if (remaining === 1) {
    label = 'item left';
  }

  return (
    <Column
      modifiers={containerModifiers}
      horizontalAlignment="start"
      verticalArrangement="spaceBetween">
      <Text color={colors.textSecondary} style={{ fontSize: 14, fontWeight: '500' }}>
        Shopping
      </Text>
      <Column horizontalAlignment="start">
        <Text color={colors.accent} maxLines={1} style={{ fontSize: bigSize, fontWeight: 'bold' }}>
          {big}
        </Text>
        <Text color={colors.textSecondary} style={{ fontSize: 14 }}>
          {label}
        </Text>
      </Column>
    </Column>
  );
}

const INITIAL: ShoppingLeftProps = {
  hasHousehold: false,
  remaining: 0,
  colors: {
    light: {
      background: '#FFFDF8',
      text: '#2B2621',
      textSecondary: '#6B6056',
      accent: '#3D5E8C',
    },
    dark: {
      background: '#262220',
      text: '#F3ECE2',
      textSecondary: '#B8AB9A',
      accent: '#A2BCE3',
    },
  },
};

export default createWidget<ShoppingLeftProps>('ShoppingLeft', ShoppingLeftWidget, INITIAL);
