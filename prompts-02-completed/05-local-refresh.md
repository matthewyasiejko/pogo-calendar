# Milestone 5: Refresh and reliability (local), completes the MVP

## Context

Read AGENTS.md, then docs/architecture.md and the M5 section of docs/milestones.md.
Relevant requirements: FR-7 (daily refresh and manual refresh), NFR-2 (data at most 24 hours old, manual refresh under 30 seconds), NFR-3 (keep last good data and warn on failure), NFR-10 (record per-source results), NFR-11 (one-command start).
Previous milestone: Day detail, tagged m4-done. It is the backout point for this work.

## Goal

On my Mac, one command starts everything, the data refreshes itself daily and on demand, and any failure is visible without losing data.

## Scope

Build:

- `src/server.ts` and `npm start`: builds or serves the page and the data on localhost, with a Refresh endpoint that runs the refresh job.
- A Refresh button on the page that calls it, shows progress, and updates the page when it finishes.
- On startup, refresh automatically if `status.json` says the last successful run is over 24 hours old.
- "Last updated" shown on the page.
- Failure handling: if a source fails, keep its previous items, record the error in `status.json`, and show a clear per-source warning on the page.
- `status.json` records per source: success or failure, item count, last success time, and error message.
- A macOS launchd job for the daily refresh: a template and an install/uninstall script in `scripts/`, with the exact steps for me to run. It should run once a day and run on wake if the Mac was asleep. Keep Mac-specific code inside `scripts/`.
  Do NOT build yet:
- Any GitHub Actions schedule or hosted refresh
- A second source or merging
- New visual features

## Steps

1. Confirm the working tree is clean and the `m4-done` tag exists. If not, stop and tell me.
2. Give a short plan (files, approach, how launchd will be installed and removed) and wait for my OK.
3. Implement the scope in small steps, running the tests as you go.
4. Add tests for the staleness check and for the "keep last good data on failure" behavior.
5. If the launchd step makes the session too long, finish everything else first and tell me. It can become a short follow-up.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass, including the staleness and failure-handling tests.
  Manual (for me to do):

1. Run `npm start` and open the address it prints. Expected: the calendar, and Refresh updates the "last updated" time within 30 seconds.
2. Turn off Wi-Fi and press Refresh. Expected: old data stays, and a clear warning appears for the failed source.
3. Edit `data/status.json` so the last success is over 24 hours old, then restart. Expected: it refreshes by itself.
4. Install the launchd job using your steps, then run `launchctl list`. Expected: the job is listed. Uninstalling removes it.
   (The hosted-page check happens when we close the milestone, after the push. The hosted page should be unaffected.)

## Done when

- One command runs the app, refresh works manually, at startup, and on a schedule, failures are visible, and tests pass.

## Hand back

Do not commit yet and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
