import type { TextInputRef } from '@expo/ui';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { InlineMessage } from '@/components/ui/inline-message';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { MEMBER_NAME_MAX_LENGTH } from '../../convex/lib/formats';

type NameFormProps = {
  buttonLabel: string;
  defaultName?: string;
  autoFocus?: boolean;
  onSave: (name: string) => Promise<void>;
  // Shown after a save that worked. Leave out when the screen goes away after the save.
  savedMessage?: string;
  /** 'stacked' is the Name screen: a 56 pt field and a full-width button below it. */
  layout?: 'inline' | 'stacked';
  /** The field color: 'element' on the page background, 'plain' inside a card. */
  fieldTone?: 'plain' | 'element';
};

export function NameForm({
  buttonLabel,
  defaultName,
  autoFocus,
  onSave,
  savedMessage,
  layout = 'inline',
  fieldTone,
}: NameFormProps) {
  const inputRef = useRef<TextInputRef>(null);
  const text = useRef(defaultName ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  async function save() {
    const name = text.current.trim();
    if (!name || busy) return;
    setBusy(true);
    setMessage(null);
    try {
      await onSave(name);
      if (savedMessage) setMessage({ kind: 'success', text: savedMessage });
    } catch (error) {
      console.warn('Could not save the name', error);
      setMessage({ kind: 'error', text: 'Could not save your name. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  const stacked = layout === 'stacked';
  const field = (
    <TextField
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
      height={stacked ? 56 : 48}
      fontSize={stacked ? 18 : 17}
      tone={fieldTone ?? (stacked ? 'element' : 'plain')}
      error={message?.kind === 'error'}
    />
  );

  return (
    <View style={stacked ? styles.stacked : styles.container}>
      {stacked ? (
        field
      ) : (
        <View style={styles.row}>
          <View style={styles.flex}>{field}</View>
          <Button label={buttonLabel} onPress={save} />
        </View>
      )}
      {message ? <InlineMessage kind={message.kind} text={message.text} /> : null}
      {stacked ? <Button label={buttonLabel} size="large" fullWidth onPress={save} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  stacked: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
});
