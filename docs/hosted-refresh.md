# Hosted refresh

The hosted calendar refreshes automatically once per day and can be refreshed on demand.

## Refresh from a phone

1. Open [Actions](https://github.com/matthewyasiejko/pogo-calendar/actions) in a browser or the GitHub mobile app.
2. Select **Refresh calendar data**.
3. Tap **Run workflow**, keep `main` selected, and tap **Run workflow** again.

The workflow fetches fresh data, commits `data/` when it changes, and starts the Pages deployment. The page shows the refresh time and any source warning.

## 60-day safeguard

The refresh workflow writes a daily data commit, which keeps the public repository active and prevents GitHub from applying its 60-day scheduled-workflow disablement rule. GitHub's documentation says a public repository with no repository activity for 60 days may have scheduled workflows disabled; it does not separately guarantee that a commit made with `GITHUB_TOKEN` counts toward that timer. The workflow's daily commit is the intended safeguard.
