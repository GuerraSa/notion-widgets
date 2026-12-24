# Start here

Last updated: 2026-12-24. **Where we are:** the three widgets are built and have not changed since 2026-02-28. The project template was added on branch `adopt-template`; it is not merged yet.

**Next:**

1. Review and merge the `adopt-template` branch.
2. The first item in `TODO.md`: the date widget keeps yesterday's date in a page left open.
3. Phase 1 in `docs/ROADMAP.md`: tests that run the widgets.

How we got here, newest first: `docs/chats/history.md`, and each chat's report in `docs/chats/`.

## Waiting on the owner

- After the merge, run `scripts/setup-github.sh` once, so `main` takes pull requests only.
- Say where the widgets are hosted: the repo doesn't record it, and an agent can't tell whether a merge updates the live pages.

## Due

Nothing.

## Known problems

- `scripts/checks.sh` only proves that each page's script parses. It doesn't run the widgets (Phase 1).
- The open bugs are in `TODO.md`.
