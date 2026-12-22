# Defects found on barevcentre.com

Manual audit, 20 December 2026. Different site, different stack: barevcentre.com
runs on Squarespace, tomsak.ca on Wix.

**Scope of this pass.** Every page reachable from the main menu (27 pages) plus
every URL in `/sitemap.xml` (76 URLs). Each page was fetched and parsed in the
browser, not sampled. Checks run: HTTP status, `<title>` presence and length,
meta description, `<h1>` count, images missing `alt`, `html lang`, internal link
integrity, external link reachability, duplicate URLs.

**Not covered by automated tests.** Unlike the tomsak.ca suite in this
repository, these findings came from a one-off exploratory pass. Regression
coverage would need its own spec file — noted at the end.

**Fix log, 21 December 2026.** BUG-101, BUG-102, BUG-103 and BUG-107 fixed; BUG-106 partly fixed; BUG-104 mitigated; BUG-105 deferred; OPEN-108 closed (link valid). Also tidied: the PROGRAMS menu folder used the placeholder slug `/new-dropdown`; it is now `/programs`, with a 301 from the old URL.

---

## What passed

Worth recording, because a bug list without a pass list is not an audit.

- **No broken internal links.** All 76 sitemap URLs return `200`.
- **`html lang` is set correctly** to `en-CA`.
- **Meta descriptions present** on 20 of 27 main pages, all of substantive
  length (130–188 characters).
- **Homepage title is well-formed** at 53 characters, inside the ~60-character
  limit search engines display.

---

## BUG-101 — Thirteen pages render no `<h1>` at all

| | |
|---|---|
| **Severity** | Medium |
| **Priority** | High |
| **Area** | SEO / accessibility (WCAG 2.1 A, 1.3.1 Info and Relationships) |
| **Environment** | barevcentre.com, Chrome 161, desktop |
| **Status** | Fixed on 21 December 2026 |

**Affected pages**

`/armenian-saturday-school`, `/barev-band`, `/barev-youth`, `/barev-social`,
`/barev-table-tennis`, `/barev-chess`, `/sassoun-junior-dance-ensemble`,
`/barev-ladies-dance`, `/barev-singers`, `/events`, `/about`,
`/contribution-information`, `/donate`

**Steps to reproduce**
1. Open any page above
2. Run `document.querySelectorAll('h1').length` in DevTools

**Expected:** `1`
**Actual:** `0`

**Why it matters**
This is half the site, and it includes the two pages the organisation most needs
found: `/donate` and `/events`. A screen-reader user landing on `/donate` gets no
top-level heading to orient from, and search engines have no heading signal for
what the page is for.

**Suggested fix**
Each of these pages has a visible banner title already. In Squarespace these are
set as paragraph or heading-2 blocks; promote the existing title block on each
page to Heading 1. No copy changes needed.

**Resolution (21 December 2026).** The existing title block on each of the 13 pages was set to Heading 1; no copy changed. Verified live: each page now has exactly one `<h1>`, matching its visible title.

---

## BUG-102 — Homepage headings are duplicated and out of order

| | |
|---|---|
| **Severity** | Low |
| **Priority** | Medium |
| **Area** | SEO / accessibility |
| **Environment** | barevcentre.com/, Chrome 161, desktop |
| **Status** | Fixed on 21 December 2026 |

**Expected:** one `<h1>`
**Actual:** three — "Barev Centre", "Barev Centre", "Who We Are"

The organisation name appears twice as a top-level heading, then a section
heading sits at the same level as the page title.

**Suggested fix**
Keep one "Barev Centre" as `<h1>`; demote the duplicate and "Who We Are" to
`<h2>`.

Related: `/news` renders **14** `<h1>` elements, one per article block. Article
titles in a listing should be `<h2>` or `<h3>`.

**Resolution (21 December 2026).** Homepage: the duplicate "Barev Centre" and "Who We Are" were demoted to `<h2>`; verified one `<h1>`. `/news`: the blog-list template hard-codes `<h1>` for titles, so a page-header script converts them to `<h2>`; verified live with 0 `<h1>` and 14 `<h2>`. Follow-up: the seasonal homepage hero currently carries the `<h1>`; when it is removed after 8 January 2027, the regular hero title must go back to `<h1>`.

---

## BUG-103 — Sponsor logos carry no `alt` text

| | |
|---|---|
| **Severity** | Medium |
| **Priority** | High |
| **Area** | Accessibility (WCAG 2.1 A, 1.1.1) + sponsor value |
| **Environment** | barevcentre.com/sponsors, Chrome 161, desktop |
| **Status** | Fixed on 21 December 2026 (one platform exception) |

**Steps to reproduce**
1. Open https://www.barevcentre.com/sponsors
2. Run `[...document.querySelectorAll('img')].filter(i => !i.getAttribute('alt')).length`

**Expected:** `0`
**Actual:** `20` of 45 images

**Why it matters**
Two reasons, and the second is the one to lead with when raising it.

A screen-reader user cannot tell who sponsors the organisation — the logos are
announced by file name or not at all.

More usefully: a sponsor logo without `alt` text is invisible to search. The
sponsors paid for visibility and are getting a picture with no name attached to
it. Adding the business name as `alt` text is a benefit delivered at no cost,
and it is a concrete thing to tell a sponsor at renewal.

**Suggested fix**
Set `alt` on each logo to the sponsor's business name. Squarespace exposes this
per image in the image block settings.

**Same defect elsewhere:** `/barev-golf` 21 of 45 images, `/news` 17 of 19, and
3 header/footer images on every page.

**Resolution (21 December 2026).** `/sponsors`: 45 of 45 images now have `alt` text (sponsor business names). Header and footer images fixed site-wide. `/barev-golf`: 44 of 45; the remaining image is a section background, which has no alt field in Squarespace. `/news`: 19 of 19; blog-list thumbnails have no alt field in Squarespace 7.1, so short descriptions are set by a page-header script (relies on search engines rendering JavaScript).

---

## BUG-104 — Homepage is served at two URLs

| | |
|---|---|
| **Severity** | Medium |
| **Priority** | Medium |
| **Area** | SEO (duplicate content) |
| **Status** | Mitigated, not fixed (21 December 2026) |

`/` and `/home` return byte-identical pages. Both respond `200`; neither
redirects to the other, and no canonical tag distinguishes them.

**Why it matters**
Search engines treat these as two competing pages and split the ranking signal
between them. It also means any link shared as `/home` builds authority for the
wrong URL.

**Suggested fix**
301-redirect `/home` to `/`, or set a canonical tag on `/home` pointing at `/`.

**Update (21 December 2026).** A `/home -> / 301` URL mapping was added but has no effect: Squarespace applies mappings only when no real page exists, and `home` is the homepage's own slug. A re-check found that `/home` declares `<link rel="canonical" href="https://www.barevcentre.com/">`, so search engines should consolidate the two URLs. A true redirect would mean changing the homepage slug, which is not recommended on the live site.

---

## BUG-105 — Twenty-two event URLs carry duplication suffixes

| | |
|---|---|
| **Severity** | Low |
| **Priority** | Low |
| **Area** | URL hygiene / housekeeping |
| **Status** | Open, deferred (low priority; needs redirects) |

Of 36 event URLs in the sitemap, 22 carry the random suffixes Squarespace appends
when a page is duplicated:

```
/event/barev-golf-tournament-k59fm-kzcf8-yzck3-r58jg
/event/barev-golf-tournament-k59fm-kzcf8-yzck3-g4r3h
/event/barevs-hay-hike-all-ages-e226l-4w3ma
/event/got-a-question--5w76e-th7rc-eab4l
```

One URL is `/event/got-a-question-` — a trailing hyphen with nothing after it.

**Why it matters**
The pages work, so this is cosmetic rather than broken. But these URLs get
pasted into newsletters and social posts, where they look like spam, and they
are impossible to tell apart when picking the right one to link to.

**Suggested fix**
Low priority. When an annual event is duplicated for a new year, rename the slug
to `barev-golf-tournament-2027` before publishing. Retro-fixing old ones needs
redirects, so it is only worth doing for events still being linked to.

---

## BUG-106 — Over-length page titles

| | |
|---|---|
| **Severity** | Low |
| **Priority** | Low |
| **Area** | SEO |
| **Status** | Partly fixed on 21 December 2026 |

Search engines display roughly 60 characters. Over that, the end is cut.

| Page | Title length |
|---|---|
| `/armenian-saturday-school` | 96 |
| `/news/...saturday-school-registration` | 85 |
| `/sassoun-dance-ensemble` | 81 |
| `/news` | 69 |
| `/barev-band` | 66 |

**Resolution (21 December 2026).** SEO titles shortened on four pages (lengths include the " — BAREV CENTRE" suffix): `/armenian-saturday-school` 96 → 50, `/sassoun-dance-ensemble` 81 → 54, `/news` 69 → 46, `/barev-band` 66 → 55. The `/news/...saturday-school-registration` post (85) was out of scope and stays open.

---

## BUG-107 — Seven pages have no meta description

| | |
|---|---|
| **Severity** | Low |
| **Priority** | Medium |
| **Area** | SEO |
| **Status** | Fixed on 21 December 2026 |

`/sassoun-junior-dance-ensemble`, `/barev-ladies-dance`, `/barev-singers`,
`/photo-archive`, and all three `/event/` pages.

Without one, search engines invent a snippet from whatever text they find
first, which for an event page is often a date fragment.

**Resolution (21 December 2026).** Meta descriptions of 146–157 characters added to all seven pages; verified live.

---

## OPEN-108 — Sponsor link appears to be a dead domain *(closed: not a defect)*

| | |
|---|---|
| **Severity** | Medium if confirmed |
| **Priority** | High if confirmed |
| **Area** | Broken outbound link / sponsor relations |
| **Status** | Closed, not a defect (21 December 2026) |

The sponsor link `http://www.ogpl.ca/` failed to resolve from two independent
checks: a browser navigation and a server-side fetch.

**Why this is logged as open rather than confirmed**
The browser error was `ERR_BLOCKED_BY_CLIENT`, which can mean an extension
blocked the request rather than the domain being gone. The server-side fetch
could not read the domain's `robots.txt`, which points to the domain not
resolving — but neither check on its own is conclusive.

**Next step**
Open the link from a clean browser profile. If the domain has lapsed, the
sponsor needs telling before anyone else notices, and the link should come down
in the meantime.

The other 40 external links on the homepage, sponsors, contact, donate, about
and contribution pages were reachable.

**Update (21 December 2026).** DNS for `ogpl.ca` and `www.ogpl.ca` still resolves (216.251.43.12), but the page could not be loaded from the browser or a server-side fetch. A manual check in a normal browser on 21 December 2026 loaded the live site of Orion Group Properties Ltd., the sponsor this logo belongs to. The earlier failures came from the checking tools being blocked, not from the domain. Link is valid; no change made.

---

## If this were to get regression coverage

The tomsak.ca suite in this repository would mostly transfer. `playwright.config.js`
takes `BASE_URL` from the environment, so pointing it at another site is a one-line
change, but the specs hardcode tomsak's menu and province paths, so a Barev run
needs its own `tests/barev-*.spec.js` with this site's 27 paths.

The checks worth automating here, in order: the `h1` count across all pages
(BUG-101 is the kind of thing that comes back every time a page is added), the
`alt` check on `/sponsors`, and the duplicate-homepage check. The URL-hygiene
and title-length findings are better handled by a human at publish time than by
a failing test.
