# pogo-calendar

## One-liner

A personal Pokémon GO calendar that pulls events, raid bosses, and similar info from several online sources, merges them into one normalized list, and shows them in a single filterable visual calendar.

## Problem and user

Single user (the owner). Pokémon GO info is spread across one-off event pages, mainly on Leek Duck, and other sources such as Pokémon GO news sites. Finding out what's happening this week means scrolling a site and opening events one by one. There's no at-a-glance view of everything coming up.

## Why now / current alternatives

Today: manually browsing Leek Duck (and possibly other sites) and clicking through each event. Nothing shows events, raid bosses, and other items side by side on a calendar.

## Success looks like

- Open it and see everything coming up this month on one calendar.
- Multi-day events appear on every day they run.
- Filter down to just the item types I care about (for example events or raid bosses).
- Click any item to reach its source page for details.
- Days with many items don't get cramped: I can open a day (zoomed view or a sidebar) to see everything on it, with each item still linking to its source page.
- Data comes from more than one source and is merged into one consolidated list, with duplicates of the same event combined.
- Covers the current and next month, so the view is still useful near month-end.
- Data refreshes automatically once per day, with a manual refresh option, with no other upkeep from me.

## Out of scope (for now)

- Accounts, sharing, or other users
- Notifications and reminders
- Syncing to Google or Apple Calendar
- A native mobile app
- Anything beyond events and raid bosses (Pokédex or catch-rate tools, for example) until the core works

## Constraints

- Personal use only.
- Start by running locally on a Mac to reach an MVP fastest, with a hello-world page published on GitHub Pages from the first milestone. Design so the hosted page that's reachable from a phone is a small step, not a rewrite.
- Refresh data once per day, plus manual refresh on demand. Be polite to sources (cache results, avoid hammering).
- Free hosting only. The repository is public, so no secrets or personal data in it.

## Biggest risks and unknowns

- Source sites change their layout or block scraping, which breaks the data feed.
- Different sources describe the same event differently (duplicates, mismatched names, dates, and times), so merging them cleanly is hard.
- Time zones and local event times (many Pokémon GO events run on local time).
- Source terms of use.
- Which sources are worth including beyond Leek Duck is still undecided.
