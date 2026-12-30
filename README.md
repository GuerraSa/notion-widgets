# Notion widgets

Small web pages to embed in Notion. Each one is a single HTML file with no build step and nothing to install.

| File | What it shows |
| --- | --- |
| `date.html` | Today's weekday, day, month and year |
| `pomodoro.html` | A 25-minute timer with Start, Pause and Reset |
| `weather.html` | The current temperature and weather for one place, updated every 30 minutes |

All three have a transparent background and follow the browser's light or dark mode.

## Use one

1. To try a widget, open its file in a browser.
2. To use it in Notion, host the file somewhere with a web address, type `/embed` on a Notion page and paste the address.

There are no settings or keys. To change something, edit the file:

- **Weather place:** the `latitude` and `longitude` in the address in `weather.html`, and the place name in the text below it. The data comes from [Open-Meteo](https://open-meteo.com/).
- **Timer length** — In `pomodoro.html`, change `1500` in `durationMs` to the number of seconds you want. This sets the length for the first session, Reset and Start after "Done!". The `25:00` in the HTML appears only before the script runs.
- **Date language:** `en-US` in `date.html`.

## How this repo works

- `AGENTS.md`: the rules for AI agents working here (`CLAUDE.md` points to it).
- `docs/`: what the project is (`PRODUCT.md`), the plan (`ROADMAP.md`), past choices (`DECISIONS.md`), and where things stand (`chats/NEXT.md`).
- `TODO.md`: small open tasks, most important first.
- `tests/`: runs the widgets with a stand-in page, clock and weather answer.
- `scripts/checks.sh`: runs every check. It needs Node.
