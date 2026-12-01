import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NameForm } from '@/components/name-form';
import { JoinHouseholdForm } from '@/components/settings/join-household-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useHousehold } from '@/hooks/use-household';
import { useTheme } from '@/hooks/use-theme';

// "K7QM4XTR" is shown as "K7QM-4XTR", so that it is easy to read out loud.
function formatInviteCode(code: string) {
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

export default function SettingsScreen() {
  const household = useHousehold();
  const theme = useTheme();

  if (household.status === 'error') {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText themeColor="textSecondary">Could not reach the server.</ThemedText>
      </ThemedView>
    );
  }

  // The form stays on screen while the household loads (for example during a join), so
  // that its result message is not lost.
  const ready = household.status === 'ready';

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets>
          <ThemedText type="subtitle" accessibilityRole="header">
            Settings
          </ThemedText>

          {ready ? (
            <View style={styles.section}>
              <ThemedText type="smallBold" accessibilityRole="header">
                Your name
              </ThemedText>
              <NameForm
                buttonLabel="Save"
                defaultName={household.name}
                onSave={household.setName}
                savedMessage="Your name is saved."
              />
            </View>
          ) : null}

          <View style={styles.section}>
            <ThemedText type="smallBold" accessibilityRole="header">
              Your invite code
            </ThemedText>
            <View style={[styles.codeBox, { backgroundColor: theme.backgroundElement }]}>
              {ready ? (
                <ThemedText
                  type="title"
                  selectable
                  style={styles.code}
                  accessibilityLabel={`Invite code ${household.inviteCode.split('').join(' ')}`}>
                  {formatInviteCode(household.inviteCode)}
                </ThemedText>
              ) : (
                <ActivityIndicator accessibilityLabel="Loading your household" />
              )}
            </View>
            <ThemedText themeColor="textSecondary">
              Someone in your household types this code on their phone to share your list.
            </ThemedText>
            {ready ? (
              <ThemedText>Members: {household.memberNames.join(', ')}</ThemedText>
            ) : null}
          </View>

          <View style={styles.section}>
            <ThemedText type="smallBold" accessibilityRole="header">
              Join a household
            </ThemedText>
            <JoinHouseholdForm onJoin={ready ? household.join : undefined} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.five,
  },
  section: {
    gap: Spacing.two,
  },
  codeBox: {
    borderRadius: Spacing.three,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  code: {
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
  },
});
