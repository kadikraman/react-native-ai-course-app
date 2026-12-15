import { NativeTabs } from 'expo-router/native-tabs';

import { FEATURES } from '@/constants/features';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  const colors = useTheme();

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundSelected}
      rippleColor={`${colors.accent}26`}
      tintColor={colors.accent}
      iconColor={{ default: colors.text, selected: colors.accent }}
      labelStyle={{ default: { color: colors.text }, selected: { color: colors.accent } }}>
      {FEATURES.map((feature) => (
        <NativeTabs.Trigger key={feature.name} name={feature.name}>
          <NativeTabs.Trigger.Label>{feature.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={feature.sf} md={feature.md} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
