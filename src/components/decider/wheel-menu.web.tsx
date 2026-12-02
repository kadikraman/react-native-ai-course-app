import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { useTheme } from '@/hooks/use-theme';

import { RoundIconButton, type WheelMenuProps } from './wheel-menu-button';

/**
 * The wheel menu on web: a small popover like the household menu in app-tabs.web.tsx.
 * A click outside or Escape closes it.
 */
export function WheelMenu({ onRename, onDelete }: WheelMenuProps) {
  const colors = useTheme();
  const [open, setOpen] = useState(false);
  const anchor = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const node = anchor.current as unknown as HTMLElement | null;
      if (node && !node.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function choose(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <View ref={anchor} style={styles.anchor}>
      <RoundIconButton icon="dots" label="Wheel menu" expanded={open} onPress={() => setOpen((value) => !value)} />
      {open ? (
        <View role="menu" style={[styles.menu, { backgroundColor: colors.backgroundElement, borderColor: colors.separator }]}>
          <Pressable
            role="menuitem"
            onPress={() => choose(onRename)}
            style={({ hovered }) => [styles.row, hovered && { backgroundColor: colors.backgroundSelected }]}>
            <Icon name="pencil" size={18} color={colors.text} />
            <ThemedText type="secondary" weight={600}>
              Rename
            </ThemedText>
          </Pressable>
          <Pressable
            role="menuitem"
            onPress={() => choose(onDelete)}
            style={({ hovered }) => [styles.row, hovered && { backgroundColor: colors.backgroundSelected }]}>
            <Icon name="trash" size={18} color={colors.danger} />
            <ThemedText type="secondary" weight={600} themeColor="danger">
              Delete wheel
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: {
    position: 'relative',
    zIndex: 10,
  },
  menu: {
    position: 'absolute',
    top: 52,
    right: 0,
    minWidth: 200,
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    boxShadow: '0 12px 32px rgba(40,28,16,0.18)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    cursor: 'pointer',
  },
});
