// TEMPORARY (plan 007, step 1): a wheel to try the spin, the haptic ticks and the confetti.
// The Decide tab replaces it in step 3.
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Wheel, type WheelController } from '@/components/decider/wheel';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const SETS: string[][] = [
  ['Pizza', 'Tacos', 'Sushi', 'Curry'],
  ['Pizza', 'Tacos'],
  ['Oppenheimer', 'Paddington 2', 'Spirited Away', 'The Grand Budapest Hotel', 'Arrival', 'Up', 'Heat', 'Alien'],
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', 'A very long option name that does not fit'],
];

export function DevWheelPanel() {
  const [setIndex, setSetIndex] = useState(0);
  const wheel = useRef<WheelController>(null);
  const [result, setResult] = useState<string | null>(null);
  const options = SETS[setIndex];

  return (
    <Card style={styles.card}>
      <ThemedText type="sectionHeader">Wheel test (temporary)</ThemedText>
      <Wheel
        options={options}
        size={280}
        controller={wheel}
        onLanded={(index) => setResult(options[index])}
      />
      <ThemedText type="body" style={styles.center} accessibilityLiveRegion="polite">
        {result ? `The wheel chose ${result}.` : ' '}
      </ThemedText>
      <View style={styles.row}>
        <Button
          label="Spin"
          size="large"
          onPress={() => {
            setResult(null);
            wheel.current?.spin(Math.floor(Math.random() * options.length));
          }}
        />
        <Button
          label={`Options: ${options.length}`}
          kind="outlined"
          onPress={() => {
            setResult(null);
            setSetIndex((value) => (value + 1) % SETS.length);
          }}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 12, marginTop: 24, overflow: 'hidden' },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center' },
});
