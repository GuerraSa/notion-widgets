# Roadmap

Phases in order. Build only what the current phase needs. Tick an item when it's merged, with a sub-bullet saying when and where (pull request, DECISIONS numbers).

## Before the template (done)
- [x] The date widget (2026-02-28), renamed from `index.html` to `date.html` the same day
- [x] The Pomodoro timer; its end alert became a message on the page (2026-02-28)
- [x] The weather widget (2026-02-28)

## Phase 0 — Set up (2026-12-24)
- [x] `scripts/checks.sh` runs the project's checks; `EMPTY_OK=0`
- [x] The `adopt-template` branch merged to `main`
- [x] The ruleset on `main`: pull requests only (`scripts/setup-github.sh`, DECISIONS #2)

**Done when:** `main` has the template files and takes changes only through a pull request.

## Phase 1 — Tests that run the widgets
- [x] A test file that runs each page's script in Node with a stand-in page, clock and weather answer, called from `scripts/checks.sh`
  - 2026-12-29, pull request #3, DECISIONS #13
- [x] Tests for what works today: the date text, the timer's Start, Pause, Reset and end, the weather text for each group of codes, and "Weather unavailable" when the request fails
  - 2026-12-29, pull request #3, DECISIONS #13

**Done when:** `scripts/checks.sh` fails if one of those behaviours is broken on purpose.
