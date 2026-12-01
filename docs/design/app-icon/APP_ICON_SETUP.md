# App icon, favicon and splash screen setup

Instructions for Claude Code. Add the "Under one roof" icon assets to this Expo app.

## Goal

Replace the app's current icon, favicon and splash screen with the files in `assets/images/` from this package. Configure iOS light, dark and tinted icons, the Android adaptive icon (with a themed monochrome layer), the web favicon, and a light and dark splash screen.

## Files in this package

All files are PNG. Copy them into the project's `assets/images/` folder. Replace files with the same name.

| File | Size | Used for |
|---|---|---|
| `icon.png` | 1024 x 1024 | Top-level `icon` (fallback for all platforms) |
| `ios-light.png` | 1024 x 1024 | `ios.icon.light` |
| `ios-dark.png` | 1024 x 1024 | `ios.icon.dark` |
| `ios-tinted.png` | 1024 x 1024 | `ios.icon.tinted` |
| `android-icon-foreground.png` | 1024 x 1024, transparent | `android.adaptiveIcon.foregroundImage` |
| `android-icon-monochrome.png` | 1024 x 1024, transparent, white only | `android.adaptiveIcon.monochromeImage` |
| `favicon.png` | 256 x 256, transparent corners | `web.favicon` |
| `splash-icon.png` | 1024 x 1024, transparent | Splash screen image, light mode |
| `splash-icon-dark.png` | 1024 x 1024, transparent | Splash screen image, dark mode |

Colors used in the config:

- Android adaptive icon background: `#3D5E8C` (Denim accent)
- Splash background, light: `#F6F1E9` (base `background`, light)
- Splash background, dark: `#1B1815` (base `background`, dark)

## Steps

1. **Find the app config.** Look for `app.json`, `app.config.js` or `app.config.ts` in the project root. If there is more than one, the `.js` or `.ts` file usually reads from `app.json`. Edit the file that sets the `icon` and `splash` values. Keep its format.

2. **Copy the images.** Copy every file from this package's `assets/images/` into the project's `assets/images/`. If the project keeps images in a different folder (for example `assets/`), use that folder and change the paths in step 4 to match.

3. **Make sure `expo-splash-screen` is installed.** Check `package.json`. If it is missing, run:

   ```sh
   npx expo install expo-splash-screen
   ```

4. **Merge these keys into the config.** Do not remove other keys. If a key already exists, replace its value. If the `plugins` array already has an `expo-splash-screen` entry, replace that entry. Do not add a second one.

   ```json
   {
     "expo": {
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
           "foregroundImage": "./assets/images/android-icon-foreground.png",
           "monochromeImage": "./assets/images/android-icon-monochrome.png",
           "backgroundColor": "#3D5E8C"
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
             "backgroundColor": "#F6F1E9",
             "imageWidth": 200,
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

5. **Remove old settings that override the new ones.**
   - Remove `android.adaptiveIcon.backgroundImage` if it exists. It overrides `backgroundColor`.
   - Remove a top-level `splash` key if it exists. The `expo-splash-screen` plugin entry replaces it.
   - If `ios.icon` is a string (one file path), replace it with the object above.
   - If `ios.icon` points to an Icon Composer `.icon` directory, ask the user before you replace it.

6. **Delete unused image files.** Only delete old icon or splash files if nothing in the project references them. Search the codebase for each file name first. If you are not sure, leave them.

7. **Regenerate native projects if they exist.** Icon and splash changes only apply through Expo Prebuild.
   - If the project has no `ios/` and `android/` folders (Continuous Native Generation), do nothing here. EAS Build runs prebuild.
   - If the project has `ios/` and `android/` folders that are generated (for example they are in `.gitignore`), run `npx expo prebuild --clean`.
   - If the `ios/` and `android/` folders are committed and edited by hand, do not run `prebuild --clean`. Ask the user how they want to update the native icons.

8. **Check the config.** Run:

   ```sh
   npx expo config --type public
   ```

   Confirm that `icon`, `ios.icon`, `android.adaptiveIcon`, `web.favicon` and the `expo-splash-screen` plugin show the new paths. Confirm that every path points to a file that exists.

## How to test

- Expo Go and development builds do not show the real splash screen. Use a preview or production build to test it.
- iOS: switch the home screen between light, dark and tinted to see each icon.
- Android 13 and later: turn on "Themed icons" in system settings to see the monochrome icon.
- Web: run `npx expo start --web` and check the browser tab icon.
- On SDK 52 and earlier, iOS can cache the old launch screen. Run `npx expo run:ios --no-build-cache` to clear it.

## Sources

- Expo docs, splash screen and app icon: https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/
- Expo docs, app config reference: https://docs.expo.dev/versions/latest/config/app/
- Expo docs, progressive web apps (favicon): https://docs.expo.dev/guides/progressive-web-apps/
- Android docs, adaptive icons (66 dp safe zone in a 108 dp layer): https://developer.android.com/develop/ui/views/launch/icon_design_adaptive
