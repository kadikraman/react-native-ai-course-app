import type { ExpoConfig } from 'expo/config';

/**
 * App variants: development, preview and production can be on one device at the same time,
 * each with its own name, bundle identifier / package and URL scheme.
 * See https://docs.expo.dev/build-reference/variants/ and
 * docs/decisions/2026-12-02-app-variants.md
 *
 * APP_VARIANT comes from the EAS environment of each build profile (eas.json `environment`),
 * and from .env.local (development) for local commands. Without it, the app is production.
 */
type Variant = 'development' | 'preview' | 'production';

function getVariant(): Variant {
  const value = process.env.APP_VARIANT;
  return value === 'development' || value === 'preview' ? value : 'production';
}

const VARIANT = getVariant();
const IS_DEV = VARIANT === 'development';

const VARIANTS = {
  development: {
    name: 'My Home (Dev)',
    bundleIdentifier: 'com.expokadi.my-home-app.dev',
    package: 'com.expokadi.myhomeapp.dev',
    scheme: 'myhomeapp-dev',
  },
  preview: {
    name: 'My Home (Preview)',
    bundleIdentifier: 'com.expokadi.my-home-app.preview',
    package: 'com.expokadi.myhomeapp.preview',
    scheme: 'myhomeapp-preview',
  },
  production: {
    name: 'My Home',
    bundleIdentifier: 'com.expokadi.my-home-app',
    package: 'com.expokadi.myhomeapp',
    scheme: 'myhomeapp',
  },
} as const satisfies Record<
  Variant,
  { name: string; bundleIdentifier: string; package: string; scheme: string }
>;

const variant = VARIANTS[VARIANT];

const config: ExpoConfig = {
  name: variant.name,
  slug: 'my-home-app',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: variant.scheme,
  userInterfaceStyle: 'automatic',
  ios: {
    icon: {
      light: './assets/images/ios-light.png',
      dark: './assets/images/ios-dark.png',
      tinted: './assets/images/ios-tinted.png',
    },
    // The expo-widgets extension and app group follow this ID:
    // <bundleIdentifier>.ExpoWidgetsTarget and group.<bundleIdentifier>.
    bundleIdentifier: variant.bundleIdentifier,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#3D5E8C',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    package: variant.package,
  },
  web: {
    // The web app is one deployment (see AGENTS.md "Deploying"), so its name does not follow
    // the variant, even when a local export reads APP_VARIANT=development from .env.local.
    name: 'My Home',
    shortName: 'My Home',
    output: 'server',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        backgroundColor: '#F6F1E9',
        imageWidth: 200,
        dark: {
          image: './assets/images/splash-icon-dark.png',
          backgroundColor: '#1B1815',
        },
      },
    ],
    // Only the development build answers the scheme of Expo CLI's QR codes, so that a QR code
    // never opens the preview or production app.
    ['expo-dev-client', { addGeneratedScheme: IS_DEV }],
    [
      'expo-widgets',
      {
        enableAndroid: true,
        widgets: [
          {
            name: 'ShoppingLeft',
            displayName: 'Shopping list',
            description: 'How many items are left on your shopping list.',
            ios: {
              supportedFamilies: ['systemSmall'],
              initialLayout: 'src/widgets/shopping-left-widget.ios.tsx',
            },
            android: {
              targetCellWidth: 2,
              targetCellHeight: 2,
              minWidth: 110,
              minHeight: 110,
              initialLayout: 'src/widgets/shopping-left-widget.android.tsx',
            },
          },
        ],
      },
    ],
  ],
  // EAS Update, values from `eas update:configure`. See docs/decisions/2026-12-02-eas-update.md.
  // The appVersion policy: an update reaches only builds with the same `version`.
  // Raise `version` after each native change, so old builds do not get JS they cannot run.
  updates: {
    url: 'https://u.expo.dev/80020964-c476-4e6d-a7d1-1fc9f77a6bd4',
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {
      asyncRoutes: {
        web: true,
      },
    },
    eas: {
      projectId: '80020964-c476-4e6d-a7d1-1fc9f77a6bd4',
    },
  },
};

export default config;
