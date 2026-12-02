import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wheel } from '@/components/decider/wheel';
import { WheelCard } from '@/components/decider/wheel-card';
import { WheelNameSheet } from '@/components/decider/wheel-name-sheet';
import type { WheelSliceOption } from '@/components/decider/wheel-types';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { ErrorState } from '@/components/ui/states';
import { StatusBarScrim } from '@/components/ui/status-bar-scrim';
import { BottomTabInset, size, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useHousehold } from '@/hooks/use-household';
import { type DeciderWheel, useWheels } from '@/hooks/use-wheels';

// The empty-state wheel shows the 6 slice colors, with no labels.
const PLACEHOLDER_OPTIONS: WheelSliceOption[] = Array.from({ length: 6 }, (_, i) => ({
  id: `placeholder-${i}`,
  label: '',
}));

const CARD_MIN_WIDTH = 340;
const GRID_GAP = 16;

type ListState =
  | { kind: 'loading' }
  | { kind: 'error'; retry?: () => void }
  | { kind: 'empty' }
  | { kind: 'list'; wheels: DeciderWheel[] };

/**
 * The Decide tab: the household's wheels as cards, the empty state, and the New wheel sheet.
 * Phone layout below 768 px, a card grid on wider web windows.
 * See docs/design/handoff/docs/screens.md, 7.1 Wheel list and 7.2 New wheel.
 */
// About the length of the native sheet's dismiss animation.
const SHEET_DISMISS_MS = 450;

export function WheelListScreen() {
  const household = useHousehold();
  const { wheels, create } = useWheels();
  const wide = useBreakpoint() !== 'phone';
  const [creating, setCreating] = useState(false);

  // The household gate shows the name screen for 'needsName', so it counts as loading here.
  const state: ListState =
    household.status === 'error'
      ? { kind: 'error', retry: household.retry }
      : household.status !== 'ready' || wheels === undefined
        ? { kind: 'loading' }
        : wheels === null
          ? { kind: 'error' }
          : wheels.length === 0
            ? { kind: 'empty' }
            : { kind: 'list', wheels };

  async function createWheel(name: string) {
    const id = await create(name);
    // Close before the push, so that the new wheel is not opened behind the sheet. On the
    // phone, the push waits until the native sheet has slid away: a Skia canvas that mounts
    // during the dismiss animation can miss its first paint (seen on the iOS Simulator).
    setCreating(false);
    if (Platform.OS === 'web') router.push(`/decide/${id}`);
    else setTimeout(() => router.push(`/decide/${id}`), SHEET_DISMISS_MS);
  }

  const open = (id: DeciderWheel['id']) => router.push(`/decide/${id}`);
  const newWheel = () => setCreating(true);
  // The header button shows in the list and while loading; the empty state has its own button.
  const headerButton = state.kind === 'list' || state.kind === 'loading';

  return (
    <ThemedView style={styles.container}>
      {wide ? (
        <WideLayout header={headerButton ? <Button label="New wheel" onPress={newWheel} /> : null}>
          <Body state={state} wide onOpen={open} onNew={newWheel} />
        </WideLayout>
      ) : (
        <PhoneLayout header={headerButton ? <Button label="New wheel" size="small" onPress={newWheel} /> : null}>
          <Body state={state} wide={false} onOpen={open} onNew={newWheel} />
        </PhoneLayout>
      )}
      <WheelNameSheet
        visible={creating}
        mode="create"
        onSubmit={createWheel}
        onClose={() => setCreating(false)}
      />
    </ThemedView>
  );
}

function PhoneLayout({ header, children }: { header: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <>
      <ScrollView contentContainerStyle={[styles.phoneContent, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.phoneHeader}>
          <ThemedText type="titlePhone" accessibilityRole="header" style={styles.flex}>
            Decide
          </ThemedText>
          {header}
        </View>
        {children}
      </ScrollView>
      <StatusBarScrim />
    </>
  );
}

function WideLayout({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <ScrollView contentContainerStyle={styles.wideScroll}>
      <View style={styles.wideContent}>
        <View style={styles.wideHeader}>
          <ThemedText type="titleDesktop" accessibilityRole="header">
            Decide
          </ThemedText>
          {header}
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

type BodyProps = {
  state: ListState;
  wide: boolean;
  onOpen: (id: DeciderWheel['id']) => void;
  onNew: () => void;
};

function Body({ state, wide, onOpen, onNew }: BodyProps) {
  switch (state.kind) {
    case 'loading':
      return (
        <View style={styles.loading}>
          <Spinner size={40} label="Loading the wheels" />
        </View>
      );
    case 'error':
      return (
        <View style={styles.error}>
          <ErrorState message="Could not reach the server." onRetry={state.retry} />
        </View>
      );
    case 'empty':
      return <Empty onNew={onNew} />;
    case 'list':
      return wide ? (
        <CardGrid wheels={state.wheels} onOpen={onOpen} />
      ) : (
        <View style={styles.list}>
          {state.wheels.map((wheel) => (
            <WheelCard key={wheel.id} wheel={wheel} onPress={() => onOpen(wheel.id)} />
          ))}
        </View>
      );
  }
}

function Empty({ onNew }: { onNew: () => void }) {
  return (
    <View style={styles.empty}>
      <View
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.emptyWheel}>
        <Wheel options={PLACEHOLDER_OPTIONS} size={size.wheel.empty} preview />
      </View>
      <ThemedText type="sectionHeader" style={styles.emptyTitle}>
        No wheels yet
      </ThemedText>
      <ThemedText type="secondary" themeColor="textSecondary" style={styles.emptyHelper}>
        Make a wheel for the things your household cannot decide.
      </ThemedText>
      <View style={styles.emptyButton}>
        <Button label="New wheel" size="large" onPress={onNew} />
      </View>
    </View>
  );
}

/**
 * Cards in columns at least 340 px wide, like CSS grid auto-fill: every card in a row has the
 * same width, also in the last row.
 */
function CardGrid({ wheels, onOpen }: { wheels: DeciderWheel[]; onOpen: (id: DeciderWheel['id']) => void }) {
  const [width, setWidth] = useState(0);
  const columns = Math.max(1, Math.floor((width + GRID_GAP) / (CARD_MIN_WIDTH + GRID_GAP)));
  const cardWidth = width > 0 ? (width - GRID_GAP * (columns - 1)) / columns : undefined;

  return (
    <View style={styles.grid} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {wheels.map((wheel) => (
        <View key={wheel.id} style={cardWidth ? { width: cardWidth } : styles.gridCardFallback}>
          <WheelCard wheel={wheel} onPress={() => onOpen(wheel.id)} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  phoneContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingBottom: BottomTabInset + spacing.md,
  },
  phoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: size.touchTarget,
    paddingHorizontal: 6,
    marginBottom: 22,
  },
  list: {
    gap: 10,
  },
  wideScroll: {
    paddingTop: 56,
    paddingHorizontal: 48,
    paddingBottom: 56,
  },
  wideContent: {
    width: '100%',
    maxWidth: size.contentMaxWidth,
    alignSelf: 'center',
  },
  wideHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  gridCardFallback: {
    flexGrow: 1,
    flexBasis: CARD_MIN_WIDTH,
  },
  loading: {
    paddingTop: 160,
    alignItems: 'center',
  },
  error: {
    paddingTop: 106,
  },
  empty: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 74,
    paddingHorizontal: 20,
  },
  emptyWheel: {
    width: size.wheel.empty,
    height: size.wheel.empty,
    opacity: 0.9,
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 20,
    lineHeight: 26,
    textAlign: 'center',
  },
  emptyHelper: {
    maxWidth: 290,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: 8,
  },
});
