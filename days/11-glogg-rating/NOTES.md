# 11 December: Rate the glögg

**Date:** 11 December 2026

> **Status:** built and tested on 11 December, including a retest of the `aria-label` fix.

## What we built
A five-star rating for a mug of glögg, next to a small decorative mug illustration. Today's practice was **a native radio group styled as stars**, with no JavaScript at all.

- **Group:** a `<fieldset>` with the `<legend>` "How cozy is this glögg?", with "glögg" in `<span lang="sv">`.
- **Stars:** five `<input type="radio">`s sharing one `name`, each wrapped in a `<label>` with a decorative star SVG (`aria-hidden="true"`). Each radio is named "1 star", "2 stars" and so on with `aria-label`.
- **Filling the stars:** CSS `:has()`. A star is filled if its own radio is checked, or if a later star's radio is checked (`.rating__star:has(~ .rating__star .rating__input:checked)`).
- **Mug:** an inline SVG with `aria-hidden="true"`, using the new `--color-mug-*` tokens.

## Without JavaScript
Nothing to do, because the build has no JavaScript.

## Decisions
### Mine
- **Five stars, no "No rating" option.** Radios can't be unchecked, but for a fun rating that's fine.
- **The reaction line is parked** (for example 1 star "Tastes like warm cough syrup"). Announcing it would need JavaScript and a live region, on top of the radio's own announcement.
- **Yes to the mug.**
- **`aria-label` on the radio** instead of visually hidden label text (see below).

### The AI's (I agreed)
- **Native radios instead of a custom `role="radiogroup"`.** Tab, the arrow keys and the announcement ("3 of 5") come for free.
- **A transparent radio covering each star, not `.visually-hidden`.** Our shared `.visually-hidden` has `:not(:focus)` so the skip link can appear, which means a focused radio would have popped into view. The transparent input also means clicks and VoiceOver's focus box land exactly on the star.
- **A focus ring on the label** with `:has(.rating__input:focus-visible)` and a real `outline`, because the input itself is invisible.
- **The state is carried by shape:** filled vs hollow stars, which also works in forced colours.
- **The filled star is saffron-ink in light mode** (5.61:1 on the card). Plain saffron is only 1.61:1 on cream, so it can't show the filled state (1.4.11). Dark mode uses saffron (7.31:1).
- **No hover preview.** Filling stars on hover shows a state that isn't selected, and on touch it sticks. There's only a small wiggle, inside `(hover: hover) and (prefers-reduced-motion: no-preference)`.
- **Targets are 44×44 px.** At 320 px all five stars still fit on one row.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Accessibility | A `<span class="visually-hidden">1 star</span>` inside each label | `aria-label="1 star"` on the radio | Screen readers found the hidden text as a separate stop, so every star was read twice |

## What AI got wrong for accessibility
- **Mistake:** each star's name came from visually hidden text inside the label. The radio was named "1 star", and the same text also sat on the page as `StaticText "1 star"`. VoiceOver (Safari and Chrome) stopped on the text between the stars and read the name again. NVDA in browse mode said "radio button, not checked" and only said "2 stars" on the next Down arrow. The label's `display: grid` and the span's `position: absolute` put the radio and its text on separate "lines" for the screen reader. The span also sat at its static position, so VoiceOver's box straddled two stars.
  - **WCAG:** no failure (the name, role and state were right, 4.1.2), but every star took two stops and sounded like two things.
  - **Fix:** `aria-label` on each radio and the span removed. Each star is one stop, with its name and role together.
  - **Caught by:** me, testing with VoiceOver and NVDA, confirmed in Chrome's accessibility tree.

## What testing showed
- **Shift+Tab into a group with nothing checked:** Chrome lands on the first star (the APG pattern), and Safari on the last (DOM order). Both are allowed. Once a star is checked, both land on it.
- **NVDA's Swedish voice spelled out "g-l-ö-g-g"** instead of saying the word. The markup works, because NVDA switched voices. It doesn't spell out "lussekatter" on the hub door, so it's something about this word in this voice.
- **Forced colours:** filled and hollow stars, the focus ring and the outlined mug all show up.

## Not tested yet
- **The page title** can't contain a `<span lang="sv">`, so "glögg" in the `<title>` is probably read with English pronunciation.

## Test checklist
- [x] **Keyboard:** Tab, Shift+Tab and the arrow keys work, and the focus ring is visible. Shift+Tab lands on a different star in Chrome and Safari (see above).
- [x] **VoiceOver + Safari (Mac):** passed after the `aria-label` fix (retested).
- [x] **NVDA + Chrome (Windows):** passed after the `aria-label` fix (retested).
- [x] **Reduced motion:** no wiggle, and the fill is instant.
- [x] **Zoom:** works at 320 px wide and at 400% zoom with no horizontal scroll.
- [x] **Contrast:** star outline and fill 5.61:1 light, 7.31:1 dark. Text uses existing tokens.
- [x] **Targets:** each star is 44×44 px.
- [x] **Forced colours:** stars, focus ring and mug are visible.
- [x] **Hex audit (Claude runs it):** the grep in `CLAUDE.md` finds nothing in this folder.
- [x] **Page:** `lang="en"`, the title is "11 December: Rate the glögg · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.
