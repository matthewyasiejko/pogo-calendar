# Requirements

## Functional

### Must (first version / MVP)

- FR-1: The system fetches events and raid bosses from Leek Duck.
- FR-2: Fetched data is normalized into one common format (title, type, start, end, source link).
- FR-3: The user can view a monthly calendar grid for the current and next month. A multi-day event appears on every day it runs, including days in a following month it spills into. Past days stay visible with their events.
- FR-4: The user can filter items by type (events, raid bosses, and other categories Leek Duck provides, such as community days, raid hours, and spotlight hours).
- FR-5: Every item links to its source page.
- FR-6: The user can open a day (zoomed view or sidebar) to see all items on it, each still linking to its source.
- FR-7: Data refreshes automatically once per day, and the user can trigger a manual refresh.

### Should (right after the MVP)

- FR-8: The system pulls from additional sources (such as Pokémon GO news sites) and merges them into one consolidated list. Pokémon GO Hub is the second source.
- FR-9: Duplicate items describing the same event across sources are combined into one entry, keeping links to every source. M7 uses normalized-title equality, overlapping dates, and matching `timeKind`.

- FR-10: Every raid boss, raid rotation, Raid Hour, and Raid Day appears under the Raids filter and under no other filter. A boss in a current rotation is listed once, not as both a boss and a rotation event.
- FR-11: Items are grouped into Events, Community Days, Spotlight Hours, Raids, Max Battles, GO Battle League, Long-running, and Other. Long-running means a non-raid item lasting more than 7 days (168 hours). Raids are never Long-running.
- FR-12: Raids have sub-filters: tier (1-star, 3-star, 5-star, Mega), Normal or Shadow, and kind (bosses and rotations, Raid Hours, Raid Days).
- FR-13: The user can save (favorite) an item, see a marker on saved items, and filter to saved items only. Saved items are stored in the browser, per device.
- FR-14: Items first added to the calendar in the last 3 days are marked as new.
- FR-15: A day's raid bosses are shown as one compact list grouped by Normal or Shadow and by tier, with one link to the Leek Duck raid-boss page at the bottom. Raid Hours and Raid Days stay separate because they have their own times.

### Could

- None identified yet.

## Non-functional

- NFR-1 Performance: The calendar renders in under 2 seconds from stored data. Opening the page never fetches from source sites.
- NFR-2 Freshness: Data is never more than 24 hours old after a normal daily refresh. A manual refresh finishes in under 30 seconds.
- NFR-3 Reliability: If a source fetch fails or its layout changes, the calendar keeps showing the last good data, with a "last updated" time and a visible warning for that source.
- NFR-4 Correctness: All dates and times display in US Eastern time (except local-time events, which show as written), and each event appears on exactly the days it runs.
- NFR-5 Usability: The layout works at phone width (about 375px) and on desktop, in current Safari, Chrome, and Firefox. Tap targets are comfortable on a phone.
- NFR-6 Politeness to sources: At most one automatic fetch per source per day, plus manual refreshes. Responses are cached. Each site's terms and robots rules are checked before its fetcher is built.
- NFR-7 Privacy and security: No accounts, personal data, or secrets in the MVP. The repository is public. Revisit if anything sensitive is ever added.
- NFR-8 Cost: $0 for the local MVP and for hosting (GitHub Pages and GitHub Actions on the free plan).
- NFR-9 Maintainability: Each source has an isolated fetcher and parser that outputs the common format. Parsers are tested against saved sample pages, so a layout change shows up as a failing test.
- NFR-10 Observability: Each refresh records, per source, success or failure and the number of items found, visible in the app or a log file.
- NFR-11 Portability: Starts locally with a single command. The structure doesn't depend on the Mac, so the hosted version stays a small step.

## Assumptions

- Leek Duck publishes enough structured information (dates, types, links) to extract reliably.
- The user is in the Eastern time zone, and Eastern time is acceptable for all displayed times.
- One user, low traffic, no accounts.
- Supported browsers: current Safari, Chrome, and Firefox.

## Open questions

- Which additional sources beyond Leek Duck and Pokémon GO Hub are worth including (for FR-8)?
- Do the sources' terms allow this kind of fetching? (Check per source before building.) Pokémon GO Hub's robots.txt allows normal crawling except `/wp-admin/`; no dedicated terms page was found.
- Will Leek Duck respond to requests from GitHub's servers? (Test at the start of M6.) Confirmed by the hosted M6 probe.
