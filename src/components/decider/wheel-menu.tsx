import { Alert } from 'react-native';

import { RoundIconButton, type WheelMenuProps } from './wheel-menu-button';

/**
 * The wheel menu on Android: a native alert with the two actions. @expo/ui has no universal
 * Menu in SDK 58, and the Compose DropdownMenu needs a Compose trigger with an XML vector icon,
 * which the app does not have. iOS uses the SwiftUI Menu (wheel-menu.ios.tsx), web a popover.
 */
export function WheelMenu({ wheelName, onRename, onDelete }: WheelMenuProps) {
  return (
    <RoundIconButton
      icon="dots"
      label="Wheel menu"
      onPress={() =>
        Alert.alert(
          wheelName,
          undefined,
          [
            { text: 'Rename', onPress: onRename },
            { text: 'Delete wheel', style: 'destructive', onPress: onDelete },
            { text: 'Cancel', style: 'cancel' },
          ],
          { cancelable: true },
        )
      }
    />
  );
}
