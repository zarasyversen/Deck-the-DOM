# 7 December: Gingerbread toggletip

**Date:** 7 December 2026

## What we built
A recipe card for Swedish pepparkakor, with a **tooltip** and two **toggletips**, so the two patterns sit side by side. Today's practice was the difference between them, and 1.4.13 Content on Hover or Focus.

- **Tooltip:** the print button is icon-only. Its tooltip "Print recipe" is the button's accessible name, through `aria-labelledby`. It shows on hover and on `:focus-visible`, you can move the pointer onto it, and Esc dismisses it. It never holds interactive content.
- **Toggletips:** the "i" buttons next to "golden syrup" and "Rest the dough" open a bubble styled like an iced gingerbread biscuit. Each is a native `<button popovertarget>` with a `<div popover>` right after it. The Popover API does the opening and closing, Esc, click outside, "one open at a time" and `aria-expanded`, with no JavaScript.
- **JavaScript:** only for the tooltip's Esc dismissal and the print button.
- **Positioning:** CSS anchor positioning, with a fixed width and a clamped position so the bubble stays on screen at 320 px. It flips above the button when there's no room below. Without anchor support, the bubble falls back to the centre of the screen.

**The difference in one sentence:** a tooltip appears on hover or focus, so it only labels or briefly describes its control, and touch users never see it. A toggletip opens on click, so it works on touch and can hold a real explanation.

## Decisions
### Mine
- **The Popover API (option A)** instead of a live region (Heydon Pickering's Inclusive Components version).
- **The bubble text isn't read out automatically, and that's fine.** I tested it: VoiceOver + Safari, VoiceOver + Chrome and NVDA + Chrome all say "expanded" but don't read the bubble. I treat the toggletip as a disclosure, like `<details>` or an accordion, which doesn't read its content either. The "expanded" state is the cue, and VO+Right or Down arrow goes straight into the text, because the bubble comes right after the button in the DOM. A live region could read the text twice, get cut off, or not be announced at all (see day 4).
- **An open bubble stays open when you Tab past it.** It closes on Esc, a click outside, or opening the other one. That's fine for me.
- **The Swedish words are marked with `lang="sv"`** (3.1.2 Language of Parts), on the weekend doors in the hub too.
- **Weekend doors** say "Weekend: …" with something cozy, instead of "Not open yet". `CLAUDE.md` notes that weekends are away from the keyboard.

### The AI's (I agreed)
- **A recipe card as the scene**, so both patterns fit naturally in one small build.
- **The tooltip is the name, not a description.** On an icon-only button, naming the icon is the tooltip's main job, so `aria-labelledby` and not `aria-describedby`.
- **Each "i" button has its own name**, "About golden syrup" and "About resting the dough". Several buttons all called "More info" would be confusing in a list of buttons.
- **The tooltip hides with `visibility: hidden`, not just `opacity: 0`.** An invisible-but-there tooltip would still catch the pointer. A transparent strip (`::before`) bridges the gap between the button and the tooltip, so the pointer can move onto it (1.4.13 Hoverable).
- **Esc only dismisses a tooltip that's showing.** Otherwise an Esc pressed anywhere would quietly block the tooltip until the next hover. It comes back after the pointer leaves or focus moves.
- **A transparent border on the tooltip**, which turns into a real border in forced colours.
- **The icing is an inset dashed `outline`**, so it survives forced colours.
- **A pop-in with `@starting-style`**, only under `prefers-reduced-motion: no-preference`.
- **New tokens** for the gingerbread bubble, the "i" button and the tooltip. In dark mode the gingerbread fill is only 2.54:1 on the page, so the bubble got a saffron edge.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Accessibility | Flagged "the bubble isn't announced" as a risk, with a live region as the fallback | Kept it as a disclosure: "expanded", then arrow down | It's how disclosures work, and reading order and focus return both work |
| Accessibility | Asked whether to mark the Swedish words with `lang="sv"` | Required it | 3.1.2 Language of Parts: these words aren't everyday English |
| Workflow | Suggested a weekend-door line in step 5 of `CLAUDE.md` | A note under "What this is" instead | Weekends aren't a build step |

## What AI got wrong for accessibility
- **Mistake:** the AI suggested Swedish words for the weekend labels (pepparkakor, glögg, lussekatter) on a `lang="en"` page without marking their language, so screen readers read them with English pronunciation. It noticed after editing and only offered the fix.
  - **WCAG:** 3.1.2 Language of Parts
  - **Fix:** `<span lang="sv">` around each word, and on "Pepparkakor" and "ljus sirap" in today's build. VoiceOver and NVDA switch to a Swedish voice for them.
  - **Caught by:** the AI (after the edit). I made it required.
- **Watch out (caught before shipping):** the first toggletip used `position-area: block-end span-inline-end`. At 320 px that only gave the bubble the space between the button and the edge of the screen, and it shrank into a thin column a few words wide. The flip fallbacks never kicked in, because the bubble shrank to fit instead of overflowing.
  - **WCAG:** 1.4.10 Reflow
  - **Fix:** a fixed width, `min(18rem, 100vw - 2rem)`, with the horizontal position clamped to the viewport: `clamp(1rem, anchor(start), 100vw - 1rem - width)`. It flips above the button with `flip-block`.
  - **Caught by:** the AI, with headless Chrome screenshots at 320 px
- **Tip:** a native popover doesn't announce its content when it opens. VoiceOver (Safari and Chrome) and NVDA + Chrome all just say "expanded". That's the same as any disclosure, so it's fine as long as the content comes right after the button in the DOM. Esc from inside the bubble closes it, and focus goes back to the button, which says "collapsed".

## Contrast
| Pair | Light | Dark |
|---|---|---|
| Bubble text on gingerbread | 5.61 | 5.13 |
| Bubble edge on page | 5.13 | 8.86 |
| Bubble edge on card | 5.61 | 7.31 |
| "i" button on card | 5.61 | 7.31 |
| Print button border on card | 6.03 | 6.52 |
| Print button icon on card | 8.39 | 10.75 |
| Tooltip text on tooltip | 8.39 | 13.01 |
| Tooltip on card | 8.39 | 10.75 |

## Test checklist
- [x] **Keyboard:** Tab to the print button shows the tooltip, and Esc hides it. Enter or Space opens and closes each bubble, Esc closes it, and opening one closes the other. Focus is visible in both themes.
- [x] **Mouse:** the tooltip stays when you move onto it, and Esc hides it while hovering. A click outside closes a bubble.
- [x] **VoiceOver + Safari and Chrome (Mac):** the "i" buttons say "collapsed" and "expanded". The bubble isn't read out on opening, but VO+Right goes straight into it. Esc from the text closes it, and focus goes back to the button ("collapsed").
- [x] **NVDA + Chrome (Windows):** the bubble isn't read out on opening, the same as VoiceOver.
- [x] **Swedish voice, NVDA:** "Pepparkakor", "ljus sirap" and the weekend doors are read with a Swedish voice, and the rest in English, whether NVDA's default voice is English or Swedish.
- [x] **Swedish voice, VoiceOver:** tested, with a VoiceOver limitation. My Mac is in Swedish, so the default voice is Swedish. The `lang="sv"` words are read in Swedish, but the page's `lang="en"` loses to VoiceOver's own guessing: short bits like headings and "150 g butter" come out in Swedish. With "Detect languages" off, it ignores `lang` completely. I confirmed it with two small test pages. NVDA gets it right with an English or a Swedish default voice, so the markup is correct.
- [x] **Touch:** a tap shows no tooltip (expected), and the toggletips open on tap and close on a tap outside.
- [x] **Reduced motion:** no pop-in.
- [x] **Zoom:** works at 320 px wide and at 400% zoom, and the bubbles stay on screen.
- [x] **Contrast (Claude):** see the table above.
- [x] **Targets:** the print button is 44×44 px and the "i" buttons are 28×28 px.
- [x] **Forced colours:** in a Windows contrast theme, the tooltip gets a border, the bubble keeps its border and dashed icing line, and the "i" buttons and print button use the theme's button colour.
- [x] **Hex audit (Claude):** clean.
- [x] **Page:** `lang="en"`, the title "7 December: Gingerbread toggletip · Deck the DOM", one `h1` with the date eyebrow above it, and the back link works.

## Screenshots
- [Forced colours, Windows contrast theme](../../screenshots/gingerbread-forced-colors-windows.png)
