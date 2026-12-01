import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Icon, type IconName } from '@/components/ui/icon';
import {
  type Appearance,
  fontFiles,
  getColors,
  THEME_NAMES,
  type ThemeName,
  themes,
} from '@/constants/theme';
import { useAppearance } from '@/hooks/use-theme';

const MODES: { value: Appearance; label: string; icon: IconName }[] = [
  { value: 'automatic', label: 'Automatic', icon: 'automatic' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

/**
 * Settings > Appearance: the mode control and the 3 themes. A change applies at once.
 * See docs/decisions/2026-12-01-theme-mode-device-settings.md
 */
export function AppearanceSection() {
  const { appearance, theme, scheme, colors, setAppearance, setTheme } = useAppearance();

  return (
    <View style={styles.section}>
      <ThemedText type="secondary" weight={700} themeColor="textSecondary">
        Mode
      </ThemedText>
      <View
        role="radiogroup"
        accessibilityRole="radiogroup"
        aria-label="Mode"
        style={[styles.segments, { backgroundColor: colors.background, borderColor: colors.separator }]}>
        {MODES.map(({ value, label, icon }) => {
          const selected = value === appearance;
          return (
            <Pressable
              key={value}
              role="radio"
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              accessibilityLabel={label}
              onPress={() => setAppearance(value)}
              style={[
                styles.segment,
                selected && {
                  backgroundColor: colors.backgroundElement,
                  boxShadow: '0 1px 3px rgba(70,50,30,0.12)',
                },
              ]}>
              <Icon name={icon} size={17} color={selected ? colors.text : colors.textSecondary} />
              <ThemedText
                type="secondary"
                weight={selected ? 700 : 500}
                themeColor={selected ? 'text' : 'textSecondary'}
                numberOfLines={1}>
                {label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
      <ThemedText type="secondary" themeColor="textSecondary">
        Automatic follows the light or dark setting of your device.
      </ThemedText>

      <ThemedText type="secondary" weight={700} themeColor="textSecondary" style={styles.themeLabel}>
        Theme
      </ThemedText>
      <View role="radiogroup" accessibilityRole="radiogroup" aria-label="Theme" style={styles.themes}>
        {THEME_NAMES.map((name) => (
          <ThemeRow
            key={name}
            name={name}
            selected={name === theme}
            scheme={scheme}
            onPress={() => setTheme(name)}
          />
        ))}
      </View>
      <ThemedText type="secondary" themeColor="textSecondary">
        The theme changes the accent color and the font. Mode and theme apply only on this device.
      </ThemedText>
    </View>
  );
}

type ThemeRowProps = {
  name: ThemeName;
  selected: boolean;
  scheme: 'light' | 'dark';
  onPress: () => void;
};

/** One theme: an "Aa" sample in its own font and accent, the name, the font and 2 color dots. */
function ThemeRow({ name, selected, scheme, onPress }: ThemeRowProps) {
  const { colors } = useAppearance();
  const own = getColors(name, scheme);
  const fonts = fontFiles[name];

  return (
    <Pressable
      role="radio"
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      accessibilityLabel={`${themes[name].label}, ${themes[name].fontFamily}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.themeRow,
        {
          backgroundColor: pressed ? colors.backgroundSelected : colors.background,
          borderColor: selected ? own.accent : colors.separator,
          borderWidth: selected ? 2 : 1,
        },
      ]}>
      <View style={[styles.sample, { backgroundColor: own.backgroundElement }]}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: own.accent }}>Aa</Text>
      </View>
      <View style={styles.flex}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.text }}>
          {themes[name].label}
        </Text>
        <ThemedText type="caption" themeColor="textSecondary">
          {themes[name].fontFamily}
        </ThemedText>
      </View>
      <View style={[styles.dot, { backgroundColor: own.accent }]} />
      <View style={[styles.dot, { backgroundColor: own.sphereLiquid }]} />
      <View
        style={[
          styles.check,
          selected ? { backgroundColor: own.accent } : { backgroundColor: 'transparent' },
        ]}>
        {selected ? <Icon name="check" size={14} color={own.onAccent} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  segments: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 999,
    padding: 4,
    gap: 2,
  },
  segment: {
    flexGrow: 1,
    flexShrink: 0,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 6,
  },
  themeLabel: {
    marginTop: 10,
  },
  themes: {
    gap: 8,
  },
  themeRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  sample: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flex: {
    flex: 1,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    marginLeft: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
