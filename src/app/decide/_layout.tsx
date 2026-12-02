import { Stack } from 'expo-router';

import { useTheme } from '@/hooks/use-theme';

// The Decide tab: the wheel list and a wheel. The screens draw their own headers.
// See docs/plans/007-decider-wheel.md
export default function DecideLayout() {
  const colors = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}
