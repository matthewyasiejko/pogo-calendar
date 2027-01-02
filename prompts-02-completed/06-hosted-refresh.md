# Milestone 6: Hosted refresh (phone access with no laptop)

## Context

Read AGENTS.md, then docs/architecture.md (especially "Deployment and environments") and the M6 section of docs/milestones.md.
Relevant requirements: FR-7 (daily and manual refresh, hosted), NFR-2 (data at most 24 hours old), NFR-3 (warn when a source fails, keep last good data), NFR-8 ($0), NFR-11 (portability).
Previous milestone: Refresh and reliability (local), tagged m5-done. It is the backout point for this work.

## Goal

The hosted calendar refreshes itself daily on GitHub, I can trigger a refresh by hand from my phone, and it warns me if data goes stale.

## Scope

Build:

- First, a small test: a one-off workflow run that fetches from Leek Duck on GitHub's servers and reports whether it worked. If the site blocks or rejects it, STOP and tell me the options. Do not try to evade a block.
- A scheduled GitHub Actions workflow that runs once a day, runs the refresh, commits `data/` only when something changed, and gets the updated site deployed.
- A manual trigger ("run workflow") on the same workflow, so I can refresh on demand from the GitHub website or app. Write short instructions for me on how to do this from my phone.
- Important detail: pushes made with the default workflow token do not start other workflows. Check GitHub's current documentation and make the refresh workflow deploy itself (or explicitly start the deploy workflow) so the new data actually gets published.
- A safeguard for GitHub's rule that disables scheduled workflows in a public repo after 60 days without repository activity. Check the current documentation, then propose and build the simplest reliable approach (and tell me whether the daily data commits already count as activity, and what you based that on).
- The hosted page shows "last updated" and the per-source warning from `status.json`, the same as local.
- Keep permissions on the workflow as narrow as possible. No secrets should be needed.
  Do NOT build yet:
- A second source or merging
- New visual features
- Any paid service

## Steps

1. Confirm the working tree is clean and the `m5-done` tag exists. If not, stop and tell me.
2. Run the Leek Duck test from GitHub's servers and report the result before building anything else.
3. Give a short plan (workflow files, how deployment gets triggered, the 60-day safeguard) and wait for my OK.
4. Implement the scope in small steps.
5. For this milestone only, you may push workflow changes to `main` as needed to test them, because workflows must exist on the main branch to run. Do NOT create a tag. The tag is made after I approve.

## Verify

Automated:

- `npm test` and `npm run typecheck` pass. The workflow runs successfully when triggered.
  Manual (for me to do):

1. Start the workflow by hand (from my phone if possible). Expected: the run succeeds, a data commit appears if anything changed, and the hosted page updates.
2. Open the hosted page on my phone. Expected: a fresh "last updated" time.
3. The next day, look at the Actions history. Expected: a run happened on its own overnight.
4. Ask the agent to describe what the page shows if a source is blocked. Expected: a visible warning, not silent staleness.

## Done when

- Manual and scheduled runs both work, the hosted page updates, the 60-day safeguard is in place, and tests pass. Step 3 of the manual check may complete the day after, so say clearly which parts are still waiting.

## Hand back

Do not tag and do not start the next milestone. Summarize what changed, how to run it, anything that deviated from the plan, and any open questions. Then wait for me to test.
