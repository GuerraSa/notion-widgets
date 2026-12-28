# Decisions

One entry per choice of library, pattern or rule: what, *why*, and the *trade-off*. Newest last. Change a decision with a new entry that says which one it changes; never rewrite an old one.

The first entries come from the project template (`project-template`), with the reasons learned on not-notion. Keep them, or replace one with a new entry saying why.

**#1 — One command runs every check: `scripts/checks.sh`** (2026-12-24)
Lint, typecheck and tests run from one script. You, the `checks` agent, GitHub Actions and GitLab all call it, so a pass in one is a pass in all. A check's result is its exit code, never the end of its output.
*Why:* when CI and local runs used different commands, a check could pass on one and fail on the other, and agents guessed which command to run.
*Trade-off:* a project with unusual checks edits the script's list by hand.

**#2 — `main` takes pull requests only, from everyone** (2026-12-24)
A ruleset on `main`: no deletion, no force push, a pull request required, no bypass list, so the owner's own pushes and any agent's token go through a pull request too (`.github/rulesets/main.json`, applied by `scripts/setup-github.sh`).
*Why:* an agent's token acts as the owner, so only a rule with no bypass stops it from pushing to `main`.
*Trade-off:* even a one-line docs fix needs a pull request.

**#3 — Two reviews: ponytail-review before a pull request, `/code-review high` before merging** (2026-12-24)
`/ponytail:ponytail-review` checks the change is correct and lean before the pull request is opened; `/code-review high <PR>` hunts bugs before it's merged. Every real finding is fixed, and the pull request says what each found.
*Why:* on not-notion each caught bugs the other missed (a fix in one caller with the shared function still broken; a lock read from the wrong object).
*Trade-off:* a few minutes per pull request.

**#4 — At most 5 pull requests open at once** (2026-12-24)
Drafts included, all agents together. At 5, one is finished (merged, or closed with the owner's OK) before another is opened.
*Why:* sessions that end leave drafts open, and nobody remembers what they were for.
*Trade-off:* a task may wait for one in review.

**#5 — Docs-only pushes run no checks** (2026-12-24)
`checks.yml` skips a push that changes only `docs/` or Markdown (README.md excepted). A newer push to a branch cancels its older run.
*Why:* a note changes nothing the checks test, and CI minutes or a single local runner are limited.
*Trade-off:* don't mark the `checks` job as a required status: a docs-only pull request would wait forever for it. Require GitLab's `ready` status instead, which runs on every push (`docs/CI.md`).

**#6 — CI can run on the owner's machine, picked by a repo variable** (2026-12-24)
Jobs run on `${{ vars.RUNNER || 'ubuntu-latest' }}`: with `RUNNER` set, on a self-hosted runner in a WSL distro of its own, cut off from Windows and the other distros, with rootless Docker (`docs/CI.md`, `deploy/ci-runner/`). Without it, on GitHub's machines.
*Why:* GitHub's free minutes ran out within days on not-notion; the local runner costs nothing and keeps results on the pull request.
*Trade-off:* checks run only while the machine is on, one job at a time. Only for a private repo that only the owner and their agents push to: the runner runs whatever the workflow says.

**#7 — Slow checks can run on GitLab** (2026-12-24)
`scripts/slow-checks.sh` (browser tests, say) runs on GitLab's machines through "CI/CD for external repositories" when the GitHub repo variable `SLOW_ON=gitlab` is set; GitHub runs it otherwise. Each GitLab job runs once at a time per branch (`resource_group`).
*Why:* one local runner queued pull requests for hours when slow tests ran there too.
*Trade-off:* two CI files to keep in step, and a copy of the repo on GitLab.

**#8 — Notes for the next session: NEXT, a history file, and a report per chat** (2026-12-24)
`docs/chats/NEXT.md` says where things stand and what's next, in a few lines; what was merged goes in `docs/chats/history.md`, newest first; each chat ends with `docs/chats/YYYY-MM-DD-topic.md`: what was done, how it was checked, what went wrong, what's next.
*Why:* an agent starts each session knowing nothing; these are what it reads first.
*Trade-off:* a few minutes of writing per task.

**#9 — Checks run on the owner's machine or GitLab by default; a local run counts when no CI can start** (2026-12-24)
Changes #6 and #7. A project sets up the runner on the owner's machine (`RUNNER`), GitLab (it runs `scripts/checks.sh` on every push; the GitHub variable `CHECKS_ON=gitlab` skips GitHub's duplicate run), or both; GitHub's machines are the fallback. When no CI can start for a pull request's head commit (GitHub didn't start the job, the runner is offline, GitLab isn't set up or didn't run), `scripts/checks.sh --install` exit 0 on the owner's machine, in a fresh worktree of that commit, counts as its CI result, with `scripts/slow-checks.sh --install` too if the project has one. The pull request says which commit and where it ran.
*Why:* GitHub stopped starting jobs on the owner's account (a failed payment or the spending limit), so pull requests waited on CI that never ran.
GitLab's job has no switch and no list of changed paths: a wrong variable or a missed folder there would leave a push with no checks anywhere and every status green.
*Trade-off:* GitLab also runs the checks on docs-only pushes, and on GitHub's too until `CHECKS_ON` is set; a local run is only as clean as the machine it ran on, and no status shows on the pull request: the pull request's text is the record. A required status in the ruleset still blocks the merge; take it out while no CI can run.

**#10 — One self-contained HTML file per widget** (2026-02-28)
Each widget keeps its HTML, style and script in one file, with no library and no build step.
*Why:* not written down; probably because a Notion embed takes one web address, and one file is the simplest thing to host.
*Trade-off:* the colours and the box style are repeated in all three files; a change to the look is made three times.

**#11 — The Pomodoro ends with a message on the page, not a browser alert** (2026-02-28)
At zero the timer's text becomes "Done!" (a comment in `pomodoro.html` records the change).
*Why:* not written down; probably because an alert interrupts the page, and browsers block alerts from embedded pages.
*Trade-off:* it is easy to miss when the page isn't on screen.

**#12 — Weather from Open-Meteo, straight from the browser** (2026-02-28)
`weather.html` calls Open-Meteo's public address with a place written in the file.
*Why:* not written down; probably because it needs no key, so nothing secret sits in a public page.
*Trade-off:* another place means editing the file, and the widget shows "Weather unavailable" when that service can't be reached.

**#13 — Widget tests use Node's built-in test runner and a small hand-written stand-in page** (2026-12-28)
`tests/widgets.test.js` runs each page's own script with a stand-in page, clock and weather answer; `scripts/checks.sh` calls it. The duplicate Pomodoro script went in the same change, and with it the comment #11 mentions.
*Why:* nothing to install, and the widgets stay single files (#10).
*Trade-off:* the tests don't check the look or real browser behaviour, and the stand-in must grow if a widget uses more of the browser.
