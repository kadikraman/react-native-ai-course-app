import { Button, Host, Row, TextInput, type TextInputRef } from '@expo/ui';
import { useRef } from 'react';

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

  return (
    <Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
      <Row spacing={8} alignment="center">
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
        <Button label="Add" variant="filled" onPress={() => submit(text.current)} />
      </Row>
    </Host>
  );
}
