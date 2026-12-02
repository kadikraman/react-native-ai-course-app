import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { size } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';
import { type DialogRequest, setDialogListener } from '@/lib/confirm.web';

/**
 * The web confirmation dialog: 440 px, radius 28, on a scrim. Focus starts on Cancel. The
 * Modal from react-native-web traps focus and calls onRequestClose on Escape. A click on the
 * scrim cancels. Focus returns to the control that opened the dialog.
 * See docs/decisions/2026-12-01-web-custom-dialog.md
 */
export function WebDialogHost() {
  const { colors, scheme } = useAppearance();
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const cancelRef = useRef<HTMLElement | null>(null);

  useEffect(
    () =>
      setDialogListener((next) => {
        opener.current = document.activeElement as HTMLElement | null;
        setRequest(next);
      }),
    [],
  );

  // Focus starts on Cancel (or OK).
  useEffect(() => {
    if (!request) return;
    const timer = setTimeout(() => cancelRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [request]);

  // Tab and Shift+Tab cycle between the dialog buttons, so focus never leaves the dialog.
  useEffect(() => {
    if (!request) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Tab') return;
      const buttons = Array.from(
        document.querySelectorAll<HTMLElement>('[role="alertdialog"] [role="button"]'),
      );
      if (buttons.length === 0) return;
      const index = buttons.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey
        ? (index <= 0 ? buttons.length : index) - 1
        : (index + 1) % buttons.length;
      event.preventDefault();
      buttons[next].focus();
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [request]);

  function close(confirmed: boolean) {
    const current = request;
    setRequest(null);
    // Focus returns to the trigger after the dialog has faded out.
    setTimeout(() => opener.current?.focus(), 350);
    if (confirmed) current?.onConfirm?.();
  }

  const scrim = scheme === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(27,24,21,0.48)';
  const hasAction = Boolean(request?.confirmLabel);

  return (
    <Modal visible={request != null} transparent animationType="fade" onRequestClose={() => close(false)}>
      <View style={styles.center}>
        {/* The scrim is not a control, so that the focus trap never lands on it. A click on it cancels. */}
        <View
          aria-hidden
          // react-native-web passes onClick to the DOM element.
          {...({ onClick: () => close(false) } as object)}
          style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]}
        />
        {request ? (
          <View
            role="alertdialog"
            aria-modal
            aria-label={request.title}
            style={[styles.dialog, { backgroundColor: colors.backgroundElement }]}>
            <ThemedText type="dialogTitle" accessibilityRole="header">
              {request.title}
            </ThemedText>
            <ThemedText type="secondary" themeColor="textSecondary" style={styles.message}>
              {request.message}
            </ThemedText>
            <View style={styles.buttons}>
              <Pressable
                // The DOM element of the Pressable on web.
                ref={cancelRef as never}
                accessibilityRole="button"
                onPress={() => close(false)}
                style={({ hovered }) => [
                  styles.button,
                  { backgroundColor: colors.backgroundSelected },
                  hovered && styles.hover,
                ]}>
                <ThemedText type="button">{hasAction ? 'Cancel' : 'OK'}</ThemedText>
              </Pressable>
              {hasAction ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => close(true)}
                  style={({ hovered }) => [
                    styles.button,
                    { backgroundColor: colors.danger, opacity: hovered ? 0.9 : 1 },
                  ]}>
                  <ThemedText type="button" style={{ color: colors.onDanger }}>
                    {request.confirmLabel}
                  </ThemedText>
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}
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
    gap: 10,
    boxShadow: '0 24px 64px rgba(40,28,16,0.28)',
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 14,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  hover: {
    filter: 'brightness(0.96)',
  },
});
