import { usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NameForm } from '@/components/name-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppMark } from '@/components/ui/app-mark';
import { Card } from '@/components/ui/card';
import { PUBLIC_PATHS } from '@/constants/legal';
import { breakpoints } from '@/constants/theme';
import { useHousehold } from '@/hooks/use-household';

/**
 * Shows the name screen when the device has no member yet, and the app otherwise.
 * This is a gate, not a route: the tabs must not show until the name exists.
 * The Privacy Policy, Support and Delete data pages open without a name, so that a store
 * reviewer can read them on the web. See docs/decisions/2026-12-01-ask-name-first-open.md
 */
export function HouseholdGate({ children }: { children: ReactNode }) {
  const household = useHousehold();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  if (household.status !== 'needsName' || PUBLIC_PATHS.includes(pathname)) return children;

  const inCard = Platform.OS === 'web' && width >= breakpoints.tablet;
  const content = (
    <View style={styles.content}>
      <AppMark size={64} />
      <View style={styles.texts}>
        <ThemedText type="titlePhone" accessibilityRole="header">
          What is your name?
        </ThemedText>
        <ThemedText type="secondary" themeColor="textSecondary" style={styles.helper}>
          Your household sees it next to the items that you add and tick off.
        </ThemedText>
      </View>
      <NameForm
        buttonLabel="Continue"
        autoFocus
        layout="stacked"
        fieldTone={inCard ? 'plain' : 'element'}
        onSave={household.registerName}
      />
    </View>
  );

  // Web from 768 px: a centered card.
  if (inCard) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <Card radius={32} style={styles.card}>
          {content}
        </Card>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            {content}
          </ScrollView>
        </KeyboardAvoidingView>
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
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    padding: 40,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
  },
  content: {
    gap: 28,
  },
  texts: {
    gap: 8,
  },
  helper: {
    fontSize: 16,
    lineHeight: 24,
  },
});
