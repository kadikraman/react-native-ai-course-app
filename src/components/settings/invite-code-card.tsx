import * as Clipboard from 'expo-clipboard';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { spacing, type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// "K7QM4XTR" is shown as "K7QM-4XTR", so that it is easy to read out loud.
export function formatInviteCode(code: string) {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

// Web shows Share only when the browser can share. The server render says no.
const noSubscribe = () => () => {};
const canShare = () => Platform.OS !== 'web' || typeof navigator.share === 'function';
const cannotShare = () => Platform.OS !== 'web';

type InviteCodeCardProps = {
  /** Undefined while the household loads: the box shows a spinner. */
  inviteCode?: string;
  memberNames?: string[];
  onLeave?: () => void;
  onDelete?: () => void;
  /** Web from 768 px: the code and its buttons in one row, the danger actions in one row. */
  wide?: boolean;
};

/**
 * The invite code of the current household, Copy and Share, the members, and the danger
 * actions. See docs/decisions/2026-12-01-invite-code-copy-share.md
 */
export function InviteCodeContent({ inviteCode, memberNames, onLeave, onDelete, wide }: InviteCodeCardProps) {
  const colors = useTheme();
  const [copied, setCopied] = useState(false);
  const shareAvailable = useSyncExternalStore(noSubscribe, canShare, cannotShare);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    if (!inviteCode) return;
    try {
      await Clipboard.setStringAsync(formatInviteCode(inviteCode));
      setCopied(true);
    } catch (error) {
      console.warn('Could not copy the invite code', error);
    }
  }

  async function share() {
    if (!inviteCode) return;
    const message = `Join my household in My Home with the invite code ${formatInviteCode(inviteCode)}`;
    try {
      if (Platform.OS === 'web') await navigator.share({ text: message });
      else await Share.share({ message });
    } catch {
      // The person closed the share sheet.
    }
  }

  return (
    <View style={styles.content}>
      <View style={wide ? styles.codeRow : styles.content}>
      <View
        style={[
          styles.codeBox,
          wide && styles.codeBoxWide,
          { backgroundColor: colors.background, borderColor: colors.separator },
        ]}>
        {inviteCode ? (
          <ThemedText
            type="inviteCode"
            selectable
            accessibilityLabel={`Invite code ${inviteCode.split('').join(' ')}`}
            style={styles.code}>
            {formatInviteCode(inviteCode)}
          </ThemedText>
        ) : (
          <Spinner label="Loading your household" />
        )}
      </View>

      {inviteCode ? (
        <View style={styles.buttons}>
          <View style={wide ? undefined : styles.flex}>
            <Button label={copied ? 'Copied' : 'Copy'} kind="outlined" fullWidth={!wide} onPress={copy} />
          </View>
          {shareAvailable ? (
            <View style={wide ? undefined : styles.flex}>
              <Button label="Share" kind="outlined" fullWidth={!wide} onPress={share} />
            </View>
          ) : null}
        </View>
      ) : null}
      </View>

      <ThemedText type="secondary" themeColor="textSecondary">
        Someone in your household types this code on their phone to share your list.
      </ThemedText>
      {memberNames ? (
        <ThemedText type="secondary" weight={600}>
          Members: {memberNames.join(', ')}
        </ThemedText>
      ) : null}

      {onLeave && onDelete ? (
        <>
          <View style={[styles.line, { backgroundColor: colors.separator }]} />
          <View style={[styles.danger, wide && styles.dangerWide]}>
            <Button label="Leave household" kind="danger" onPress={onLeave} />
            <Button label="Delete household data" kind="danger" onPress={onDelete} />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
  },
  codeBox: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: 18,
    minHeight: type.inviteCode.lineHeight + 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: {
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  codeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  codeBoxWide: {
    paddingHorizontal: 36,
  },
  dangerWide: {
    flexDirection: 'row',
    gap: 8,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  flex: {
    flex: 1,
  },
  line: {
    height: StyleSheet.hairlineWidth,
    marginTop: spacing.xxs,
  },
  danger: {
    alignItems: 'flex-start',
    marginLeft: -12,
  },
});
