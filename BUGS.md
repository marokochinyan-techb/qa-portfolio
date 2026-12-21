# Defects found on tomsak.ca

Found during a manual exploratory pass on 20 December 2026, then covered by
automated tests so they cannot quietly come back.

---

## BUG-001 — Homepage renders two `<h1>` elements

| | |
|---|---|
| **Status** | Fixed on 21 December 2026 |
| **Severity** | Low |
| **Priority** | Medium |
| **Area** | SEO / accessibility |
| **Environment** | https://www.tomsak.ca/ , Chrome 161, desktop |
| **Covered by** | `tests/seo-accessibility.spec.js` → "homepage has exactly one h1" |

**Steps to reproduce**
1. Open https://www.tomsak.ca/
2. Open DevTools and run `document.querySelectorAll('h1').length`

**Expected:** `1`
**Actual:** `2`

**Note**
The second `<h1>` ("Upcoming Events", the events widget's built-in title) is
hidden with CSS on desktop and visible on mobile. It is still in the markup on
both, so search engines and screen readers on mobile see two.

**Why it matters**
A page should have one top-level heading. Search engines use it to decide
what the page is about, and screen-reader users navigate by heading level.
Two `<h1>` elements split that signal.

**Suggested fix**
Keep "Welcome to Tomsak!" as the `<h1>` and demote the second to `<h2>`.

**Resolution (21 December 2026)**
Wix does not offer a heading-level setting for the events widget title, so the
widget's built-in "Upcoming Events" title was turned off (Display elements →
Area → Title) on both the desktop and mobile layouts. The existing section
heading "This Month's Highlights" (`<h2>`) still introduces the events on both.
The widget was moved down 20 px on desktop and 40 px on mobile so the event
cards do not overlap that heading.
Verified on the live site: one `<h1>` on desktop and at a 390 px viewport, and
"homepage has exactly one h1" passes in Chromium and mobile Safari.

---

## BUG-002 — Language-switcher flag icons have no `alt` text

| | |
|---|---|
| **Status** | Closed on 21 December 2026: not a site defect, test corrected |
| **Severity** | Medium |
| **Priority** | High |
| **Area** | Accessibility (WCAG 2.1 A, 1.1.1 Non-text Content) |
| **Environment** | https://www.tomsak.ca/ , Chrome 161, desktop |
| **Covered by** | `tests/seo-accessibility.spec.js` → "every homepage image has an alt attribute" |

**Steps to reproduce**
1. Open https://www.tomsak.ca/
2. Run in DevTools:
   `[...document.querySelectorAll('img')].filter(i => !i.getAttribute('alt'))`

**Expected:** `[]`
**Actual:** 4 images out of 44, including `CAN.svg` (twice) and `ARM.svg`

**Why it matters**
These are the flag icons in the language and region switcher. Tomsak is a
trilingual site, so the switcher is one of its most important controls, and it
is the one element that a screen-reader user cannot identify at all. The flags
are announced as "image" or by file name, so there is no way to tell that they
change the language.

This is the highest-impact of the two defects: the first costs some SEO signal,
this one blocks a core control for part of the audience.

**Suggested fix**
Give each flag meaningful alt text describing the action rather than the image,
for example `alt="View site in Armenian"` and `alt="View site in English"`.
If the switcher already has a visible text label beside it, set `alt=""` on the
flags instead so screen readers do not announce the same thing twice.

**Resolution (21 December 2026)**
On re-checking the live page, none of the 4 images lacks the `alt` attribute;
all 4 have `alt=""`. The original check (`!i.getAttribute('alt')`) treated an
empty `alt` as missing. An empty `alt` is the correct markup for decorative
images under WCAG 1.1.1.

- The three flags sit beside visible text labels (EN, FR, HY), and each switcher
  button already has an accessible name ("English", "Français", "Հայերեն"). This
  matches the second option in the suggested fix above, so screen readers do
  not announce each language twice.
- The 4th image (no `src`) is Wix's empty background-image layer for the Donate
  section: 0 x 0 px, `alt=""`, not editable in Wix.
- No setting for flag alt text was found in the Wix Multilingual language menu.

The test was corrected to check that the attribute exists
(`!img.hasAttribute('alt')`), which is what its name describes.
