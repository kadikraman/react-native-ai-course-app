import { Button, Host, TextInput, type TextInputRef } from '@expo/ui';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { MEMBER_NAME_MAX_LENGTH } from '../../convex/lib/formats';

type NameFormProps = {
  buttonLabel: string;
  defaultName?: string;
  autoFocus?: boolean;
  onSave: (name: string) => Promise<void>;
  // Shown after a save that worked. Leave out when the screen goes away after the save.
  savedMessage?: string;
};

export function NameForm({ buttonLabel, defaultName, autoFocus, onSave, savedMessage }: NameFormProps) {
  const inputRef = useRef<TextInputRef>(null);
  const text = useRef(defaultName ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function save() {
    const name = text.current.trim();
    if (!name || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await onSave(name);
      if (savedMessage) setMessage(savedMessage);
    } catch (error) {
      console.warn('Could not save the name', error);
      setMessage('Could not save your name. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Host matchContents={{ vertical: true }} style={styles.field}>
          <TextInput
            ref={inputRef}
            placeholder="Your name"
            accessibilityLabel="Your name"
            defaultValue={defaultName}
            autoFocus={autoFocus}
            autoCapitalize="words"
            autoComplete="given-name"
            maxLength={MEMBER_NAME_MAX_LENGTH}
            returnKeyType="done"
            onChangeText={(value) => {
              text.current = value;
            }}
            onSubmitEditing={save}
            style={{ width: '100%' }}
          />
        </Host>
        <Host matchContents>
          <Button label={buttonLabel} variant="filled" onPress={save} />
        </Host>
      </View>
      {message ? (
        <ThemedText themeColor="textSecondary" accessibilityLiveRegion="polite">
          {message}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  field: {
    flex: 1,
  },
});
