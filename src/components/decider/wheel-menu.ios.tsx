import { Button, Host, Image, Menu } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  buttonStyle,
  contentShape,
  frame,
  menuIndicator,
  menuStyle,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { useRoundSurface, type WheelMenuProps } from './wheel-menu-button';

/**
 * The wheel menu on iOS: the native SwiftUI Menu from @expo/ui (included in Expo Go), with a
 * round 44 pt trigger. @expo/ui has no universal Menu in SDK 58.
 * Docs: https://docs.expo.dev/versions/v58.0.0/sdk/ui/swift-ui/menu/
 * The plain button style and the hidden indicator keep the label as the whole trigger.
 */
export function WheelMenu({ onRename, onDelete }: WheelMenuProps) {
  const colors = useTheme();
  const surface = useRoundSurface();

  return (
    <View style={[surface, { alignItems: 'center', justifyContent: 'center' }]}>
      <Host matchContents>
        <Menu
          label={
            <Image
              systemName="ellipsis"
              size={18}
              color={colors.text}
              modifiers={[frame({ width: 44, height: 44 }), contentShape(shapes.circle())]}
            />
          }
          modifiers={[
            menuStyle('button'),
            buttonStyle('plain'),
            menuIndicator('hidden'),
            accessibilityLabel('Wheel menu'),
          ]}>
          <Button label="Rename" systemImage="pencil" onPress={onRename} />
          <Button label="Delete wheel" systemImage="trash" role="destructive" onPress={onDelete} />
        </Menu>
      </Host>
    </View>
  );
}
