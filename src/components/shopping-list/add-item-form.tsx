import { Button, Host, TextInput, type TextInputRef } from '@expo/ui';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

type AddItemFormProps = {
  onAdd: (name: string) => void;
};

export function AddItemForm({ onAdd }: AddItemFormProps) {
  const inputRef = useRef<TextInputRef>(null);
  const text = useRef('');

  function submit(value: string) {
    if (!value.trim()) return;
    onAdd(value);
    inputRef.current?.clear();
    text.current = '';
  }

  // React Native lays out the row: the field takes the free space, and the button keeps its
  // own size. (In an @expo/ui Row, a '100%' width is the whole row and pushes the button out.)
  return (
    <View style={styles.row}>
      <Host matchContents={{ vertical: true }} style={styles.field}>
        <TextInput
          ref={inputRef}
          placeholder="Add an item"
          accessibilityLabel="New item name"
          returnKeyType="done"
          onChangeText={(value) => {
            text.current = value;
          }}
          onSubmitEditing={submit}
          style={{ width: '100%' }}
        />
      </Host>
      <Host matchContents>
        <Button label="Add" variant="filled" onPress={() => submit(text.current)} />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  field: {
    flex: 1,
  },
});
