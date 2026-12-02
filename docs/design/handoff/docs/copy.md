# Copy

All text in the app. **PROPOSED** marks new text from the designer. Use it, but list it for the owner to approve. The other text is from the original spec.

## Name screen

| Element | Text |
| --- | --- |
| Title | What is your name? |
| Helper | Your household sees it next to the items that you add and tick off. |
| Placeholder | Your name |
| Button | Continue |
| Error | Could not save your name. Try again. |

## Shopping

| Element | Text |
| --- | --- |
| Title | Shopping list |
| Subtitle | Member names, for example: Kadi, Sam, Alex (new element) |
| Placeholder | Add an item |
| Button | Add |
| By-line | Added by {name} / Added by {name} · Done by {name} |
| Swipe action, web button label | Remove / Remove {item} |
| Empty | Nothing on this list yet |
| Server error | Could not reach the server. |
| Retry | Try again |
| Sphere label (screen reader) | {done} of {total} items done (**PROPOSED**) |
| Web group labels | To get / Done (**PROPOSED**) |
| Avatar tooltips (web) | Added by {name} / Done by {name} (**PROPOSED**) |

## Idea jar

| Element | Text |
| --- | --- |
| Title | Idea jar |
| Topics | Dinner ideas / Things to do with the kids / Seasonal home care tips |
| Card label above the idea | Dinner idea / Idea for the kids / Home care tip (**PROPOSED**) |
| Idle | Pick a topic to get an idea. |
| Button | Give me another one |
| Error | Could not get an idea |
| Rate limited | Too many ideas. Try again in {n} seconds. |
| Retry | Try again |

## Settings

| Element | Text |
| --- | --- |
| Title | Settings |
| Section | Your name |
| Button | Save |
| Messages | Your name is saved. / Could not save your name. Try again. |
| Section | Your households |
| Label | Current |
| Helper | The Shopping list shows the current household. |
| Section | Join a household |
| Helper | Type the invite code from another household to share its list. (**PROPOSED**) |
| Placeholder | Invite code |
| Button | Join |
| Messages | You joined the household. / No household has this code. / You are already in this household. It is now your current household. / Too many tries. Try again in 5 minutes. / Could not reach the server. Try again. |
| Section | Invite code |
| Buttons | Copy / Share (**PROPOSED**) |
| Copy confirmation | Copied (**PROPOSED**) |
| Helper | Someone in your household types this code on their phone to share your list. |
| Members | Members: Kadi, Sam, Alex |
| Danger buttons | Leave household / Delete household data |
| Section | Appearance (**PROPOSED**) |
| Sub-label | Mode (**PROPOSED**) |
| Mode options | Automatic / Light / Dark (**PROPOSED**) |
| Mode helper | Automatic follows the light or dark setting of your device. (**PROPOSED**) |
| Sub-label | Theme (**PROPOSED**) |
| Theme names | Denim / Terracotta / Plum (**PROPOSED**), with the font name below each one |
| Tag | Default (**PROPOSED**, desktop only) |
| Theme helper | The theme changes the accent color and the font. Mode and theme apply only on this device. (**PROPOSED**) |
| Web section links | Your name / Your households / Join a household / Invite code / Appearance |

## Confirmation dialogs

| Dialog | Title | Message | Buttons |
| --- | --- | --- | --- |
| Leave | Leave this household? | The list stays for the other members. You can join again with the invite code. | Cancel / Leave |
| Leave, last member | Leave this household? | You are the last member, so the household and its list are deleted. | Cancel / Leave |
| Delete | Delete household data? | This deletes the list for everyone in this household. This cannot be undone. | Cancel / Delete |

## Web top bar

| Element | Text |
| --- | --- |
| Product name | My Home |
| Links | Shopping / Idea jar / Settings |
| Household menu | Member names of the current household |

## Decide (decider wheel)

| Element | Text |
| --- | --- |
| Tab and title | Decide |
| Tab icon | SF Symbol `die.face.5`, Material Symbol `casino` (**PROPOSED**) |
| New wheel action | New wheel |
| Empty state | No wheels yet |
| Empty helper | Make a wheel for the things your household cannot decide. (**PROPOSED**) |
| Wheel card | {n} options / Last: {option} / Not spun yet (**PROPOSED**) |
| New wheel sheet title | New wheel |
| Name placeholder | Wheel name |
| Chips label | Ideas (**PROPOSED**) |
| Starter chips | Dinner / Movie night / Who does the dishes (**PROPOSED**) |
| Buttons | Create / Cancel (**PROPOSED** "Cancel") |
| Back link (web) | Decide |
| Menu | Rename / Delete wheel |
| Spin button | Spin |
| Too few options | Add at least 2 options to spin. |
| Options header | Options / {n} of 12 (**PROPOSED**) |
| Option placeholder | Add an option |
| Option by-line | Added by {name} |
| Full wheel | A wheel holds up to 12 options. |
| Result line | Spun by {name} · {time} |
| Time, first minute | Just now (**PROPOSED**) |
| Last result row | Last result: {option} · Spun by {name} · {time} (**PROPOSED**) |
| Wheel label (screen reader) | {wheel name} wheel, {n} options |
| Screen reader result (I spun) | The wheel chose {option}. |
| Screen reader result (someone else spun) | {name} spun the wheel. The wheel chose {option}. (**PROPOSED**) |
| Delete dialog | Delete this wheel? / This deletes the wheel and its options for everyone in this household. / Cancel / Delete |
