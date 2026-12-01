import { Button, Host, TextInput, type TextInputRef } from '@expo/ui';
import { useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import type { JoinResult } from '@/components/household-provider';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type JoinHouseholdFormProps = {
  // Undefined while the household loads: the form then does nothing.
  onJoin?: (inviteCode: string) => Promise<JoinResult>;
};

function messageFor(result: JoinResult) {
  switch (result.kind) {
    case 'joined':
      return 'You joined the household.';
    case 'wrongCode':
      return 'No household has this code.';
    case 'ownHousehold':
      return 'This is your household.';
    case 'tooManyTries': {
      const minutes = Math.max(1, Math.ceil(result.retryAfter / 60_000));
      return `Too many tries. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
    }
  }
}

export function JoinHouseholdForm({ onJoin }: JoinHouseholdFormProps) {
  const inputRef = useRef<TextInputRef>(null);
  const text = useRef('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function join(code: string) {
    if (!onJoin) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await onJoin(code);
      setMessage(messageFor(result));
      if (result.kind === 'joined') {
        inputRef.current?.clear();
        text.current = '';
      }
    } catch (error) {
      console.warn('Could not join a household', error);
      setMessage('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  }

  // See docs/decisions/2026-12-01-join-deletes-old-household.md
  function confirmJoin() {
    const code = text.current.trim();
    if (!code || busy || !onJoin) return;
    Alert.alert(
      'Join this household?',
      'The list of your current household is deleted, also on other devices in it.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Join', style: 'destructive', onPress: () => join(code) },
      ],
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Host matchContents={{ vertical: true }} style={styles.field}>
          <TextInput
            ref={inputRef}
            placeholder="Invite code"
            accessibilityLabel="Invite code"
            autoCapitalize="characters"
            autoCorrect={false}
            returnKeyType="join"
            onChangeText={(value) => {
              text.current = value;
            }}
            onSubmitEditing={confirmJoin}
            style={{ width: '100%' }}
          />
        </Host>
        <Host matchContents>
          <Button label="Join" variant="filled" onPress={confirmJoin} />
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
