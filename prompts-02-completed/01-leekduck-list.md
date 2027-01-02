# Milestone 1: Leek Duck to a plain list

## Context

Read AGENTS.md, then docs/architecture.md and the M1 section of docs/milestones.md.
Relevant requirements: FR-1 (fetch from Leek Duck), FR-2 (normalize into one format), FR-5 (items link to source), NFR-6 (be polite to sources), NFR-9 (isolated, tested parsers).
Previous milestone: Walking skeleton, tagged m0-done. It is the backout point for this work.

## Goal

Real upcoming items from Leek Duck appear as a simple dated list on the page, each linking to its Leek Duck page, and the list is also visible on the hosted site.

## Scope

Build:

- First, investigate Leek Duck (the events listing, a few event pages, and the pages that cover raid bosses). Check its robots.txt and terms of use. Find the most reliable way to get the data (page parsing, or any structured data or feed the site itself exposes). Report your findings and proposed approach before writing the parser.
- Save 2 to 3 representative pages in `test/fixtures/`.
- `src/sources/leekduck.ts`: fetch and parse into the common format.
- `src/normalize.ts`: the common item format (`id`, `title`, `type`, `timeKind`, `start`, `end`, `sources`), validation, and detection of `fixed` versus `local` time. Keep only items that overlap the current or next month, using US Eastern for "now".
- `src/refresh.ts` and an `npm run refresh` script that runs the source, writes `data/events.json` and a basic `data/status.json` (last run time, and per source: success or failure, item count, error).
- Politeness: one fetch per page per run, a descriptive User-Agent, a short delay between requests, and a simple local cache so repeated runs do not hit the site again within the same day unless forced.
- A plain list on the page: sorted by start date, showing title, type, dates, and a link to the source page. The page reads `data/events.json`.
- Update the deploy workflow so `data/events.json` and `data/status.json` are copied into the published site.
  Do NOT build yet:
- The month grid, filters, or day panel
- A server, the Refresh button, launchd, or scheduled workflows
- Any second source or merging

## Steps

1. Confirm the working tree is clean and the `m0-done` tag exists. If not, stop and tell me.
2. Do the investigation and report it. Then give a short plan (files, approach) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add parser tests against the saved pages and normalizer tests (including `fixed` and `local` items and the month-range filter).
5. Run the refresh for real once and sanity-check the output.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass. Parser tests pass against the saved pages.
  Manual (for me to do):

1. Run `npm run refresh`, then open `data/events.json`. Expected: real items. Three I spot-check against Leek Duck match on title, dates, and type.
2. Run `npm run dev`. Expected: a dated list, and clicking an item opens the right Leek Duck page.
3. Run `npm test`. Expected: all pass.
   (The hosted-page check happens when we close the milestone, after the push.)

## Done when

- The list shows real data with working source links.
- Tests pass, and the investigation notes and the extraction approach are written down in your hand-back so I can add them to the docs.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
