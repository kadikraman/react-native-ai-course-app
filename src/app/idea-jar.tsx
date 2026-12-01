import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';

export default function IdeaJarScreen() {
  const [text, setText] = useState('Loading...');

  useEffect(() => {
    fetch('/api/ideas?topic=dinner')
      .then((response) => response.json())
      .then((idea: { text: string }) => setText(idea.text))
      .catch((error: unknown) => setText(`Error: ${String(error)}`));
  }, []);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ThemedText type="subtitle" accessibilityRole="header">
          Idea jar
        </ThemedText>
        <ThemedText>{text}</ThemedText>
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
    padding: Spacing.three,
    gap: Spacing.three,
  },
});
