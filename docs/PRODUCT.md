# Notion widgets

## What it is

Three small web pages made to be embedded in Notion: today's date (`date.html`), a 25-minute timer (`pomodoro.html`) and the current weather (`weather.html`). Each is one HTML file with its style and script inside, a transparent background, and light and dark colours that follow the browser's setting.

## Who uses it

- The owner, in their own Notion pages.

## In scope

- `date.html`: weekday, day, month and year, in English.
- `pomodoro.html`: a 25-minute countdown with Start, Pause and Reset. It shows "Done!" on the page, with no pop-up.
- `weather.html`: temperature in °C and a one-word description for one fixed place, from Open-Meteo, read again every 30 minutes.

## Out of scope (for now)

Things an agent must not build without asking, even if they seem useful.

- A build step, a framework or shared files between the widgets.
- A server, accounts, keys or saved settings.
- Reading or writing Notion data: the widgets only sit inside a page.
- More widgets.
