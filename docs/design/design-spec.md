# Design spec: My Home App

Date: 2026-12-01
For: Claude Design
Status: brief for a first proof of concept (POC)

## 1. What we ask you to do

Design a clean, minimal visual language for a household app. The app runs on iPhone, Android and the web. It must look good on a phone and on a desktop browser, in light mode and in dark mode.

Do not design the full app yet. First, make a **small POC with 4 design directions**. The owner reviews the 4 directions, picks one (or mixes parts of them), and iterates with you. After the owner selects a direction, you make the full design.

Section 3 gives the POC scope. Sections 4 to 8 describe every screen, element and state that the full design must cover. Use them for the POC too, so that each direction shows real content.

## 2. The product

The app is a "home superapp" for one household. It starts with a shared shopping list and gets more features over time. Today it has three features, each in its own tab:

1. **Shopping**: a shared shopping list. All members of the household see the same list, live.
2. **Idea jar**: gives a random idea for dinner, for things to do with the kids, or a seasonal home care tip.
3. **Settings**: your name, your households, the invite code, and joining another household.

How a household works:

- There are no accounts and no passwords. On first open, the app asks only for your name.
- Each device makes its own household. To share a list, another person types your household's 8-character invite code (for example `K7QM-4XTR`).
- A device can be in more than one household. One household is "current", and the Shopping tab shows its list.
- Each item shows who added it and who ticked it off.

The users are family members and housemates. They use the app quickly, often with one hand, in a shop. The tone is calm, friendly and practical.

## 3. The POC: 4 design directions

### 3.1 What each direction contains

For each of the 4 directions, deliver:

1. **A name and a short rationale** (2 to 4 sentences): the idea, the mood, and why it fits a home app.
2. **A small token sheet**:
   - Colors for light mode and dark mode: background, surface (cards, grouped lists), selected surface, primary text, secondary text, accent, text on accent, danger, text on danger, separator.
   - Type scale: screen title, section header, body, secondary/caption, large display (for the invite code and the idea text). Name the font family.
   - Corner radius, spacing scale, and the style of shadows or borders (if any).
3. **These frames**:

| Screen | Phone (390 pt wide) light | Phone dark | Desktop web (1440 px wide) light or dark |
| --- | --- | --- | --- |
| Shopping list, with about 6 items (some ticked) | Yes | Yes | Yes |
| Idea jar, with an idea on the card | Yes | No | No |
| Settings | Yes | No | No |

That is 5 frames for each direction, 20 frames in total. Put the 4 directions side by side on one canvas, so that the owner can compare them at a glance.

### 3.2 How the 4 directions must differ

Make the 4 directions clearly different from each other. All 4 must stay clean and minimal. Change things like color temperature, type, density, shape and how much the accent color is used. These are starting points. You can replace any of them with a better idea:

- **A. Quiet native**: close to the iOS and Material system look. System fonts, neutral greys, one accent color, grouped lists. Feels like a built-in app.
- **B. Warm home**: warm off-white and warm dark backgrounds, soft rounded shapes, a muted natural accent (for example sage or terracotta). Feels cosy.
- **C. Editorial mono**: mostly black, white and greys, with strong type (for example a serif or a characterful sans for titles). Very little color. Feels calm and premium.
- **D. Soft color per feature**: each feature has its own soft tint (Shopping, Idea jar, Settings), used for the title area, the tab icon and the main controls. Feels playful but still tidy.

### 3.3 What the owner looks for in the review

- Does it look clean and minimal, with no visual noise?
- Do light mode and dark mode both look intentional (not only inverted)?
- Does the desktop web layout look designed for a wide screen, not like a stretched phone?
- Is the shopping list fast to read and to use with one hand?
- Does the liquid sphere (section 6.2) fit the style?
- Can the style grow to 6 to 10 features later?

## 4. Platforms, layout and technical limits

### 4.1 Platforms

- **iPhone** and **Android** phones, portrait only.
- **Web**, from phone width (360 px) to wide desktop (1440 px and more). The web app runs at https://my-home-app.expo.app.

### 4.2 Navigation today

- **Phone**: a native bottom tab bar with 3 tabs: Shopping (home icon), Idea jar (light bulb icon), Settings (gear icon). On iOS this is the system tab bar (with the system "glass" look on recent iOS versions). On Android it is the Material bottom navigation. You can choose the icons, the colors and the selected state. You cannot change the shape of the native bar much.
- **Web**: a pill-shaped tab bar at the top. Below it, each screen sits in one centered column, max 600 px wide.

### 4.3 What we want you to propose

- A **desktop web layout** that uses the space well. For example: a left sidebar for the features and a wider content area, or a two-pane layout (list and sphere side by side). The owner is open to a change.
- A **navigation that scales** to 6 to 10 features. On the phone, the tab bar holds 5 tabs at most. Show (in the full design, not in the POC) how more features fit, for example a "More" tab or a home screen with feature tiles.
- **Breakpoints**: phone (below 768 px), tablet (768 to 1199 px), desktop (1200 px and more). Tell us how each screen changes between them.

### 4.4 Technical limits that affect the design

- The app uses React Native with Expo. Text fields and buttons on the phone are **native controls** (SwiftUI on iOS, Jetpack Compose on Android). They follow the platform style. You can set colors, the button style (filled or outlined) and the size. Very custom shapes for these controls are harder; mark them as "custom" if you design them.
- The confirmation dialogs (Leave household, Delete household data) use the native alert on the phone. On web they use the browser's confirm dialog today. You can design a custom web dialog.
- Use only free fonts (for example Google Fonts) or the system fonts.
- The liquid sphere is a GPU shader. It takes **two colors** from the theme: the liquid color and the empty color. Give both colors for light and dark mode.

## 5. Global design rules

- **Clean and minimal**: few elements, lots of space, one clear action on each screen.
- **Light and dark mode**: the app follows the device setting. Every frame and every token needs a light and a dark value.
- **Accessibility**:
  - Text contrast at least WCAG AA (4.5:1 for body text, 3:1 for large text and icons).
  - Touch targets at least 44 x 44 pt.
  - Layouts must work with large text sizes (Dynamic Type on iOS, font scale on Android, browser zoom on web).
  - Do not use color as the only signal (for example, a ticked item also has a check mark and a strike-through).
  - All motion must have a calm version for "reduce motion".
- **Copy**: keep the text in this spec. It is short, plain English. You can propose better copy, but mark the changes.

## 6. Screens

### 6.1 Name screen (first open)

Shown once, before the tabs, when the device has no name yet. No tab bar.

Elements:
- Title: "What is your name?"
- Helper text: "Your household sees it next to the items that you add and tick off."
- Text field, placeholder "Your name", with focus on open (keyboard is up on the phone).
- Button: "Continue" (filled).
- Error text below the field: "Could not save your name. Try again."

Optional: propose a small welcome element (app mark or illustration) that fits the direction. Keep it minimal.

### 6.2 Shopping (first tab, the most used screen)

Elements, from top to bottom:

1. **Title**: "Shopping list". Show which household is current, if your design makes space for it (for example a small subtitle with the member names). This is new; the app does not show it today.
2. **Liquid sphere**: a round progress indicator, about 160 pt wide today.
   - It fills with liquid as items are ticked off: nearly empty with nothing ticked, full when all items are ticked.
   - In the center, a small pill shows the count, for example "2/5" (or "0/0" for an empty list).
   - The liquid has waves and small rising bubbles. On the phone it tilts and sloshes when the phone moves.
   - When the last item is ticked off, the bubbles rise fast for a moment (a small celebration).
   - With reduce motion on, the liquid is still and the level jumps.
   - Design: the sphere's size and place, its two colors, the count pill, and any frame or shadow around it. Show it at about 0%, 40% and 100% in one direction of your choice (POC: one fill level for each direction is enough).
3. **Add item row**: a text field with placeholder "Add an item" and a button "Add" (filled). Return on the keyboard also adds the item.
4. **List of items**. Each row has:
   - A round checkbox (empty, or filled with the accent color and a check mark).
   - The item name (up to 2 lines).
   - A by-line in secondary text: "Added by Kadi", or for a ticked item "Added by Kadi · Done by Sam".
   - A ticked item has a strike-through name in secondary text color.
   - A tap anywhere on the row ticks or unticks the item.
   - Order: items to get first (newest at the top), then ticked items (newest at the top).
   - Thin separators between rows today. You can propose cards or another style.
5. **Remove an item**:
   - Phone: swipe the row to the left. A red "Remove" button shows. A tap on it removes the item.
   - Web: a "Remove" text button at the right end of each row (danger color). You can propose a quieter version (for example an icon that shows on hover, plus always visible on touch screens).

States:
- **Empty list**: "Nothing on this list yet".
- **Loading the list**: spinner.
- **Loading the household**: spinner in the center of the screen.
- **Server error**: "Could not reach the server." and a "Try again" link.
- **Long list**: the title, sphere and add row scroll away or stay, as you suggest. Today, they stay at the top and only the list scrolls.

Desktop idea: the sphere and the add row in a left column, the list in a right column. This is a suggestion only.

### 6.3 Idea jar (second tab)

Elements:
1. **Title**: "Idea jar".
2. **Three topic buttons**: "Dinner ideas", "Things to do with the kids", "Seasonal home care tips". The selected topic uses a filled style. The others are outlined. You can propose chips, tiles or segmented controls instead.
3. **Idea card**: a rounded card with the idea in large centered text (about 22 pt, semibold today) and a button "Give me another one".

Card states:
- **Idle**: "Pick a topic to get an idea."
- **Loading**: spinner in the card.
- **Ready**: the idea text and "Give me another one".
- **Error**: "Could not get an idea" and a "Try again" button.
- **Rate limited**: "Too many ideas. Try again in 12 seconds." and a "Try again" button.

The name "Idea jar" suggests a jar. You can add a small visual touch (for example an icon or a subtle illustration), but keep it minimal.

### 6.4 Settings (third tab)

Sections, from top to bottom:

1. **Your name**: text field with the current name, button "Save", and a message after a save: "Your name is saved." (or "Could not save your name. Try again.").
2. **Your households**: a grouped list. Each row shows the member names of one household (for example "Kadi, Sam, Alex"). The current household has a "Current" label in the accent color. A tap on another row makes it current. Helper text below: "The Shopping list shows the current household."
3. **Invite code of the current household**:
   - The code in large, spaced characters in a box: "K7QM-4XTR". The user can select and copy it. Propose a "Copy" or "Share" action if it fits.
   - Helper text: "Someone in your household types this code on their phone to share your list."
   - "Members: Kadi, Sam, Alex".
   - "Leave household" (danger text button).
   - "Delete household data" (danger text button).
4. **Join a household**: text field with placeholder "Invite code" (capital letters), button "Join", and a result message:
   - "You joined the household."
   - "No household has this code."
   - "You are already in this household. It is now your current household."
   - "Too many tries. Try again in 5 minutes."
   - "Could not reach the server. Try again."

Confirmation dialogs (design the web version; the phone uses the native alert):
- **Leave**: title "Leave this household?". Message: "The list stays for the other members. You can join again with the invite code." If you are the last member: "You are the last member, so the household and its list are deleted." Buttons: "Cancel" and "Leave" (danger).
- **Delete**: title "Delete household data?". Message: "This deletes the list for everyone in this household. This cannot be undone." Buttons: "Cancel" and "Delete" (danger).

States:
- **Loading**: spinner in the invite code box. The other sections wait.
- **Server error**: "Could not reach the server." in the center.

Grouping: today the settings are plain sections. You can propose a grouped-list style (like iOS Settings) or cards. Keep the danger actions apart from the normal actions.

### 6.5 Launch and app icon (full design only, not the POC)

- Splash screen: today a blue (#208AEF) screen with the Expo logo, which is a placeholder.
- App icon: today the Expo template icon, also a placeholder.
- Propose a simple app mark, a splash and an app icon (iOS light, dark and tinted; Android adaptive and monochrome) for the chosen direction.

## 7. Components to define (full design)

For the chosen direction, define each component with its states (default, pressed or hover, focused, disabled, loading) in light and dark mode:

- Screen title and section header
- Tab bar (phone) and navigation (web: top bar or sidebar)
- Text field (with placeholder, focus, error)
- Button: filled, outlined, text, danger text
- Topic selector (Idea jar)
- Round checkbox
- Shopping row (to get, ticked, swiped with Remove, web with Remove)
- Grouped list row (with "Current" label)
- Card (idea card, invite code box)
- Count pill (on the sphere)
- Liquid sphere colors and frame
- Inline message (success, error, neutral)
- Empty state, loading spinner, error state with "Try again"
- Confirmation dialog (web)

## 8. Current design tokens (for reference only)

You do not need to keep these. They show where the app is today.

| Token | Light | Dark |
| --- | --- | --- |
| text | #000000 | #ffffff |
| background | #ffffff | #000000 |
| backgroundElement (surface) | #F0F0F3 | #212225 |
| backgroundSelected | #E0E1E6 | #2E3135 |
| textSecondary | #60646C | #B0B4BA |
| accent | #208AEF | #3B9EFF |
| onAccent | #ffffff | #ffffff |
| danger | #E5484D | #EC5D5E |
| onDanger | #ffffff | #ffffff |

- Spacing scale: 2, 4, 8, 16, 24, 32, 64.
- Font: the system font (SF Pro on iOS, Roboto on Android, system UI on web).
- Item name 17 pt, by-line 13 pt, idea text 22 pt semibold.
- Corner radius: 16 for grouped lists and the invite code box, 20 for the idea card.

## 9. Out of scope for now

- Features that do not exist yet (for example chores, calendar, bills). Show only how navigation can grow (section 4.3).
- Tablet-specific layouts beyond the breakpoint rules.
- Landscape on the phone.
- Marketing pages.

## 10. Process

1. You deliver the POC: 4 directions, each with a rationale, a token sheet and 5 frames (section 3).
2. The owner reviews and comments. You iterate on 1 or 2 directions.
3. The owner selects a direction.
4. You deliver the full design: all screens and states in section 6, the components in section 7, the desktop and breakpoint layouts, and the tokens in a form that maps to code (one name for each color, with a light and a dark value).
