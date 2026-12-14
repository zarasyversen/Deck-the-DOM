# 14 December: Christmas menu

**Date:** 14 December 2026

> **Status:** built and tested on 14 December, including a retest of the `[hidden]` and course heading fixes.

## What we built
A Christmas dinner menu with four tabs (Starters, Mains, Desserts and Drinks), mixing Swedish and Dutch dishes. Today's practice was **the APG Tabs pattern with arrow keys**. HTML has no native tabs, so this is the first build where we write ARIA keyboard behaviour ourselves.

- **Tablist:** `<div role="tablist">`, named by the `h1` through `aria-labelledby`.
- **Tabs:** `<button role="tab">` with `aria-selected` and `aria-controls`.
- **Panels:** `<div role="tabpanel">` with `aria-labelledby` pointing to its tab, and `tabindex="0"`. Each panel starts with a visible `h2` naming its course.
- **Keyboard:** Left and Right arrows move between tabs and wrap around. Home and End jump to the first and last tab. Tab moves from the selected tab to its panel.
- **Dish names** have `lang="sv"` or `lang="nl"`.
- **Look:** the tabs are Christmas baubles hanging from a beaded garland, and each course has its own colour: green starters, red mains, gold desserts and plum drinks. The selected bauble is filled, has a little shine, hangs a bit lower and swings once. The panel's edge and dish names take the course colour.

## Without JavaScript
The tablist starts `hidden` in the HTML and all four panels show, one after the other, each with its `h2`. The script shows the tablist and hides the inactive panels. If the script fails, nothing on the menu is lost.

Trade-offs: without JS the panels keep `role="tabpanel"` with no visible tablist, so a screen reader may still say "tab panel". The intro still says "Pick a course", although there's nothing to pick.

## Decisions
### Mine
- **A Swedish and Dutch menu**, following on from day 9.
- **"Not cute enough":** the first version had plain pill tabs. I picked bauble tabs on a garland and a colour for each course.
- **The course heading is always visible**, not only on short screens. A media query would catch 400% zoom and phones in landscape, but not screen magnifiers, which don't change the viewport. Screen readers hear the name twice ("Mains, tab panel", then the heading), but the heading also lets them jump to the content with H.
- **A Wikipedia link in the Starters panel**, to test a focusable element inside a panel. It opens in a new tab, using the day 3 pattern: a new-tab icon (`aria-hidden`) and visually hidden "(opens in a new tab)", so sighted and screen reader users both get a warning.
- **Divs stay divs.** The tablist and panels get their meaning from `role`, which replaces the element's own semantics, so `<section role="tabpanel">` or `<ul role="tablist">` would sound exactly the same. The `.menu` wrapper is only for layout, and a named `<section>` would add a landmark that repeats `main` and the `h1`. The semantics that matter are the tabs, which are real `<button>`s.

### The AI's (I agreed)
- **Automatic activation:** a tab is selected as soon as it gets focus. APG recommends this when panels are already on the page and show up instantly.
- **Roving tabindex:** only the selected tab has `tabindex="0"`, so the whole tablist is one Tab stop.
- **The panel is focusable** (`tabindex="0"`), because it holds only text. Without that, Tab would skip straight past the menu to the back link.
- **Arrow keys with Alt, Ctrl or Cmd are ignored**, so browser shortcuts like Alt+Left (back) still work.
- **Baubles that stand alone instead of tabs joined to the panel.** At 320 px the tabs wrap onto two rows, and a top row can't join the panel.
- **A garland for each row:** the garland is a repeating background on the tablist, one tile per row of baubles. Each bauble has a fixed height, so the rows line up with the tiles. Each bauble's `::before` draws its own string and metal cap.
- **The selected state isn't shown by colour alone:** the bauble is filled instead of hollow, has a shine, and hangs lower. All baubles keep the same font weight, so selecting one doesn't change its width and make the row reflow.
- **Swing only with `prefers-reduced-motion: no-preference`.** It plays once (1 s) when a bauble is selected, rotating from the garland. With reduced motion the bauble just drops, instantly.
- **Course colours are the ink shades in light mode** (5.13 to 6.16 on the page) and pastels in dark mode. Drinks uses dusty rose in dark mode because mauve is only 4.24:1 on the panel.
- **Forced colours:** baubles use `forced-color-adjust: none` and the `Canvas`/`CanvasText` pair. The selected bauble is filled `CanvasText` with `Canvas` text, so the colours stay a guaranteed pair (day 2 lesson), and the fill, shine and drop all survive.
- **Hover is a wavy underline** on unselected tabs, only on `(hover: hover)` devices, so nothing sticks after a tap.
- **`[hidden]` is enforced in `shared/base.css`** with `display: none !important`, except `hidden="until-found"`, so find-in-page keeps working for that variant. That protects every build from the bug below.
- **New tokens:** `--color-tab-bg`, `--color-course-1` to `-4`, `--color-course-text`, `--color-garland`, `--color-bauble-cap` and `--color-bauble-shine`. Each course class (`.course-1` and so on) sets a local `--course` on its tab and panel.

## Where I corrected the AI
| Area | AI did | I changed it to | Why |
|---|---|---|---|
| Design | Plain pill tabs with a small dot | Bauble tabs on a garland, a colour per course | Not cute enough for the calendar |
| Accessibility | Panel heading only without JS | A course heading always visible in the panel | At 400% zoom the selected bauble scrolls out of view |
| Accessibility | `hidden` tablist with `display: flex` | `[hidden]` enforced in `base.css` | The baubles showed without JS and did nothing |

## What AI got wrong for accessibility
- **Mistake:** the tablist had the `hidden` attribute for when JavaScript doesn't run, but the CSS gave `.menu__tabs` `display: flex`. Author CSS beats the browser's built-in `[hidden] { display: none }`, so without JS the baubles showed anyway. They were `role="tab"` buttons that did nothing, with a hover effect, above the stacked panels.
  - **WCAG:** 4.1.2 Name, Role, Value (tabs exposed that don't work), and confusing for everyone.
  - **Fix:** `[hidden]:not([hidden="until-found"]) { display: none !important; }` in `shared/base.css`.
  - **Caught by:** me, testing with JavaScript turned off.

- **Mistake:** the panel only showed its course name without JS. With tabs, the course name was only on the bauble. At 400% zoom the selected bauble scrolls out of view, so you see a list of dishes and the wrong baubles, with no clue which course you're in. The panel's colour edge was the only hint, which is colour alone.
  - **WCAG:** 1.3.1 Info and Relationships, related to 2.4.6 Headings and Labels and 1.4.1 Use of Color.
  - **Fix:** every panel starts with a visible `h2` naming its course, in the course colour.
  - **Caught by:** me, testing at 400% zoom in Chrome on Windows.

(Copy each lesson to `LESSONS.md` too.)

## Test checklist
- [x] **Keyboard:** Tab reaches the selected tab, then the panel. Left and Right wrap around, Home and End work, and focus is visible on tabs and panel.
- [x] **VoiceOver + Safari (Mac):** tablist name, "tab, selected, 1 of 4", and the panel name.
- [x] **NVDA + Chrome (Windows):** the same, and arrows switch tabs in focus mode.
- [x] **Reduced motion:** no swing, and the drop and colour change are instant.
- [x] **Zoom:** 320 px works (two rows of baubles). At 400% you couldn't tell the selected course until the course heading was added (retested).
- [x] **Contrast:** every course colour, as bauble edge, unselected text, selected fill and dish name, is at least 5.13:1 in light mode and 4.64:1 in dark mode. Text on a selected bauble is at least 5.61:1. See the ratios in `tokens.css`.
- [x] **Targets:** each bauble is 56 px tall and at least 96 px wide.
- [x] **Forced colours:** garland, baubles, the selected fill and shine, and focus rings on baubles and panel are visible.
- [x] **Hex audit (Claude runs it):** the grep in `CLAUDE.md` finds nothing in this folder.
- [x] **Page:** `lang="en"`, the title is "14 December: Christmas menu · Deck the DOM", there is one `h1` with the date eyebrow above it, and the back link in the footer works.
- [x] **Without JS:** all four courses with headings and no baubles, after the `[hidden]` fix (retested).
- [x] **Link in a panel:** "Pickled herring" under Sill links to Wikipedia and opens in a new tab. VoiceOver and NVDA read "Pickled herring (opens in a new tab)", with no icon name. Tab order is selected tab → panel → link, and the link can't be reached while Starters is hidden.
