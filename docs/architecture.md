# Architecture

## Approach

A scheduled **data job** fetches and normalizes each source and writes `data/events.json`. A **static calendar page** reads that file and never contacts the sources. Locally, a tiny server serves the page and runs the Refresh button. All code is TypeScript on Node 26 LTS. This meets FR-1..FR-7 and keeps the hosted move small (NFR-1, NFR-6, NFR-8, NFR-11).

## Stack

- Runtime: Node.js 26 LTS, TypeScript (strict)
- Calendar page: Vite + TypeScript, plain CSS grid, no calendar library
- Fetch and parse: Node's built-in `fetch` plus Cheerio; Leek Duck event cards and raid-boss pages are parsed in M1, and Pokémon GO Hub RSS event posts are parsed in M7
- Tests: Vitest, run against saved sample pages in `test/fixtures/`
- Formatting and checks: Prettier, `tsc --noEmit`
- Dates: `@js-temporal/polyfill` for consistent Temporal date/time handling
- Local server: a minimal Node HTTP server (no framework unless needed)
- Local scheduling: macOS launchd, plus refresh-on-startup if data is over 24 hours old
- Hosting: GitHub Pages from a public repo, deployed by GitHub Actions; daily refresh by a scheduled GitHub Actions workflow (M6)

## Components

```mermaid
flowchart LR
  subgraph Job["Data job (TypeScript)"]
    S1["sources/leekduck.ts<br/>fetch + parse"]
    S2["sources/pokemon-go-hub.ts<br/>fetch + parse"]
    N["normalize"]
    M["merge + de-dupe"]
    S1 --> N
    S2 --> N
    N --> M
  end
  M --> E[("data/events.json")]
  Job --> ST[("data/status.json<br/>per-source result + last run")]
  L["launchd daily<br/>+ startup check"] --> Job
  SRV["Local server"] -->|"Refresh button"| Job
  E --> UI["Calendar page<br/>month grid, filters, day panel"]
  ST --> UI
  SRV --> UI
```

- **Source module** (one per source): fetches pages and parses them into the common format. Isolated, so adding or fixing one never touches another (NFR-9).
- **Normalizer:** validates every item against the common format and drops or flags malformed ones.
- **Merger (FR-8/FR-9):** combines items across sources and de-duplicates the same event, keeping every source link. A duplicate is matched only when normalized titles are equal, date ranges overlap, and `timeKind` matches; otherwise items remain separate.
- **Refresh script:** runs sources, writes `events.json` and `status.json`. If a source fails, its previous items are kept and the failure is recorded (NFR-3, NFR-10).
- **Local server:** serves the page and data and exposes a Refresh endpoint (FR-7).
- **Calendar page:** month grid, type filters, source links, and the day panel.
- **Calendar UI:** `web/src/calendar.ts` converts fixed items to US Eastern dates, keeps local items as written, expands items into per-day entries, and limits each cell preview to three items. `web/src/main.ts` renders the fixed six-week CSS-grid month view and opens the selected day's detail from the day control or "+N more"; `web/src/day-detail.ts` renders the responsive panel and source links. `web/src/raids.ts` groups raid-boss entries by Normal/Shadow and tier for the panel and grid summary.
- **M3/M8 filters module:** `web/src/filters.ts` derives FR-11 filter groups from item type and duration, manages enabled groups, and filters items independently of the UI. `web/src/main.ts` derives controls from groups present in the loaded data and reapplies the enabled groups to the whole month grid.

## Data model (normalized item)

- `id`: stable ID (source + source's own identifier or URL)
- `title`, `type` (event, raid boss, raid hour, raid day, community day, spotlight hour, max battle, battle league, go pass, season, research, other)
- `raid` (raid items only, M8): `{ tiers: (1 | 3 | 5 | "mega")[], shadow: boolean, bosses: string[] }`; `tiers` is empty when unknown
- `firstSeen` (M12): when the refresh job first wrote this `id`; absent for items that predate M12
- `timeKind`: `fixed` (a real moment, shown in US Eastern) or `local` (same clock time everywhere, shown as written)
- `start`, `end`: date and time, interpreted per `timeKind`
- `sources`: list of `{ name, url }`, with one entry now and several after merging (FR-5, FR-9)

`status.json`: last run time, and per source: success or failure, item count, last successful refresh time, and error message. A failed source keeps its last successful items and timestamp.

## Key behaviors

- **Source categories (M8):** Leek Duck's `data-event-type` values are hyphenated (`raid-battles`). Unmapped values become `other` and are logged by the refresh.
- **Raid de-duplication (M8):** in `src/merge.ts`, a boss from the raid-boss page is folded into a raid rotation event when the boss name appears in the event title, shadow and Mega status match, and dates overlap. The result keeps the event's id, title, and dates, gains the tier and boss names, and links both pages. Unmatched bosses stay as their own items.
- **Filter groups (M8, M10):** the page derives the filter group from `type` and duration (FR-11), so stored data does not depend on UI grouping. M10 adds tested raid sub-filters for tier, Normal/Shadow, and kind; filtering combines every group, unknown tiers remain visible, and validated choices persist in browser storage.
- **Raid list (M9):** the page builds one compact raid block per day from raid rotation and boss items, grouped by Normal/Shadow and tier, with unknown tiers shown as "Tier not listed". Raid Hours and Raid Days remain separate timed entries. The grid shows one Raids entry with a 5-star/Mega summary. Stored items stay separate, so filtering, saving, and "New" work per entry.
- **Saved items (M11):** `web/src/saved.ts` loads, validates, and persists IDs in `localStorage` with safe fallback for malformed or unavailable storage. The UI adds accessible save/unsave controls to day-panel entries and grouped raid bosses, stars saved grid entries, sorts saved entries first on each day, and provides a "Saved only" view that bypasses the normal and raid sub-filters. Boss-page ids include the start date so a returning boss is not already saved.
- **New items (M12):** the refresh copies `firstSeen` from the previous `events.json` by `id`.

- **Multi-day events:** the page expands each item into every day it covers, including days in the next month (FR-3). Past days stay visible.
- **Range:** the file holds items covering the current and next month.
- **Time handling:** `fixed` events convert to Eastern, `local` events stay as written (NFR-4).
- **Day detail (FR-6):** a desktop sidebar or phone slide-up panel lists every currently filtered item on the selected day with its source links. Escape closes the panel, and busy cells show the first three items plus a "+N more" control.
- **Layout:** responsive from the start, checked at about 375px and on desktop in Safari, Chrome, and Firefox (NFR-5).
- **Failure display:** a per-source warning, result count, and last-updated time appear on the page (NFR-3, NFR-10).
- **Local refresh:** the server refreshes on startup if any source's last success is over 24 hours old. Only the local server exposes the Refresh button; it bypasses the source cache, runs the job, and reloads the calendar data. Startup and launchd runs retain the daily cache behavior. The static hosted page remains read-only until M6.

## Project structure (folders)

```
pogo-calendar/
  AGENTS.md
  src/sources/        one file per source (fetch + parse)
  src/normalize.ts    common format and validation
  src/merge.ts        merge + de-dupe
  src/refresh.ts      runs the job, writes data/
  src/server.ts       local server + Refresh endpoint
  web/                the calendar page (Vite)
  data/               events.json, status.json (committed)
  test/fixtures/      saved sample pages for parser tests
  scripts/            launchd template and helper scripts
  .github/workflows/  deploy (M0) and scheduled refresh (M6)
  docs/               idea, requirements, architecture, decisions, milestones
  prompts/            one prompt per milestone, plus close-milestone
```

## How NFRs are met

- NFR-1: the page reads stored JSON only and never calls sources.
- NFR-2: daily scheduled refresh (launchd locally, GitHub Actions hosted), startup refresh when stale, and a manual refresh.
- NFR-3, NFR-10: per-source results in `status.json`, last good data kept, warning shown on the page.
- NFR-4: Temporal-based conversion, `timeKind` field, tests around month and time-zone edges.
- NFR-5: responsive CSS from M2, checked at about 375px and in three browsers.
- NFR-6: one fetch per source per run, descriptive User-Agent, short delays, terms and robots check before each fetcher.
- NFR-7: static site, no accounts or secrets, public repo.
- NFR-8: GitHub Pages and Actions on the free plan.
- NFR-9: one isolated module per source, parser tests against saved pages.
- NFR-11: one-command local start, no Mac-specific code outside `scripts/`.

## Testing approach

Vitest. Parser tests run against saved pages in `test/fixtures/`. Unit tests cover normalization, day expansion (including month boundaries and both `timeKind` values), and merging. Each milestone also has a short manual check in `docs/milestones.md`.

## Deployment and environments

- **Local:** `npm start` starts the server and page. launchd runs the daily refresh at 6:00 AM and runs it when the agent is loaded; a missed calendar interval runs after the Mac wakes. If any source's last success is over 24 hours old at startup, the server refreshes then. Install with `./scripts/install-launchd.sh`, verify with `launchctl list | grep com.pogo-calendar.refresh`, and remove it with `./scripts/uninstall-launchd.sh`.
- **Hosted:** GitHub Pages from the public repo `pogo-calendar`, deployed by a GitHub Actions workflow on every push to `main`. M0 publishes a hello-world page, every later milestone redeploys it, and `data/events.json` and `data/status.json` are copied into the published site.
- **Hosted refresh (M6):** a scheduled workflow runs the refresh, commits changed data, and explicitly dispatches the deploy workflow. Manual refresh uses the same workflow's "run workflow" trigger on GitHub. Pushes made with the default workflow token do not trigger other workflows, so deployment is dispatched directly. The daily data commit provides repository activity to avoid GitHub's 60-day scheduled-workflow disablement rule.

## Risks and how the plan reduces them

- **Source layout changes:** parsers are tested against saved pages, and the page shows a warning while still displaying the last good data.
- **Blocking or terms of use:** at most one automatic fetch per source per day, caching, and a terms and robots check before each fetcher is built. If a source blocks requests, respect it and report it; do not work around it.
- **Merging mismatches:** keep per-source items intact so a bad merge can be undone, and add the merger only after one source works end to end.
- **Laptop asleep at the scheduled time:** startup refresh covers it.
- **Scheduled workflow stops silently:** the "last updated" time and per-source warning make it visible, and M6 adds a safeguard.
- **Hosted fetch blocked from GitHub's servers:** tested at the start of M6.

## Open questions

- Exactly how to get data from Leek Duck (page parsing versus any structured data the site exposes), settled in M1.
- Which sources to add after the MVP.
