import {
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
} from '@expo-google-fonts/figtree';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect, useMemo } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import AppTabs from '@/components/app-tabs';
import { AppearanceProvider } from '@/components/appearance-provider';
import { HouseholdGate } from '@/components/household-gate';
import { HouseholdProvider } from '@/components/household-provider';
import { ShoppingWidgetSync } from '@/components/shopping-widget-sync';
import { useAppearance } from '@/hooks/use-theme';

SplashScreen.preventAutoHideAsync();

// https://docs.convex.dev/quickstart/react-native
const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL!, {
  unsavedChangesWarning: false,
});

// All 3 themes load at start, so that a theme change is instant.
// See docs/decisions/2026-12-01-fonts-google-fonts-usefonts.md
const FONTS = {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
  Figtree_400Regular,
  Figtree_500Medium,
  Figtree_600SemiBold,
  Figtree_700Bold,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(FONTS);
  const fontsReady = fontsLoaded || fontError != null;

  useEffect(() => {
    if (fontError) console.warn('Could not load the fonts', fontError);
  }, [fontError]);

  return (
    <ConvexProvider client={convex}>
      <AppearanceProvider>
        <HouseholdProvider>
          <ShoppingWidgetSync />
          <GestureHandlerRootView style={{ flex: 1 }}>
            <Themed fontsReady={fontsReady}>
              <HouseholdGate>
                <AppTabs />
              </HouseholdGate>
            </Themed>
          </GestureHandlerRootView>
        </HouseholdProvider>
      </AppearanceProvider>
    </ConvexProvider>
  );
}

/** Holds the splash screen until the fonts and the Appearance settings are ready. */
function Themed({ fontsReady, children }: { fontsReady: boolean; children: ReactNode }) {
  const { loaded, scheme, colors } = useAppearance();
  const ready = fontsReady && loaded;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  const navigationTheme = useMemo(() => {
    const fallback = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...fallback,
      colors: {
        ...fallback.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.background,
        text: colors.text,
        border: colors.separator,
        notification: colors.danger,
      },
    };
  }, [scheme, colors]);

  if (!ready) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeProvider>
  );
}
