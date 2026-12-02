import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NameForm } from '@/components/name-form';
import { AppearanceSection } from '@/components/settings/appearance-section';
import { HouseholdList } from '@/components/settings/household-list';
import { InviteCodeContent } from '@/components/settings/invite-code-card';
import { JoinHouseholdForm } from '@/components/settings/join-household-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StatusBarScrim } from '@/components/ui/status-bar-scrim';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorState } from '@/components/ui/states';
import { WebColumns } from '@/components/web-columns';
import { BottomTabInset, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useHousehold } from '@/hooks/use-household';
import { useTheme } from '@/hooks/use-theme';
import { confirmDestructive, notify } from '@/lib/confirm';

export default function SettingsScreen() {
  const household = useHousehold();
  const insets = useSafeAreaInsets();
  const wide = useBreakpoint() !== 'phone';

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

  // See docs/decisions/2026-12-02-delete-my-data.md
  function confirmDeleteMyData() {
    if (household.status !== 'ready') return;
    confirmDestructive({
      title: 'Delete my data?',
      message:
        'This deletes your name and removes you from all your households. A household where you are the last member is deleted with its list. Items you added to other households stay, as added by a former member. This cannot be undone.',
      confirmLabel: 'Delete',
      onConfirm: () => {
        household.deleteMyData().catch((error) => {
          console.warn('Could not delete my data', error);
          notify('Could not delete your data', 'Could not reach the server. Try again.');
        });
      },
    });
  }

  const cards = (
    <>
      <SettingsSection id="your-name" title="Your name" wide={wide}>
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

      <SettingsSection id="your-households" title="Your households" wide={wide}>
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

      <View nativeID="join-a-household">
        <JoinHouseholdForm onJoin={ready ? household.join : undefined} wide={wide} />
      </View>

      <SettingsSection id="invite-code" title="Invite code" wide={wide}>
        <InviteCodeContent
          inviteCode={ready ? household.inviteCode : undefined}
          memberNames={ready ? household.memberNames : undefined}
          onLeave={ready ? confirmLeave : undefined}
          onDelete={ready ? confirmDelete : undefined}
          wide={wide}
        />
      </SettingsSection>

      <SettingsSection id="appearance" title="Appearance" wide={wide}>
        <AppearanceSection wide={wide} />
      </SettingsSection>

      <SettingsSection id="privacy-and-data" title="Privacy and data" wide={wide}>
        <View style={[styles.linkRow, wide && styles.linkRowWide]}>
          <Button
            label="Support"
            kind="outlined"
            fullWidth={!wide}
            onPress={() => router.push('/support')}
          />
          <Button
            label="Privacy Policy"
            kind="outlined"
            fullWidth={!wide}
            onPress={() => router.push('/privacy')}
          />
        </View>
        <ThemedText type="secondary" themeColor="textSecondary">
          Delete your name and your memberships from the server.
        </ThemedText>
        <View>
          <Button
            label="Delete my data"
            kind="danger"
            onPress={ready ? confirmDeleteMyData : undefined}
            disabled={!ready}
          />
        </View>
      </SettingsSection>
    </>
  );

  // Web from 768 px: the title and section links on the left, the cards on the right.
  if (wide) {
    return (
      <ThemedView style={styles.container}>
        <WebColumns
          leftWidth={[260, 300]}
          left={<SectionLinks />}
          right={<View style={styles.wideCards}>{cards}</View>}
        />
      </ThemedView>
    );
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
        {cards}
      </ScrollView>
      <StatusBarScrim />
    </ThemedView>
  );
}

const SECTIONS = [
  { id: 'your-name', label: 'Your name' },
  { id: 'your-households', label: 'Your households' },
  { id: 'join-a-household', label: 'Join a household' },
  { id: 'invite-code', label: 'Invite code' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'privacy-and-data', label: 'Privacy and data' },
];

/** Desktop web: the title and links that scroll to each section. */
function SectionLinks() {
  const colors = useTheme();
  const [active, setActive] = useState(SECTIONS[0].id);
  return (
    <View style={styles.links}>
      <ThemedText type="titleDesktop" accessibilityRole="header" style={styles.wideTitle}>
        Settings
      </ThemedText>
      {SECTIONS.map(({ id, label }) => (
        <Pressable
          key={id}
          role="link"
          onPress={() => {
            setActive(id);
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          style={({ hovered }) => [
            styles.link,
            (active === id || hovered) && { backgroundColor: colors.backgroundSelected },
          ]}>
          <ThemedText
            type="secondary"
            weight={active === id ? 700 : 500}
            themeColor={active === id ? 'text' : 'textSecondary'}
            style={styles.linkText}>
            {label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

/** A section card with its title. */
function SettingsSection({
  id,
  title,
  children,
  wide,
}: {
  id: string;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Card nativeID={id} style={[styles.section, wide && styles.sectionWide]}>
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
  wideCards: {
    gap: 20,
  },
  links: {
    gap: 4,
  },
  wideTitle: {
    marginBottom: 24,
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 999,
    cursor: 'pointer',
  },
  linkText: {
    fontSize: 16,
  },
  linkRow: {
    gap: spacing.xs,
  },
  linkRowWide: {
    flexDirection: 'row',
  },
  skeleton: {
    height: 48,
    borderRadius: 16,
  },
});
