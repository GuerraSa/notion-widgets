# TODO

Small open items: bugs and requests that aren't in a phase of `docs/ROADMAP.md` yet, most important first. `aihub workflow --auto` does the first unchecked one, so each is a task an agent can finish alone: a short line, with where in the code and "Done when:" indented below it. What waits on the owner goes in `docs/chats/NEXT.md` instead.

- [ ] Make the date widget change day at midnight
  Where: date.html:55. `updateDate()` runs once, when the page loads. A Notion page left open overnight keeps showing yesterday. Running the script confirmed it sets no timer.
  Done when: the shown date follows the clock without a reload (for example, checked every minute), and a run with a fake clock that passes midnight shows the new day.

- [ ] Make the Pomodoro timer follow the clock, not the number of ticks
  Where: pomodoro.html:89. Each `setInterval` tick takes one second off, however late it comes. Browsers slow the timers of a hidden tab, so the countdown can finish late. With a fake timer, 10 ticks always take off 10 seconds, whatever time has passed; the slowdown itself was not reproduced in a browser.
  Done when: the time left comes from an end time (`Date.now()`), Pause keeps the time left, and a run with a fake clock where 60 seconds pass between two ticks takes off 60 seconds.

- [ ] Show snow showers as snow in the weather widget
  Where: weather.html:77-82. Codes 85 and 86 (snow showers) match no line, so the widget says "Clear" with a sun. Reproduced by running the script with those codes.
  Done when: 85 and 86 show "Snow", and the other codes show what they did before.

- [ ] Remove the second copy of the script from the Pomodoro page
  Where: pomodoro.html:117-163. The whole script is there again after `</html>`. It stops at once with "Identifier 'timeLeft' has already been declared" (reproduced in Node), so the timer works but the browser console shows an error.
  Done when: the file ends at `</html>`, has one script, and Start, Pause and Reset still work.

- [ ] Let Start begin a new Pomodoro after "Done!"
  Where: pomodoro.html:83-105. At the end `timeLeft` stays 0, so Start only shows "Done!" again a second later; Reset is needed first. Reproduced by running the script.
  Done when: pressing Start after "Done!" counts down from 25:00.
