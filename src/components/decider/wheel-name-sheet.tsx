import { BottomSheet, RNHostView } from '@expo/ui';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { WheelNameForm } from '@/components/decider/wheel-name-form';
import type { WheelNameSheetProps } from '@/components/decider/wheel-name-sheet-types';
import { useTheme } from '@/hooks/use-theme';

// The iOS drag indicator sits over the content, so the content starts below it. Android
// draws its drag handle above the content.
const PADDING = Platform.OS === 'ios' ? { top: 24, left: 20, right: 20, bottom: 16 } : { top: 0, left: 20, right: 20, bottom: 16 };

/**
 * New wheel / Rename on the phone: the native bottom sheet from @expo/ui (SwiftUI sheet on
 * iOS, Material 3 ModalBottomSheet on Android). The form is React Native views, so it sits in
 * an RNHostView, as the BottomSheet docs show for React Native content.
 * https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/bottomsheet/
 */
export function WheelNameSheet({ visible, mode, initialName, onSubmit, onClose }: WheelNameSheetProps) {
  const colors = useTheme();
  // A new form for each opening, so that the field and the error start fresh.
  const [openCount, setOpenCount] = useState(0);
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setOpenCount((count) => count + 1);
  }

  return (
    <BottomSheet
      isPresented={visible}
      onDismiss={onClose}
      contentPadding={PADDING}
      containerColor={colors.backgroundElement}
      scrimColor="rgba(0,0,0,0.32)">
      <RNHostView matchContents={{ vertical: true }}>
        <View style={styles.content}>
          <WheelNameForm
            key={openCount}
            mode={mode}
            initialName={initialName}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        </View>
      </RNHostView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
  },
});
