# Assets and app config

## Files

| File | Size | Use |
| --- | --- | --- |
| `assets/icons/icon.png` | 1024 | Default app icon (light). Full bleed, no rounded corners. The system masks it. |
| `assets/icons/ios-light.png` | 1024 | iOS icon, light |
| `assets/icons/ios-dark.png` | 1024 | iOS icon, dark. Transparent background: the system adds the dark background. |
| `assets/icons/ios-tinted.png` | 1024 | iOS icon, tinted. Grayscale. The system adds the tint. |
| `assets/icons/android-foreground.png` | 1024 | Android adaptive icon, foreground layer. The mark sits inside the 66 dp safe zone. |
| `assets/icons/android-background.png` | 1024 | Android adaptive icon, background layer (Denim `#3D5E8C`) |
| `assets/icons/android-monochrome.png` | 1024 | Android themed icon (only the alpha channel is used) |
| `assets/splash/splash-icon.png` | 1024 | Splash image, light mode |
| `assets/splash/splash-icon-dark.png` | 1024 | Splash image, dark mode |
| `assets/web/favicon.png` | 48 | Web favicon |
| `assets/web/icon-192.png`, `icon-512.png` | 192, 512 | Web app manifest icons |
| `assets/brand/mark-light.svg`, `mark-dark.svg`, `mark-mono.svg` | vector | App mark for the Name screen, the web top bar and other in-app uses |
| `assets/fonts/*.ttf` | variable | Instrument Sans, Figtree and Manrope (SIL Open Font License, see `OFL.txt`). Fallback only: prefer the `@expo-google-fonts` packages. |

The mark is a roof over a small liquid sphere. In the app, draw it from the SVG, for example with `react-native-svg`, or export PNGs at 1x, 2x and 3x. The SVG uses a clip path for the liquid.

## App config

Copy the files into the app (the paths below assume `assets/images/`). Then merge this into the app config. Check each key against the Expo docs for the SDK version that the app uses.

```json
{
  "expo": {
    "userInterfaceStyle": "automatic",
    "icon": "./assets/images/icon.png",
    "ios": {
      "icon": {
        "light": "./assets/images/ios-light.png",
        "dark": "./assets/images/ios-dark.png",
        "tinted": "./assets/images/ios-tinted.png"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/android-foreground.png",
        "backgroundImage": "./assets/images/android-background.png",
        "monochromeImage": "./assets/images/android-monochrome.png"
      }
    },
    "web": {
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 160,
          "backgroundColor": "#F6F1E9",
          "dark": {
            "image": "./assets/images/splash-icon-dark.png",
            "backgroundColor": "#1B1815"
          }
        }
      ]
    ]
  }
}
```

Notes:

- `userInterfaceStyle: "automatic"` lets the app follow the device. On Android it needs `expo-system-ui`.
- iOS 26 and later also accept an Icon Composer `.icon` file for `ios.icon`. If the app already uses one, build it from `assets/brand/mark-light.svg` as one layer on a Denim background, and keep the PNGs for the other platforms.
- The splash and the icons always use Denim. The user's theme is not known before the app starts.
- Remove the old Expo placeholder icon and splash, and the old blue `#208AEF` splash background.
- Test the icons and the splash on a release build. Expo Go shows a different splash.
