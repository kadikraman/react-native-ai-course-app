import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DevWheelPanel } from '@/components/decider/dev-wheel-panel';
import { IdeaCard } from '@/components/idea-jar/idea-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StatusBarScrim } from '@/components/ui/status-bar-scrim';
import { Chip } from '@/components/ui/chip';
import { Icon, type IconName } from '@/components/ui/icon';
import { WebColumns } from '@/components/web-columns';
import { BottomTabInset, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useIdea } from '@/hooks/use-idea';
import { useTheme } from '@/hooks/use-theme';
import type { Topic } from '@/lib/ideas';

const TOPICS: { topic: Topic; label: string; icon: IconName }[] = [
  { topic: 'dinner', label: 'Dinner ideas', icon: 'pot' },
  { topic: 'kids', label: 'Things to do with the kids', icon: 'sparkle' },
  { topic: 'seasonal', label: 'Seasonal home care tips', icon: 'leaf' },
];

export default function IdeaJarScreen() {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const { state, load } = useIdea();
  const selected = state.status === 'idle' ? undefined : state.topic;
  const breakpoint = useBreakpoint();

  // Web from 768 px: the title and the topics as a list on the left, a large card on the right.
  if (breakpoint !== 'phone') {
    return (
      <ThemedView style={styles.container}>
        <WebColumns
          leftWidth={[300, 360]}
          left={
            <View style={styles.wideLeft}>
              <View style={styles.wideHeader}>
                <ThemedText type="titleDesktop" accessibilityRole="header" style={styles.flex}>
                  Idea jar
                </ThemedText>
                <View style={[styles.jar, styles.jarLarge, { backgroundColor: colors.backgroundSelected }]}>
                  <Icon name="jar" size={26} color={colors.accent} />
                </View>
              </View>
              <View role="radiogroup" accessibilityRole="radiogroup" aria-label="Topic" style={styles.topicList}>
                {TOPICS.map(({ topic, label, icon }) => (
                  <TopicRow
                    key={topic}
                    label={label}
                    icon={icon}
                    selected={topic === selected}
                    onPress={() => load(topic)}
                  />
                ))}
              </View>
            </View>
          }
          right={<IdeaCard large state={state} onAnother={() => selected && load(selected)} />}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.header}>
          <ThemedText type="titlePhone" accessibilityRole="header" style={styles.flex}>
            Idea jar
          </ThemedText>
          <View style={[styles.jar, { backgroundColor: colors.backgroundSelected }]}>
            <Icon name="jar" size={22} color={colors.accent} />
          </View>
        </View>

        <View style={styles.chips} role="radiogroup" accessibilityRole="radiogroup" aria-label="Topic">
          {TOPICS.map(({ topic, label, icon }) => (
            <Chip
              key={topic}
              label={label}
              icon={icon}
              selected={topic === selected}
              onPress={() => load(topic)}
            />
          ))}
        </View>

        <IdeaCard state={state} onAnother={() => selected && load(selected)} />
        <DevWheelPanel />
      </ScrollView>
      <StatusBarScrim />
    </ThemedView>
  );
}

type TopicRowProps = { label: string; icon: IconName; selected: boolean; onPress: () => void };

/** A topic in the desktop list: a 56 px row, one of a radio group. */
function TopicRow({ label, icon, selected, onPress }: TopicRowProps) {
  const colors = useTheme();
  return (
    <Pressable
      role="radio"
      accessibilityRole="radio"
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ hovered }) => [
        styles.topicRow,
        selected
          ? { backgroundColor: colors.accent }
          : { backgroundColor: hovered ? colors.backgroundSelected : 'transparent' },
      ]}>
      <Icon name={icon} size={20} color={selected ? colors.onAccent : colors.accent} />
      <ThemedText type="body" weight={700} style={{ color: selected ? colors.onAccent : colors.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wideLeft: {
    gap: 32,
  },
  wideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  jarLarge: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  topicList: {
    gap: 6,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: 18,
    cursor: 'pointer',
  },
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: BottomTabInset + spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginBottom: 20,
  },
  jar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.lg - 8,
  },
});
