import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NameForm } from '@/components/name-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useHousehold } from '@/hooks/use-household';

/**
 * Shows the name screen when the device has no member yet, and the app otherwise.
 * This is a gate, not a route: the tabs must not show until the name exists.
 * See docs/decisions/2026-12-01-ask-name-first-open.md
 */
export function HouseholdGate({ children }: { children: ReactNode }) {
  const household = useHousehold();
  if (household.status !== 'needsName') return children;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <ThemedText type="subtitle" accessibilityRole="header">
            What is your name?
          </ThemedText>
          <ThemedText themeColor="textSecondary">
            Your household sees it next to the items that you add and tick off.
          </ThemedText>
          <NameForm buttonLabel="Continue" autoFocus onSave={household.registerName} />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    paddingTop: Spacing.six,
    gap: Spacing.three,
  },
});
