import { Host, TextInput, type TextInputRef } from '@expo/ui';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { nativeFontName, radius, spacing } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

type AddItemFormProps = {
  onAdd: (name: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
  maxLength?: number;
  /** While true, the row is dimmed and does nothing. */
  disabled?: boolean;
};

/** The pill add row: a borderless field and a filled "Add" button. */
export function AddItemForm({
  onAdd,
  placeholder = 'Add an item',
  accessibilityLabel = 'New item name',
  maxLength,
  disabled,
}: AddItemFormProps) {
  const { colors, fonts, scheme } = useAppearance();
  const inputRef = useRef<TextInputRef>(null);
  const text = useRef('');

  function submit(value: string) {
    if (disabled || !value.trim()) return;
    onAdd(value);
    inputRef.current?.clear();
    text.current = '';
  }

  // React Native lays out the row: the field takes the free space, and the button keeps its
  // own size. (In an @expo/ui Row, a '100%' width is the whole row and pushes the button out.)
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: colors.backgroundElement },
        scheme === 'dark'
          ? { borderWidth: 1, borderColor: colors.separator }
          : { boxShadow: '0 1px 2px rgba(70,50,30,0.06), 0 6px 18px rgba(70,50,30,0.06)' },
      ]}>
      <Host matchContents={{ vertical: true }} style={styles.field}>
        <TextInput
          ref={inputRef}
          placeholder={placeholder}
          accessibilityLabel={accessibilityLabel}
          maxLength={maxLength}
          editable={!disabled}
          returnKeyType="done"
          onChangeText={(value) => {
            text.current = value;
          }}
          onSubmitEditing={submit}
          placeholderTextColor={colors.textSecondary}
          cursorColor={colors.accent}
          textStyle={{ fontFamily: nativeFontName(fonts.medium), fontSize: 17, color: colors.text }}
          style={{ width: '100%', paddingHorizontal: 12, backgroundColor: 'transparent', borderWidth: 0 }}
        />
      </Host>
      <Button label="Add" size="small" disabled={disabled} onPress={() => submit(text.current)} />
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: 6,
    borderRadius: radius.pill,
  },
  // A zero base width, so that the add row never forces its column wider.
  field: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    width: 0,
  },
});
