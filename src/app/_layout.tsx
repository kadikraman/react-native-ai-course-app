import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { HouseholdGate } from '@/components/household-gate';
import { HouseholdProvider } from '@/components/household-provider';

SplashScreen.preventAutoHideAsync();

// https://docs.convex.dev/quickstart/react-native
const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ConvexProvider client={convex}>
      <HouseholdProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <AnimatedSplashOverlay />
            <HouseholdGate>
              <AppTabs />
            </HouseholdGate>
          </ThemeProvider>
        </GestureHandlerRootView>
      </HouseholdProvider>
    </ConvexProvider>
  );
}
