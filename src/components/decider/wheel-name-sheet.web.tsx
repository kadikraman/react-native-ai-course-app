import { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { WheelNameForm } from '@/components/decider/wheel-name-form';
import type { WheelNameSheetProps } from '@/components/decider/wheel-name-sheet-types';
import { size } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

/**
 * New wheel / Rename on web: the custom dialog look of web-dialog-host (440 px, radius 28, on
 * a scrim). The react-native-web Modal traps focus and calls onRequestClose on Escape. A click
 * on the scrim closes. Focus starts in the name field and returns to the opener on close.
 * See docs/decisions/2026-12-01-web-custom-dialog.md
 */
export function WheelNameSheet({ visible, mode, initialName, onSubmit, onClose }: WheelNameSheetProps) {
  const { colors, scheme } = useAppearance();
  const opener = useRef<HTMLElement | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const [wasVisible, setWasVisible] = useState(visible);
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setOpenCount((count) => count + 1);
  }

  // Remember the control that opened the dialog, and give focus back after it fades out.
  useEffect(() => {
    if (!visible) return;
    opener.current = document.activeElement as HTMLElement | null;
    return () => {
      const target = opener.current;
      setTimeout(() => target?.focus(), 350);
    };
  }, [visible]);

  const scrim = scheme === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(27,24,21,0.48)';
  const title = mode === 'create' ? 'New wheel' : 'Rename';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.center}>
        {/* The scrim is not a control, so that the focus trap never lands on it. A click on it closes. */}
        <View
          aria-hidden
          // react-native-web passes onClick to the DOM element.
          {...({ onClick: onClose } as object)}
          style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]}
        />
        <View
          role="dialog"
          aria-modal
          aria-label={title}
          style={[styles.dialog, { backgroundColor: colors.backgroundElement }]}>
          <WheelNameForm
            key={openCount}
            mode={mode}
            initialName={initialName}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: size.dialogWidth,
    borderRadius: 28,
    padding: 28,
    boxShadow: '0 24px 64px rgba(40,28,16,0.28)',
  },
});
