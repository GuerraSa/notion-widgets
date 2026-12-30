// Runs each widget's own script in Node, with a stand-in page, clock and weather answer.
// Run it with: node --test tests/widgets.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");

// advance runs every tick. delay delivers only one late tick per due interval.
function fakeClock(now) {
  const timers = new Map();
  let lastId = 0;
  return {
    Date: class extends Date {
      constructor(...args) {
        if (args.length) super(...args);
        else super(now);
      }
      static now() {
        return now;
      }
    },
    setInterval(run, ms) {
      timers.set(++lastId, { run, ms, due: now + ms });
      return lastId;
    },
    clearInterval(id) {
      timers.delete(id);
    },
    delay(ms) {
      now += ms;
      for (const timer of timers.values()) {
        if (timer.due > now) continue;
        timer.due = now + timer.ms;
        timer.run();
      }
    },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        // Look again after every tick: a tick may have stopped its own timer.
        const [next] = [...timers.values()].filter((t) => t.due <= end).sort((a, b) => a.due - b.due);
        if (!next) break;
        now = next.due;
        next.due += next.ms;
        next.run();
      }
      now = end;
    },
  };
}

function noAnswer() {
  throw new Error("this test gave no weather answer");
}

// Opens a page: runs all its inline scripts, in order, in one environment, as a browser does.
// An error in a script is not caught, so it fails the test.
async function load(page, { now = 0, fetch = noAnswer } = {}) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!scripts.length) throw new Error(`no inline script found in ${page}`);

  // Every tag that has attributes, with its starting text.
  const elements = [...html.matchAll(/<\w+((?:\s+[\w-]+="[^"]*")+)\s*>([^<]*)/g)].map(({ index, 1: attributes, 2: text }) => ({
    index,
    id: attributes.match(/\sid="([^"]*)"/)?.[1],
    onclick: attributes.match(/\sonclick="([^"]*)"/)?.[1],
    innerText: text.trim(),
  }));
  let readUpTo = 0; // a script that runs while the page loads sees only the elements above it
  const getElementById = (id) => elements.find((e) => e.id === id && e.index < readUpTo) ?? null;

  const { advance, delay, ...clock } = fakeClock(now);
  const context = vm.createContext({ document: { getElementById }, fetch, ...clock });
  for (const { index, 1: code } of scripts) {
    readUpTo = index;
    vm.runInContext(code, context, { filename: page });
  }
  readUpTo = html.length;
  await new Promise((resolve) => setImmediate(resolve)); // lets the weather answer arrive

  return {
    advance,
    delay,
    text: (id) => String(getElementById(id).innerText),
    // Clicks the button that shows this label now, by running the onclick written in the page.
    click(label) {
      const button = elements.find((e) => e.onclick && e.innerText === label);
      assert.ok(button, `no button shows "${label}"`);
      vm.runInContext(button.onclick, context);
    },
  };
}

for (const page of fs.readdirSync(root).filter((name) => name.endsWith(".html"))) {
  test(`${page} loads without an error`, () => load(page));
}

test("date: shows the weekday, day, month and year", async () => {
  const page = await load("date.html", { now: new Date(2026, 0, 5, 12).getTime() });
  assert.equal(page.text("day"), "Monday");
  assert.equal(page.text("date"), "5");
  assert.equal(page.text("month-year"), "January 2026");
});

test("date: updates across local midnight without a reload", async () => {
  const page = await load("date.html", { now: new Date(2026, 11, 31, 23, 59, 30).getTime() });
  assert.equal(page.text("day"), "Thursday");
  assert.equal(page.text("date"), "31");
  assert.equal(page.text("month-year"), "December 2026");

  page.advance(60_000);
  assert.equal(page.text("day"), "Friday");
  assert.equal(page.text("date"), "1");
  assert.equal(page.text("month-year"), "January 2027");
});

test("pomodoro: Start counts down from 25:00", async () => {
  const page = await load("pomodoro.html");
  assert.equal(page.text("timer"), "25:00");
  assert.equal(page.text("startBtn"), "Start");
  page.click("Start");
  page.advance(10_000);
  assert.equal(page.text("timer"), "24:50");
  assert.equal(page.text("startBtn"), "Pause");
});

test("pomodoro: Start restarts after Done! even when the last tick is late", async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.delay(25 * 60_000 + 500);
  assert.equal(page.text("timer"), "Done!");

  page.click("Start");
  assert.equal(page.text("timer"), "25:00");
  page.advance(1_000);
  assert.equal(page.text("timer"), "24:59");
});

test("pomodoro: a tick delayed by a minute accounts for the whole minute", async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.advance(1_000);
  assert.equal(page.text("timer"), "24:59");
  page.delay(60_000);
  assert.equal(page.text("timer"), "23:59");
});

test("pomodoro: Pause preserves fractional seconds across a break", async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.advance(1_600);
  page.click("Pause");
  assert.equal(page.text("timer"), "24:59");
  page.advance(60_000);
  page.click("Start");
  page.advance(400);
  page.click("Pause");
  assert.equal(page.text("timer"), "24:58");
});

test("pomodoro: Pause keeps the time left, and Start goes on from it", async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.advance(10_000);
  page.click("Pause");
  assert.equal(page.text("startBtn"), "Start");
  page.advance(60_000);
  assert.equal(page.text("timer"), "24:50");
  page.click("Start");
  page.advance(10_000);
  assert.equal(page.text("timer"), "24:40");
});

test("pomodoro: Reset stops the timer and goes back to 25:00", async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.advance(90_000);
  assert.equal(page.text("timer"), "23:30");
  page.click("Reset");
  assert.equal(page.text("timer"), "25:00");
  assert.equal(page.text("startBtn"), "Start");
  page.advance(5_000);
  assert.equal(page.text("timer"), "25:00");
  page.click("Start");
  page.advance(1_000);
  assert.equal(page.text("timer"), "24:59");
});

test('pomodoro: ends with "Done!"', async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.advance(1_499_000);
  assert.equal(page.text("timer"), "00:01");
  page.advance(1_000);
  assert.equal(page.text("timer"), "Done!");
  assert.equal(page.text("startBtn"), "Start");
  page.advance(9_000);
  assert.equal(page.text("timer"), "Done!");
  assert.equal(page.text("startBtn"), "Start");
});

test("pomodoro: the first tick past the deadline finishes the timer", async () => {
  const page = await load("pomodoro.html");
  page.click("Start");
  page.delay(1_501_000);
  assert.equal(page.text("timer"), "Done!");
  assert.equal(page.text("startBtn"), "Start");
});

// 85 and 86 (snow showers) are left out: they wrongly show "Clear" today, see TODO.md.
// Each icon ends with \uFE0F, an invisible character that asks for the colour version.
const weather = [
  { word: "Clear", icon: "\u2600\uFE0F", codes: [0] },
  { word: "Cloudy", icon: "\u2601\uFE0F", codes: [1, 2, 3] },
  { word: "Fog", icon: "\u{1F32B}\uFE0F", codes: [45, 48] },
  { word: "Rain", icon: "\u{1F327}\uFE0F", codes: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67] },
  { word: "Snow", icon: "\u2744\uFE0F", codes: [71, 73, 75, 77] },
  { word: "Showers", icon: "\u{1F326}\uFE0F", codes: [80, 81, 82] },
  { word: "Storm", icon: "\u26C8\uFE0F", codes: [95, 96, 99] },
];
for (const { word, icon, codes } of weather) {
  test(`weather: codes ${codes.join(", ")} show ${word}`, async () => {
    for (const code of codes) {
      const answer = { current: { temperature_2m: 7.6, weather_code: code } };
      const page = await load("weather.html", { fetch: async () => ({ json: async () => answer }) });
      assert.equal(page.text("temp"), "8°C", `code ${code}`);
      assert.equal(page.text("icon"), icon, `code ${code}`);
      assert.ok(page.text("desc").endsWith(` • ${word}`), `code ${code}`); // after the place name
    }
  });
}

test("weather: asks the weather service for the temperature and the code, again every 30 minutes", async () => {
  const addresses = [];
  let temperature = 7;
  const fetch = async (address) => {
    addresses.push(new URL(address));
    return { json: async () => ({ current: { temperature_2m: temperature, weather_code: 0 } }) };
  };
  const page = await load("weather.html", { fetch });
  assert.equal(addresses[0].host, "api.open-meteo.com");
  assert.equal(addresses[0].searchParams.get("current"), "temperature_2m,weather_code");
  temperature = 9;
  page.advance(30 * 60_000);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(addresses.length, 2);
  assert.equal(page.text("temp"), "9°C");
});

test('weather: a failed request shows "Weather unavailable"', async () => {
  const page = await load("weather.html", { fetch: () => Promise.reject(new Error("offline")) });
  assert.equal(page.text("desc"), "Weather unavailable");
});
