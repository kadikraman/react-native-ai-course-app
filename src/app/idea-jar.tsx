import { Button, Host } from '@expo/ui';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevAppearanceSwitch } from '@/components/dev-appearance-switch';
import { IdeaCard } from '@/components/idea-jar/idea-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useIdea } from '@/hooks/use-idea';
import type { Topic } from '@/lib/ideas';

const TOPIC_BUTTONS: { topic: Topic; label: string }[] = [
  { topic: 'dinner', label: 'Dinner ideas' },
  { topic: 'kids', label: 'Things to do with the kids' },
  { topic: 'seasonal', label: 'Seasonal home care tips' },
];

export default function IdeaJarScreen() {
  const { state, load } = useIdea();
  const selected = state.status === 'idle' ? undefined : state.topic;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Idea jar
          </ThemedText>
          <DevAppearanceSwitch />

          <View style={styles.buttons}>
            {TOPIC_BUTTONS.map(({ topic, label }) => (
              <Host key={topic} matchContents>
                <Button
                  label={label}
                  variant={topic === selected ? 'filled' : 'outlined'}
                  onPress={() => load(topic)}
                />
              </Host>
            ))}
          </View>

          <IdeaCard state={state} onAnother={() => selected && load(selected)} />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    padding: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.four,
  },
  buttons: {
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
});
