import { ConvexError } from 'convex/values';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfettiRain } from '@/components/decider/confetti-rain';
import { Wheel } from '@/components/decider/wheel';
import { WheelNameSheet } from '@/components/decider/wheel-name-sheet';
import type { WheelController } from '@/components/decider/wheel-types';
import { AddItemForm } from '@/components/shopping-list/add-item-form';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { InlineMessage } from '@/components/ui/inline-message';
import { Spinner } from '@/components/ui/spinner';
import { ErrorState } from '@/components/ui/states';
import { StatusBarScrim } from '@/components/ui/status-bar-scrim';
import { WebColumns } from '@/components/web-columns';
import { BottomTabInset, motion, size, spacing, wheel as wheelTokens } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useHousehold } from '@/hooks/use-household';
import { useReduceMotion } from '@/hooks/use-reduce-motion';
import { useTheme } from '@/hooks/use-theme';
import { timeAgo, useWheels, type WheelOption } from '@/hooks/use-wheels';
import { confirmDestructive, notify } from '@/lib/confirm';

import { OptionRow } from './option-row';
import { LastResultRow, ResultCard } from './result-card';
import { WheelMenu } from './wheel-menu';
import { RoundIconButton } from './wheel-menu-button';

// One wheel: the wheel, the result and the options. Phone layout, and 2 columns on web from
// 768 px. See docs/design/handoff/docs/screens.md, 7.3 to 7.5, and docs/plans/007-decider-wheel.md
// The server picks the result; this screen animates to it, and other screens see only the
// result. See docs/decisions/2026-12-02-wheel-result-server.md

/** A result card shown on this screen since it opened. */
type ShownResult = { label: string; spunByName: string; spunAt: number; from: 'me' | 'other' };
/** What the wheel must do once its controller exists (it can be null for a moment on web). */
type WheelCommand = { kind: 'place' | 'reveal'; index: number; key: number };
type Message = { where: 'spin' | 'options'; text: string };

const NO_OPTIONS: WheelOption[] = [];
const SERVER_ERROR = 'Could not reach the server. Try again.';

function errorText(error: unknown, fallback: string) {
  const kind = error instanceof ConvexError ? (error.data as { kind?: string } | undefined)?.kind : undefined;
  if (kind === 'wheelFull') return 'A wheel holds up to 12 options.';
  if (kind === 'tooFewOptions') return 'Add at least 2 options to spin.';
  return fallback;
}

/** Back to the wheel list, also when the wheel screen was opened from a link. */
function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/decide');
}

function announce(text: string) {
  // On web this does nothing; the result area is a live region there.
  AccessibilityInfo.announceForAccessibility(text);
}

export function WheelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const household = useHousehold();
  const { wheels, rename, remove, addOption, removeOption, spin } = useWheels();
  const breakpoint = useBreakpoint();
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();

  const wheel = wheels?.find((item) => item.id === id);
  const options = wheel?.options ?? NO_OPTIONS;
  const slices = options.map((option) => ({ id: option.id, label: option.label }));
  const myName = household.status === 'ready' ? household.name : '';

  const controller = useRef<WheelController | null>(null);
  const [spinning, setSpinning] = useState(false);
  // The newest spin time this screen has shown or placed. undefined until the wheel loads.
  const [seen, setSeen] = useState<number | null | undefined>(undefined);
  const [result, setResult] = useState<ShownResult | null>(null);
  const [command, setCommand] = useState<WheelCommand | null>(null);
  const [remoteAnnouncement, setRemoteAnnouncement] = useState<{ text: string; key: number } | null>(null);
  const [confetti, setConfetti] = useState(0);
  const [message, setMessage] = useState<Message | null>(null);
  const [renaming, setRenaming] = useState(false);

  const pendingSpin = useRef<{ label: string; spunAt: number } | null>(null);
  const spinTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const highlighted = useRef(false);
  const left = useRef(false);
  // The options when the server answers a spin, which can differ from those at the press.
  const latestOptions = useRef<WheelOption[]>(options);

  // Sync from Convex during render (the "previous value in state" pattern, as in useCountdown
  // in src/components/idea-jar/idea-card.tsx), so that no effect sets state.
  const last = wheel?.lastResult;
  if (wheel && seen === undefined) {
    // Opening the wheel: put the last result under the pointer, with no effects.
    setSeen(last?.spunAt ?? null);
    const index = last ? options.findIndex((option) => option.id === last.optionId) : -1;
    if (last && index >= 0) setCommand({ kind: 'place', index, key: last.spunAt });
  } else if (wheel && last && !spinning && last.spunAt > (seen ?? -Infinity)) {
    // Someone else spun. (While I spin, my own new result arrives too; my spin handler marks
    // it as seen before the spinning state ends.)
    setSeen(last.spunAt);
    setResult({ label: last.label, spunByName: last.spunByName, spunAt: last.spunAt, from: 'other' });
    const index = options.findIndex((option) => option.id === last.optionId);
    if (index >= 0) setCommand({ kind: 'reveal', index, key: last.spunAt });
    setRemoteAnnouncement({
      // The name starts the sentence, and the name of a deleted member is "a former member".
      text: `${last.spunByName.charAt(0).toUpperCase()}${last.spunByName.slice(1)} spun the wheel. The wheel chose ${last.label}.`,
      key: last.spunAt,
    });
    // With reduce motion: no confetti. See docs/design/handoff/docs/accessibility-and-motion.md
    if (!reduceMotion) setConfetti((count) => count + 1);
  }

  useEffect(() => {
    latestOptions.current = options;
  }, [options]);

  // Runs the place or reveal on the wheel. On web, the controller is null while Skia loads,
  // so it tries again every 100 ms until the wheel is ready.
  useEffect(() => {
    if (!command) return;
    const run = () => {
      const wheelController = controller.current;
      if (!wheelController) return false;
      wheelController[command.kind](command.index);
      return true;
    };
    if (run()) return;
    const timer = setInterval(() => {
      if (run()) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [command]);

  useEffect(() => {
    if (remoteAnnouncement) announce(remoteAnnouncement.text);
  }, [remoteAnnouncement]);

  // New or removed options: the old winner highlight no longer matches the slices.
  const optionKey = options.map((option) => option.id).join(',');
  useEffect(() => {
    if (!highlighted.current) return;
    controller.current?.clearWinner();
    highlighted.current = false;
  }, [optionKey]);

  // Someone else deleted the wheel: back to the list.
  const gone = Array.isArray(wheels) && !wheel;
  useEffect(() => {
    if (!gone || left.current) return;
    left.current = true;
    leave();
  }, [gone]);

  useEffect(
    () => () => {
      if (spinTimer.current) clearTimeout(spinTimer.current);
    },
    [],
  );

  function finishMySpin() {
    const pending = pendingSpin.current;
    if (!pending) return;
    pendingSpin.current = null;
    if (spinTimer.current) clearTimeout(spinTimer.current);
    spinTimer.current = null;
    setResult({ label: pending.label, spunByName: myName, spunAt: pending.spunAt, from: 'me' });
    setSpinning(false);
    announce(`The wheel chose ${pending.label}.`);
  }

  async function handleSpinRequest(direction: 1 | -1) {
    if (!wheel || spinning || options.length < wheelTokens.minOptions) return;
    setSpinning(true);
    setMessage(null);
    try {
      const answer = await spin(wheel.id);
      setSeen((value) => Math.max(value ?? 0, answer.spunAt));
      const current = latestOptions.current;
      let index = current.findIndex((option) => option.id === answer.optionId);
      if (index < 0) index = Math.min(answer.index, current.length - 1);
      pendingSpin.current = { label: current[index]?.label ?? '', spunAt: answer.spunAt };
      const wheelController = controller.current;
      if (!wheelController || index < 0) {
        finishMySpin();
        return;
      }
      wheelController.spin(index, direction);
      // In case onLanded never comes (for example, the wheel was replaced), end the spin anyway.
      spinTimer.current = setTimeout(finishMySpin, motion.spinMs + 2000);
    } catch (error) {
      console.warn('Could not spin the wheel', error);
      setSpinning(false);
      setMessage({ where: 'spin', text: errorText(error, SERVER_ERROR) });
    }
  }

  function handleLanded() {
    highlighted.current = true;
    finishMySpin();
  }

  function handleAdd(label: string) {
    if (!wheel) return;
    setMessage(null);
    addOption(wheel.id, label).catch((error) => {
      console.warn('Could not add the option', error);
      setMessage({ where: 'options', text: errorText(error, SERVER_ERROR) });
    });
  }

  function handleRemove(optionId: string) {
    if (!wheel) return;
    setMessage(null);
    removeOption(wheel.id, optionId).catch((error) => {
      console.warn('Could not remove the option', error);
      setMessage({ where: 'options', text: errorText(error, SERVER_ERROR) });
    });
  }

  function confirmDelete() {
    if (!wheel) return;
    const wheelId = wheel.id;
    confirmDestructive({
      title: 'Delete this wheel?',
      message: 'This deletes the wheel and its options for everyone in this household.',
      confirmLabel: 'Delete',
      onConfirm: () => {
        left.current = true;
        remove(wheelId)
          .then(leave)
          .catch((error) => {
            console.warn('Could not delete the wheel', error);
            left.current = false;
            notify('Could not delete the wheel', SERVER_ERROR);
          });
      },
    });
  }

  const wide = breakpoint !== 'phone';
  const failed = household.status === 'error' || wheels === null;

  // Loading, server error, or the wheel is gone (we are on the way back to the list).
  if (failed || !wheel) {
    const body = failed ? (
      <ErrorState
        message="Could not reach the server."
        onRetry={household.status === 'error' ? household.retry : undefined}
      />
    ) : (
      <Spinner size={40} label="Loading the wheel" />
    );
    return (
      <ThemedView style={styles.container}>
        {wide ? (
          <View style={styles.wideState}>
            <BackLink />
            <View style={styles.stateBody}>{body}</View>
          </View>
        ) : (
          <>
            <View style={[styles.topRow, { paddingTop: insets.top + spacing.xs }]}>
              <RoundIconButton icon="chevronLeft" label="Back to Decide" onPress={leave} />
            </View>
            <View style={styles.stateBody}>{body}</View>
          </>
        )}
      </ThemedView>
    );
  }

  const count = options.length;
  const full = count >= wheelTokens.maxOptions;
  const tooFew = count < wheelTokens.minOptions;
  const countText = count === 1 ? '1 option' : `${count} options`;
  const resultByLine = (spunByName: string, spunAt: number) => `Spun by ${spunByName} · ${timeAgo(spunAt)}`;
  const shownName = (shown: ShownResult) =>
    shown.from === 'me' && last?.spunAt === shown.spunAt ? last.spunByName : shown.spunByName || myName;

  const menu = <WheelMenu wheelName={wheel.name} onRename={() => setRenaming(true)} onDelete={confirmDelete} />;

  const wheelSize = breakpoint === 'desktop' ? size.wheel.desktop : breakpoint === 'tablet' ? size.wheel.tablet : size.wheel.phone;
  const wheelView = (
    <View style={styles.wheelBlock}>
      <Wheel
        options={slices}
        size={wheelSize}
        name={wheel.name}
        controller={controller}
        onSpinRequest={handleSpinRequest}
        spinDisabled={spinning || tooFew}
        onLanded={handleLanded}
      />
      {tooFew ? (
        <ThemedText type="secondary" weight={600} themeColor="textSecondary" style={styles.helper}>
          Add at least 2 options to spin.
        </ThemedText>
      ) : null}
    </View>
  );

  // The result area is always mounted, so that on web its live region reads a new card.
  const resultArea = (
    <View
      role={Platform.OS === 'web' ? 'status' : undefined}
      aria-live={Platform.OS === 'web' ? 'polite' : undefined}
      style={styles.resultArea}>
      {spinning ? null : result ? (
        <ResultCard
          key={result.spunAt}
          label={result.label}
          byLine={resultByLine(shownName(result), result.spunAt)}
          enter={result.from === 'other' && !reduceMotion ? 'rise' : 'fade'}
        />
      ) : last ? (
        <LastResultRow label={last.label} byLine={resultByLine(last.spunByName, last.spunAt)} />
      ) : null}
      {message?.where === 'spin' ? <InlineMessage kind="error" text={message.text} /> : null}
    </View>
  );

  const optionsHeader = (
    <View style={[styles.optionsHeader, wide && styles.optionsHeaderWide]}>
      <ThemedText type="sectionHeader" accessibilityRole="header" style={wide && styles.optionsTitleWide}>
        Options
      </ThemedText>
      <ThemedText type="caption" weight={600} themeColor="textSecondary">
        {`${count} of ${wheelTokens.maxOptions}`}
      </ThemedText>
    </View>
  );

  // While the wheel spins, the options are dimmed and cannot be used.
  const optionsBody = (
    <View
      pointerEvents={spinning ? 'none' : 'auto'}
      style={[styles.optionsBody, wide && styles.optionsBodyWide, spinning && styles.busy]}>
      <View style={full && !spinning ? styles.fullRow : undefined}>
        <AddItemForm
          onAdd={handleAdd}
          placeholder="Add an option"
          accessibilityLabel="New option name"
          maxLength={wheelTokens.maxOptionLength}
          disabled={spinning || full}
        />
      </View>
      {full ? <InlineMessage kind="neutral" text="A wheel holds up to 12 options." /> : null}
      {message?.where === 'options' ? <InlineMessage kind="error" text={message.text} /> : null}
      <View style={[styles.rows, wide && styles.rowsWide]}>
        {options.map((option, index) => (
          <OptionRow
            key={option.id}
            option={option}
            index={index}
            count={count}
            disabled={spinning}
            onRemove={() => handleRemove(option.id)}
          />
        ))}
      </View>
    </View>
  );

  const sheet = (
    <WheelNameSheet
      visible={renaming}
      mode="rename"
      initialName={wheel.name}
      onSubmit={async (name) => {
        await rename(wheel.id, name);
        setRenaming(false);
      }}
      onClose={() => setRenaming(false)}
    />
  );

  // Web from 768 px: the wheel on the left, the options on the right.
  if (wide) {
    return (
      <ThemedView style={styles.container}>
        <WebColumns
          leftWidth={[400, 480]}
          rightBasis={420}
          left={
            <View>
              <BackLink />
              <View style={styles.wideTitleRow}>
                <View style={styles.flex}>
                  <ThemedText type="titleDesktop" accessibilityRole="header" numberOfLines={3}>
                    {wheel.name}
                  </ThemedText>
                  <ThemedText type="secondary" themeColor="textSecondary" style={styles.countWide}>
                    {countText}
                  </ThemedText>
                </View>
                {menu}
              </View>
              <View style={styles.wheelWide}>{wheelView}</View>
              {resultArea}
            </View>
          }
          right={
            <View style={styles.rightWide}>
              {optionsHeader}
              {optionsBody}
            </View>
          }
        />
        <ConfettiRain trigger={confetti} />
        {sheet}
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.topRow}>
          <RoundIconButton icon="chevronLeft" label="Back to Decide" onPress={leave} />
          {menu}
        </View>
        <View style={styles.titleBlock}>
          <ThemedText type="titlePhone" accessibilityRole="header">
            {wheel.name}
          </ThemedText>
          <ThemedText type="secondary" themeColor="textSecondary">
            {countText}
          </ThemedText>
        </View>
        <View style={styles.wheelPhone}>{wheelView}</View>
        <View style={styles.side}>{resultArea}</View>
        {optionsHeader}
        <View style={styles.side}>{optionsBody}</View>
      </ScrollView>
      <StatusBarScrim />
      <ConfettiRain trigger={confetti} />
      {sheet}
    </ThemedView>
  );
}

/** The web "Decide" back link above the title. */
function BackLink() {
  const colors = useTheme();
  return (
    <Pressable
      role="link"
      accessibilityLabel="Back to Decide"
      onPress={leave}
      style={({ hovered }) => [styles.backLink, hovered && { opacity: 0.75 }]}>
      <Icon name="chevronLeft" size={16} color={colors.textSecondary} />
      <ThemedText type="secondary" weight={600} themeColor="textSecondary">
        Decide
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingBottom: BottomTabInset + spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    zIndex: 10,
  },
  titleBlock: {
    paddingTop: 10,
    paddingHorizontal: spacing.screen,
    gap: 2,
  },
  wheelPhone: {
    paddingTop: spacing.lg,
    alignItems: 'center',
  },
  wheelBlock: {
    alignItems: 'center',
  },
  helper: {
    marginTop: 22,
    textAlign: 'center',
  },
  side: {
    paddingHorizontal: spacing.md,
  },
  resultArea: {
    paddingTop: 24,
    gap: spacing.xs,
  },
  optionsHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingTop: 28,
    paddingBottom: 10,
    paddingHorizontal: spacing.screen,
  },
  optionsHeaderWide: {
    paddingTop: 0,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  optionsTitleWide: {
    fontSize: 15,
  },
  optionsBody: {
    gap: spacing.sm,
  },
  optionsBodyWide: {
    gap: 10,
  },
  busy: {
    opacity: 0.55,
  },
  fullRow: {
    opacity: 0.6,
  },
  rows: {
    gap: spacing.xs,
  },
  rowsWide: {
    gap: 10,
    paddingTop: 6,
  },
  wideState: {
    paddingTop: 56,
    paddingHorizontal: 48,
    width: '100%',
    maxWidth: size.contentMaxWidth,
    alignSelf: 'center',
  },
  stateBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: BottomTabInset,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    minHeight: 44,
  },
  wideTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginTop: 4,
    zIndex: 10,
  },
  countWide: {
    marginTop: 4,
  },
  wheelWide: {
    alignSelf: 'center',
    marginTop: 44,
    marginBottom: 12,
  },
  rightWide: {
    paddingTop: 52,
  },
});
