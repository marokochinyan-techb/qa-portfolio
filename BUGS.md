# Defects found on tomsak.ca

Found during a manual exploratory pass on 20 December 2026, then covered by
automated tests so they cannot quietly come back.

---

## BUG-001 — Homepage renders two `<h1>` elements

| | |
|---|---|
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

---

## BUG-002 — Language-switcher flag icons have no `alt` text

| | |
|---|---|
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
