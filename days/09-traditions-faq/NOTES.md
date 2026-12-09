# 9 December: Christmas traditions FAQ

**Date:** 9 December 2026

## What we built
An FAQ accordion that compares Swedish and Dutch Christmas traditions. Each question is a native `<details>` with a `<summary>`, so the browser provides the button role, the expanded/collapsed state and Enter/Space support. There is no ARIA and no JavaScript. Each answer has two cards, "In Sweden" and "In the Netherlands", which sit side by side on wide screens and stack on narrow ones.

## Decisions
### Mine
Choices I made, including picking between options the AI offered.
- The content compares Swedish and Dutch traditions.
- Several questions can be open at once (no `name` attribute), so you can compare two answers, and nothing closes on its own.
- No headings inside `<summary>`: a button's children are presentational, so a heading role there is lost or announced inconsistently.
- No "Open all" button and no open animation.
- A Wikipedia link in each card of the TV question, to check that links inside a closed `<details>` are hidden from everyone without `aria-hidden`.

### The AI's (I agreed)
Choices the AI proposed that I accepted as they were.
- Every Swedish word has `lang="sv"` and every Dutch word has `lang="nl"`, including names like Sinterklaas and Kalle Anka. Proper names are an exception in 3.1.2, but marking them gives a better pronunciation. Foreign terms use `<i>`, the HTML element for a term from another language.
- The default triangle is replaced with a chevron drawn with CSS borders, so it survives forced colours. It rotates with the duration tokens, which are safe here because the turn only runs once.
- The focus ring sits inside the summary (negative `outline-offset`), so it doesn't collide with the item's border.
- Existing tokens only: festive 1 (Sweden) and festive 2 (the Netherlands) for the cards. Chevron (`--color-accent`) on the surface: 5.73 light, 4.97 dark. Card text: 8.86 and 10.11 light, 7.31 and 8.35 dark. Links in the cards use the card's text colour with the underline, because `--color-link` is only 3.57 on the Swedish card and 4.07 on the Dutch one. The focus ring is 3.57 and 4.07 on the cards in light mode and 7.31 in dark.

## What testing showed
- **VoiceOver doesn't say "button" for `<summary>` on a Mac.** Safari says "hopfälld, översikt" (collapsed, summary). Chrome says "grupp" for the `<details>` and "expanderingstriangel" (disclosure triangle) for the summary. The triangle is macOS's role name, not our chevron. Day 3's `<details>`, which keeps the default marker, sounds the same, so our CSS doesn't cause it.
- **NVDA says "button, collapsed/expanded"** in both browse mode and focus mode.
- **NVDA said "Dutch not supported" at first.** That proved it read `lang="nl"`, but no Dutch voice was installed. After adding Nederlands in Windows Settings → Time & language → Speech, the Dutch words switch voice, and so do the Swedish ones.
- **Find in page opens closed questions:** searching for "gourmetten" while everything is closed opens the right question.
- **In forced colours, Chrome gives `<summary>` the link colour:** yellow in emulation and purple in Night sky, for the text, the border and the chevron. Day 3's summary is the same, and buttons stay white, so it's `LinkText`. DevTools' Computed tab only shows the resolved `rgb()`, so you have to compare it with a link to see which system colour it is. We kept it, because it's a guaranteed pair on `Canvas` and signals that the question is interactive.

## Where I corrected the AI
Anything I changed or pushed back on, in any area: accessibility, JS, CSS, design, scope or workflow.
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| CSS, touch | Left Chrome's default tap highlight, and the hover background applied on touch too | `-webkit-tap-highlight-color: transparent` (later moved to `shared/base.css` for every page), and hover only inside `@media (hover: hover)` | Tapping a question gave a harsh flash, and a hover background can stick after a tap |
| CSS, forced colours | Assumed `transparent` would remove the tap highlight everywhere | Left the flash in forced colours on purpose | Forced colours overrides the tap highlight. Removing it would need `forced-color-adjust: none`, and we'd own every colour on the question. The hub doors and day 3 flash too, so it's the browser. |

## What AI got wrong for accessibility
Nothing failed WCAG in testing. The `lang` lesson from day 7 was applied from the start, and native `<details>` handled the role, state and keyboard. The only fix was the tap highlight on touch (see the table above), which wasn't a WCAG failure.

## Test checklist
- [x] **Keyboard:** Tab reaches every question, and Enter and Space open and close it. The focus ring sits inside the question.
- [x] **VoiceOver + Safari and Chrome (Mac):** "översikt" in Safari, and "grupp" plus "expanderingstriangel" in Chrome, with "hopfälld"/"utvidgad" for the state. The same as day 3, so it's how macOS maps `<summary>`.
- [x] **NVDA + Chrome (Windows):** "button, collapsed/expanded" in browse mode and focus mode. Swedish and Dutch words switch voice once a Dutch voice is installed.
- [x] **Find in page:** search finds text in closed questions and opens them.
- [x] **Reduced motion:** the chevron flips instantly.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll. The cards stack.
- [x] **Contrast (Claude calculated):** chevron on the surface 5.73 light, 4.97 dark. Question text 14.23 light, 10.75 dark. Card text 8.86 and 10.11 light, 7.31 and 8.35 dark. The focus ring inside the question is 5.73 light and 7.31 dark.
- [x] **Targets and touch:** the questions are full width and at least 44 px tall (from the CSS). A tap opens them with no flash in normal mode. In forced colours, Chrome's tap highlight still flashes, here and on every other page.
- [x] **Forced colours:** borders, the chevron and the focus ring are visible in Chrome emulation and in Windows Night sky. The questions use `LinkText`.
- [x] **Hex audit (Claude ran it):** the grep in `CLAUDE.md` finds nothing.
- [x] **Page:** `lang="en"`, the title is "9 December: Christmas traditions FAQ · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.
- [x] **Content:** my husband checked the Dutch answers.
