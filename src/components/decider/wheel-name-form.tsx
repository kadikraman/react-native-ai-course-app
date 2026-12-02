import { type TextInputRef, useNativeState } from '@expo/ui';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { WheelNameSheetProps } from '@/components/decider/wheel-name-sheet-types';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { InlineMessage } from '@/components/ui/inline-message';
import { TextField } from '@/components/ui/text-field';
import { size } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** The server allows longer names, but the design caps the field at 40 characters. */
export const WHEEL_NAME_MAX_LENGTH = 40;

const IDEAS = ['Dinner', 'Movie night', 'Who does the dishes'];

type WheelNameFormProps = Pick<WheelNameSheetProps, 'mode' | 'initialName' | 'onSubmit' | 'onClose'>;

/**
 * The content of the New wheel / Rename sheet: the header with Cancel, the name field, the
 * Ideas chips (create only) and the main button. The native sheet and the web dialog both
 * show it. Mount a new one for each opening, so that the field starts fresh.
 * See docs/design/handoff/docs/screens.md, 7.2 New wheel.
 */
export function WheelNameForm({ mode, initialName, onSubmit, onClose }: WheelNameFormProps) {
  const colors = useTheme();
  const start = mode === 'rename' ? (initialName ?? '') : '';
  const inputRef = useRef<TextInputRef>(null);
  // The native field holds its own text; `name` mirrors it for the button state, because a
  // write to the native state from a chip does not call onChangeText.
  const text = useNativeState(start);
  const [name, setName] = useState(start);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const trimmed = name.trim();
  const title = mode === 'create' ? 'New wheel' : 'Rename';
  const action = mode === 'create' ? 'Create' : 'Save';

  async function submit() {
    if (!trimmed || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSubmit(trimmed);
      onClose();
    } catch (error) {
      console.warn('Could not save the wheel name', error);
      setFailed(true);
      setBusy(false);
    }
  }

  function fill(idea: string) {
    text.set(idea);
    setName(idea);
    setFailed(false);
    inputRef.current?.focus();
  }

  return (
    <View style={styles.form}>
      <View style={styles.header}>
        <ThemedText type="dialogTitle" accessibilityRole="header" style={styles.flex}>
          {title}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={onClose}
          hitSlop={4}
          style={({ pressed, hovered }) => [
            styles.cancel,
            (pressed || hovered) && { backgroundColor: colors.backgroundSelected },
          ]}>
          <ThemedText type="body" themeColor="accent" style={styles.cancelText}>
            Cancel
          </ThemedText>
        </Pressable>
      </View>

      <View style={styles.field}>
        <TextField
          ref={inputRef}
          value={text}
          onChangeText={(value) => {
            setName(value);
            if (failed) setFailed(false);
          }}
          placeholder="Wheel name"
          accessibilityLabel="Wheel name"
          autoFocus
          autoCapitalize="sentences"
          maxLength={WHEEL_NAME_MAX_LENGTH}
          returnKeyType="done"
          onSubmitEditing={submit}
          height={size.fieldLarge}
          fontSize={18}
          tone="plain"
          error={failed}
        />
      </View>

      {mode === 'create' ? (
        <>
          <ThemedText type="caption" weight={700} themeColor="textSecondary" style={styles.ideasLabel}>
            Ideas
          </ThemedText>
          <View style={styles.chips}>
            {IDEAS.map((idea) => (
              <IdeaChip key={idea} label={idea} onPress={() => fill(idea)} />
            ))}
          </View>
        </>
      ) : null}

      {failed ? (
        <View style={styles.message}>
          <InlineMessage kind="error" text="Could not reach the server. Try again." />
        </View>
      ) : null}

      <View style={styles.action}>
        <Button label={action} size="large" fullWidth disabled={!trimmed || busy} onPress={submit} />
      </View>
    </View>
  );
}

/** A 40 pt idea chip. Not a radio like ui/chip: a tap only fills the name field. */
function IdeaChip({ label, onPress }: { label: string; onPress: () => void }) {
  const colors = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Fills the wheel name"
      onPress={onPress}
      style={({ pressed, hovered }) => [
        styles.chip,
        {
          backgroundColor: pressed || hovered ? colors.backgroundSelected : colors.background,
          borderColor: colors.separator,
        },
      ]}>
      <ThemedText type="secondary" weight={600}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  cancel: {
    minHeight: size.touchTarget,
    paddingHorizontal: 6,
    borderRadius: 999,
    justifyContent: 'center',
    cursor: 'pointer',
  },
  cancelText: {
    fontSize: 16,
  },
  field: {
    marginTop: 16,
  },
  ideasLabel: {
    marginTop: 18,
    marginBottom: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    justifyContent: 'center',
    cursor: 'pointer',
  },
  message: {
    marginTop: 16,
  },
  action: {
    marginTop: 22,
  },
});
