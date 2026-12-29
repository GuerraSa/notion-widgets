# History

What was merged or built, one paragraph each, newest first: pull request, DECISIONS numbers, and how it was checked. `NEXT.md` stays short by moving its finished items here.

**Tests that run the widgets (2026-12-29, #3, DECISIONS #13):** `tests/widgets.test.js` runs each page's own script with a stand-in page, clock and weather answer, and `scripts/checks.sh` calls it. The second copy of the script at the end of `pomodoro.html`, which only caused an error in the browser console, is gone. Done by aihub. Checked by breaking the timer and the weather widget on purpose: a test fails each time.

**The project template added (2026-12-24):** to an existing project, on branch `adopt-template`: AGENTS.md, the agents, the docs, TODO.md, `scripts/checks.sh` and `checks.yml` (DECISIONS #1 to #9). No GitLab or own-runner files. The README was written at the same time.

**Before the template:** all on 2026-02-28. The date widget came first and was renamed from `index.html` to `date.html`. The Pomodoro timer followed, with its end alert changed to a message on the page. The weather widget was last.
