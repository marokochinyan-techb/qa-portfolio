# tomsak.ca — automated test suite

End-to-end, accessibility and SEO checks for [tomsak.ca](https://www.tomsak.ca),
the trilingual community calendar for Armenian events across Canada.

I help run this site, so I used it as a real system to test rather than a
toy project. Writing the suite turned up two genuine defects, both documented
in [BUGS.md](BUGS.md) and now covered by tests.

This repository also holds [BUGS-barevcentre.md](BUGS-barevcentre.md) — a manual
audit of a second live site on a different platform (Squarespace rather than
Wix), covering all 27 menu pages and all 76 sitemap URLs. Seven defects and one
unconfirmed issue, with a pass list and a note on which of them are worth
automating.

## What is covered

| Spec | Checks |
|---|---|
| `tests/navigation.spec.js` | Every page in the main menu returns 200, renders an `<h1>` and has a sensible `<title>`; province pages reachable |
| `tests/events.spec.js` | The event list renders events; an event can be opened from the list; the homepage surfaces upcoming events |
| `tests/seo-accessibility.spec.js` | Meta descriptions present and substantive; titles unique; one `<h1>` per page; all images have `alt`; `lang` declared; keyboard focus reaches a link |
| `tests/performance.spec.js` | Homepage loads within 10s; no 4xx/5xx requests; no uncaught JavaScript errors |

Tests run against desktop Chrome and mobile Safari (iPhone 13 viewport).

## Running it

```bash
npm install
npx playwright install chromium webkit
npm test            # headless
npm run test:headed # watch it drive the browser
npm run report      # open the HTML report
```

`baseURL` comes from `BASE_URL` if it is set, so the suite can be pointed at a
staging copy without editing the config:

```bash
BASE_URL=https://staging.example.com npm test
```

## Design notes

- **Read-only.** Nothing here submits a form or creates a record. The site is
  live and serves a real community, so the suite never writes to it.
- **Bugs become regression tests.** The `h1` test reproduced BUG-001 and stayed
  red until the defect was fixed (21 December 2026); it now guards against it
  coming back. The `alt` test was first written too strictly (it treated
  `alt=""` as missing) and was corrected when BUG-002 was closed as not a defect.
- **Failures explain themselves.** Assertions carry messages naming the page and
  listing the offending elements, so a failure is actionable without re-running
  locally.
- **Retries on CI only.** Locally a flaky test should be seen, not hidden. On CI
  it retries twice and captures a trace on the first retry.
- **Scheduled runs.** GitHub Actions runs the suite every weekday morning, so a
  page that breaks after a Wix change is caught before visitors hit it.

## What I would add next

- `@axe-core/playwright` for a full WCAG scan rather than the handful of
  accessibility checks here
- Visual regression snapshots on the homepage and event list
- API-level checks against the events feed, so failures separate "data is wrong"
  from "page is broken"
- A `tests/barev-*.spec.js` covering the second site, so the findings in
  `BUGS-barevcentre.md` get the same regression protection as tomsak's
