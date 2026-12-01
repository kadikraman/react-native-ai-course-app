// TEMPORARY (plan 006, step 1): switches the mode and theme, and shows the native controls
// with the design style. Settings > Appearance replaces it in step 6.
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AddItemForm } from '@/components/shopping-list/add-item-form';
import { ThemedText } from '@/components/themed-text';
import { LiquidSphere } from '@/components/shopping-list/liquid-sphere';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { InlineMessage } from '@/components/ui/inline-message';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/states';
import { TextField } from '@/components/ui/text-field';
import { THEME_NAMES, themes } from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

export function DevAppearanceSwitch() {
  const { appearance, theme, colors, setAppearance, setTheme } = useAppearance();

  return (
    <View style={[styles.box, { borderColor: colors.separator }]}>
      <View style={styles.row}>
        {(['automatic', 'light', 'dark'] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            onPress={() => setAppearance(value)}
            style={[styles.chip, value === appearance && { backgroundColor: colors.backgroundSelected }]}>
            <ThemedText type="caption">{value}</ThemedText>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        {THEME_NAMES.map((value) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            onPress={() => setTheme(value)}
            style={[styles.chip, value === theme && { backgroundColor: colors.backgroundSelected }]}>
            <ThemedText type="caption">{themes[value].label}</ThemedText>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        <Button label="Filled" onPress={() => Alert.alert('Alert title', 'The alert follows the mode.')} />
        <Button label="Outlined" kind="outlined" />
        <Button label="Text" kind="text" />
      </View>
      <View style={styles.row}>
        <Button label="Danger" kind="danger" />
        <Button label="Disabled" disabled />
      </View>
      <AddItemForm onAdd={() => {}} />
      <TextField placeholder="Your name" accessibilityLabel="Test field" />
      <TextField placeholder="Invite code" accessibilityLabel="Test error field" error />
      <InlineMessage kind="success" text="Your name is saved." />
      <InlineMessage kind="error" text="No household has this code." />
      <InlineMessage kind="neutral" text="You are already in this household." />
      <View style={styles.row}>
        <Chip label="Dinner ideas" icon="pot" selected onPress={() => {}} />
        <Chip label="Kids" icon="sparkle" selected={false} onPress={() => {}} />
      </View>
      <View style={styles.row}>
        <LiquidSphere ticked={2} total={5} celebration={0} />
        <LiquidSphere ticked={0} total={0} celebration={0} loading />
        <LiquidSphere ticked={2} total={5} celebration={0} compact size={44} />
        <Spinner label="Loading" />
      </View>
      <Card style={{ padding: 8 }}>
        <EmptyState icon="bag" title="Nothing on this list yet" />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 16, padding: 12, gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
});
