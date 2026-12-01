import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IdeaCard } from '@/components/idea-jar/idea-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StatusBarScrim } from '@/components/ui/status-bar-scrim';
import { Chip } from '@/components/ui/chip';
import { Icon, type IconName } from '@/components/ui/icon';
import { BottomTabInset, spacing } from '@/constants/theme';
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
      </ScrollView>
      <StatusBarScrim />
    </ThemedView>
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
