import type { TextInputRef } from '@expo/ui';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { JoinResult } from '@/components/household-provider';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { InlineMessage, type MessageKind } from '@/components/ui/inline-message';
import { TextField } from '@/components/ui/text-field';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type JoinHouseholdFormProps = {
  // Undefined while the household loads: the card is dimmed and does nothing.
  onJoin?: (inviteCode: string) => Promise<JoinResult>;
  /** Web from 768 px: the field and the button sit in one row. */
  wide?: boolean;
};

function messageFor(result: JoinResult): { kind: MessageKind; text: string } {
  switch (result.kind) {
    case 'joined':
      return { kind: 'success', text: 'You joined the household.' };
    case 'wrongCode':
      return { kind: 'error', text: 'No household has this code.' };
    case 'alreadyMember':
      return {
        kind: 'neutral',
        text: 'You are already in this household. It is now your current household.',
      };
    case 'tooManyTries': {
      const minutes = Math.max(1, Math.ceil(result.retryAfter / 60_000));
      return {
        kind: 'error',
        text: `Too many tries. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
      };
    }
  }
}

/** The prominent "Join a household" card, in the accent tint. */
export function JoinHouseholdForm({ onJoin, wide }: JoinHouseholdFormProps) {
  const colors = useTheme();
  const inputRef = useRef<TextInputRef>(null);
  const text = useRef('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: MessageKind; text: string; wrongCode?: boolean } | null>(null);

  async function join(code: string) {
    if (!onJoin) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await onJoin(code);
      setMessage({ ...messageFor(result), wrongCode: result.kind === 'wrongCode' });
      if (result.kind === 'joined' || result.kind === 'alreadyMember') {
        inputRef.current?.clear();
        text.current = '';
      }
    } catch (error) {
      console.warn('Could not join a household', error);
      setMessage({ kind: 'error', text: 'Could not reach the server. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  // A join deletes nothing, so it needs no confirmation.
  // See docs/decisions/2026-12-01-several-households-per-device.md
  function submit() {
    const code = text.current.trim();
    if (!code || busy || !onJoin) return;
    join(code);
  }

  const disabled = !onJoin;

  const field = (
    <TextField
      ref={inputRef}
      placeholder="Invite code"
      accessibilityLabel="Invite code"
      autoCapitalize="characters"
      autoCorrect={false}
      returnKeyType="join"
      editable={!disabled}
      onChangeText={(value) => {
        text.current = value;
      }}
      onSubmitEditing={submit}
      height={52}
      fontSize={18}
      weight="bold"
      letterSpacing={2}
      tone="element"
      error={message?.wrongCode}
    />
  );

  return (
    <Card tone="tint" radius={wide ? 28 : 24} style={[styles.card, wide && styles.cardWide, disabled && styles.disabled]}>
      <View style={[styles.top, wide && styles.topWide]}>
        <View style={[styles.header, wide && styles.headerWide]}>
          <View style={[styles.badge, { backgroundColor: colors.accent }]}>
            <Icon name="people" size={20} color={colors.onAccent} />
          </View>
          <View style={styles.flex}>
            <ThemedText type="body" weight={700} accessibilityRole="header" style={styles.title}>
              Join a household
            </ThemedText>
            <ThemedText type="secondary" themeColor="textSecondary">
              Type the invite code from another household to share its list.
            </ThemedText>
          </View>
        </View>
        {wide ? (
          <View style={styles.wideRow}>
            <View style={styles.flex}>{field}</View>
            <Button label="Join" size="large" onPress={submit} disabled={disabled} />
          </View>
        ) : (
          <>
            {field}
            <Button label="Join" size="large" fullWidth onPress={submit} disabled={disabled} />
          </>
        )}
      </View>
      {message ? <InlineMessage kind={message.kind} text={message.text} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: spacing.sm,
  },
  cardWide: {
    padding: 28,
  },
  disabled: {
    opacity: 0.55,
  },
  top: {
    gap: spacing.sm,
  },
  topWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerWide: {
    flexGrow: 1,
    flexBasis: 280,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 19,
    lineHeight: 24,
  },
  wideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexGrow: 1,
    flexBasis: 320,
  },
  flex: {
    flex: 1,
  },
});
