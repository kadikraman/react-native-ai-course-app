# Layout and navigation

Screenshots: `Breakpoints.png`, `Web-tablet-shopping.png`, `Web-phone-shopping.png`, `Nav-phone-5-tabs.png`, `Nav-phone-more.png`, `Nav-web-more.png`.

## Breakpoints

| Width | Name | Layout |
| --- | --- | --- |
| below 768 px | Phone | The phone layout. On web, the tab bar sits at the bottom, as on the phone. |
| 768 to 1199 px | Tablet | The top bar. The columns wrap: the left column goes above the right column when there is no space. |
| 1200 px and more | Desktop | The top bar. Left and right columns side by side. Content max 1240 px, centered. |

The phone apps (iOS and Android) always use the phone layout. Portrait only.

How each screen changes:

| Screen | Phone | Tablet | Desktop |
| --- | --- | --- | --- |
| Shopping | Title, sphere next to the title, add field, item cards. Bottom tab bar. | Top bar. Left column: title, sphere, add field. Right: item cards. The columns stack below about 980 px. | Top bar. Left: title, centered sphere (200), add field. Right: item cards with avatars, in To get and Done groups. |
| Idea jar | Title, chips that wrap, idea card. | Top bar. Topics in one row of chips, idea card at full width. | Top bar. Left: title and topics as a list. Right: large idea card. |
| Settings | One column of cards. Bottom tab bar. | Top bar. One column of cards, max 720, centered. | Top bar. Left: title and section links. Right: cards. |
| Name screen | Full screen above the keyboard. | Centered card, max 480. | Centered card, max 480. |
| Navigation | Tab bar: 3 to 5 tabs, then More. | Top bar: up to 5 features, then More. | Top bar: up to 5 features, then More. Settings is a gear button. |

Use flex wrap, as in the mockups: the left column has `flex: 1 1 320px` with a max width, and the right column has `flex: 999 1 520px` with `min-width: 0`. Content never makes the page scroll sideways.

## Navigation today (4 features)

- Phone: the native bottom tab bar, with Shopping, Idea jar, Decide and Settings. Decide uses the SF Symbol `die.face.5` and the Material Symbol `casino`.
- Web (768 px and more): the top bar, with Shopping, Idea jar, Decide and Settings as text links. This replaces the pill tab bar and the 600 px single column.
- The screenshots made before the Decide feature show 3 tabs. Use 4 tabs on every screen.

## Navigation later (6 to 10 features)

Build the tab list from data (an array of features with an id, label, icon and route), so that this change is small later. Do **not** add the example features now.

- Phone: show at most 5 tabs. With more than 5 features, show the first 4 and a "More" tab (dots icon). The More screen shows the other features and Settings as a 2-column grid of tiles (radius 24, an icon in an `accentTint` square, the label 17 bold).
- Web: show up to 5 features in the top bar, then a "More" menu button. The menu is a `backgroundElement` panel (radius 20) with the menu shadow and 48 px rows. Settings moves to a round gear button next to the household menu.

## Safe areas and the keyboard

- Respect the top and bottom safe areas. The floating tab bar covers the bottom of the scroll content, so add bottom padding of at least the tab bar height plus 16.
- On the Name screen and with the Shopping add field, keep the field and its button above the keyboard.
