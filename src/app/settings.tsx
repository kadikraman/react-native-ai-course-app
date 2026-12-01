import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NameForm } from '@/components/name-form';
import { AppearanceSection } from '@/components/settings/appearance-section';
import { HouseholdList } from '@/components/settings/household-list';
import { InviteCodeContent } from '@/components/settings/invite-code-card';
import { JoinHouseholdForm } from '@/components/settings/join-household-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StatusBarScrim } from '@/components/ui/status-bar-scrim';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/states';
import { BottomTabInset, spacing } from '@/constants/theme';
import { useHousehold } from '@/hooks/use-household';
import { useTheme } from '@/hooks/use-theme';
import { confirmDestructive, notify } from '@/lib/confirm';

export default function SettingsScreen() {
  const household = useHousehold();
  const insets = useSafeAreaInsets();

  if (household.status === 'error') {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
        <ThemedText type="titlePhone" accessibilityRole="header" style={styles.title}>
          Settings
        </ThemedText>
        <View style={styles.centered}>
          <ErrorState message="Could not reach the server." onRetry={household.retry} />
        </View>
      </ThemedView>
    );
  }

  // The forms stay on screen while the household loads (for example during a join), so
  // that their result messages are not lost.
  const ready = household.status === 'ready';

  // See docs/decisions/2026-12-01-leave-household.md
  // On web, the dialogs come from confirm.web.tsx. See docs/decisions/2026-12-01-web-custom-dialog.md
  function confirmLeave() {
    if (household.status !== 'ready') return;
    const others = household.memberNames.length > 1;
    confirmDestructive({
      title: 'Leave this household?',
      message: others
        ? 'The list stays for the other members. You can join again with the invite code.'
        : 'You are the last member, so the household and its list are deleted.',
      confirmLabel: 'Leave',
      onConfirm: () => {
        household.leave().catch((error) => {
          console.warn('Could not leave the household', error);
          notify('Could not leave the household', 'Could not reach the server. Try again.');
        });
      },
    });
  }

  function confirmDelete() {
    if (household.status !== 'ready') return;
    confirmDestructive({
      title: 'Delete household data?',
      message: 'This deletes the list for everyone in this household. This cannot be undone.',
      confirmLabel: 'Delete',
      onConfirm: () => {
        household.deleteHousehold().catch((error) => {
          console.warn('Could not delete the household', error);
          notify('Could not delete the household', 'Could not reach the server. Try again.');
        });
      },
    });
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm }]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <ThemedText type="titlePhone" accessibilityRole="header" style={styles.title}>
          Settings
        </ThemedText>

        <SettingsSection title="Your name">
          {ready ? (
            <NameForm
              buttonLabel="Save"
              defaultName={household.name}
              onSave={household.setName}
              savedMessage="Your name is saved."
            />
          ) : (
            <Skeleton />
          )}
        </SettingsSection>

        <SettingsSection title="Your households">
          {ready ? (
            <HouseholdList
              households={household.households}
              currentId={household.householdId}
              onSelect={household.switchTo}
            />
          ) : (
            <View style={styles.skeletons}>
              <Skeleton />
              <Skeleton />
            </View>
          )}
          <ThemedText type="secondary" themeColor="textSecondary">
            The Shopping list shows the current household.
          </ThemedText>
        </SettingsSection>

        <JoinHouseholdForm onJoin={ready ? household.join : undefined} />

        <SettingsSection title="Invite code">
          <InviteCodeContent
            inviteCode={ready ? household.inviteCode : undefined}
            memberNames={ready ? household.memberNames : undefined}
            onLeave={ready ? confirmLeave : undefined}
            onDelete={ready ? confirmDelete : undefined}
          />
        </SettingsSection>

        <SettingsSection title="Appearance">
          <AppearanceSection />
        </SettingsSection>
      </ScrollView>
      <StatusBarScrim />
    </ThemedView>
  );
}

/** A section card with its title. */
function SettingsSection({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <Card style={[styles.section, wide && styles.sectionWide]}>
      <ThemedText type="sectionHeader" accessibilityRole="header">
        {title}
      </ThemedText>
      {children}
    </Card>
  );
}

function Skeleton() {
  const colors = useTheme();
  return <View style={[styles.skeleton, { backgroundColor: colors.backgroundSelected }]} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    paddingHorizontal: 6,
    marginBottom: spacing.xxs,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: BottomTabInset + spacing.md,
    gap: 14,
  },
  section: {
    padding: 20,
    gap: spacing.sm,
  },
  sectionWide: {
    padding: 28,
  },
  skeletons: {
    gap: spacing.xs,
  },
  skeleton: {
    height: 48,
    borderRadius: 16,
  },
});
