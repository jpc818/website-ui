import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import {
  DAWN_MINUTES,
  DUSK_MINUTES,
  THEMES,
  THEME_CHROME,
  THEME_CONFIG,
  THEME_GLOBAL,
  THEME_PREVIEW_KEY,
  createThemeEngine,
  themeBootstrap,
} from "./theme.ts";
import { TIMEZONE_POINTS } from "./timezones.ts";

// The fixed-hours fallback reads the local clock, so pin it.
process.env.TZ = "UTC";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const engine = createThemeEngine({ ...THEME_CONFIG, zones: TIMEZONE_POINTS });
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Every change of theme from `iso` on, for `hours` hours: [{ theme, at }] where `at` is when it began.
function walk(subject, iso, timeZone, hours) {
  const changes = [];
  let time = Date.parse(iso);
  const end = time + hours * HOUR;
  let last = null;
  while (time < end) {
    const moment = subject.at(new Date(time), timeZone);
    assert.ok(moment.next >= 1, `next is ${moment.next} at ${new Date(time).toISOString()}`);
    if (moment.theme !== last) changes.push({ theme: moment.theme, at: time });
    last = moment.theme;
    time += moment.next;
  }
  return changes;
}

test("sunrise and sunset match published times to within two minutes", () => {
  // Reference times from a public almanac, for each city's own coordinates.
  const cases = [
    ["Denver, June", 39.7392, -104.9903, "2026-06-21T05:32:11-06:00", "2026-06-21T20:31:30-06:00"],
    ["Denver, December", 39.7392, -104.9903, "2026-12-21T07:17:26-07:00", "2026-12-21T16:38:47-07:00"],
    ["New York, June", 40.7128, -74.006, "2026-06-21T05:25:00-04:00", "2026-06-21T20:31:00-04:00"],
    ["London, December", 51.5074, -0.1278, "2026-12-21T08:03:37Z", "2026-12-21T15:53:31Z"],
    ["Sydney, December", -33.8688, 151.2093, "2026-12-21T05:40:40+11:00", "2026-12-21T20:05:22+11:00"],
    ["Reykjavik, December", 64.1466, -21.9426, "2026-12-21T11:21:55Z", "2026-12-21T15:29:48Z"],
  ];
  for (const [name, latitude, longitude, rise, set] of cases) {
    const day = Math.round((Date.parse(rise) + Date.parse(set)) / 2 / DAY + 2440587.5 - 2451545 + longitude / 360);
    const sun = engine.sun(day, latitude, longitude);
    assert.ok(Math.abs(sun.rise - Date.parse(rise)) < 2 * MINUTE, `${name} sunrise ${new Date(sun.rise).toISOString()}`);
    assert.ok(Math.abs(sun.set - Date.parse(set)) < 2 * MINUTE, `${name} sunset ${new Date(sun.set).toISOString()}`);
  }
});

test("the sun does not rise or set on polar days", () => {
  const june = Math.round(Date.parse("2026-06-21T12:00:00Z") / DAY + 2440587.5 - 2451545);
  assert.equal(engine.sun(june, 78, 16), null);
  assert.equal(engine.sun(june + 183, 78, 16), null);
  assert.notEqual(engine.sun(june, 64, -22), null);
});

test("timezone names map to a point, and unknown ones don't", () => {
  assert.deepEqual(engine.point("America/Denver"), { latitude: 40, longitude: -105 });
  assert.deepEqual(engine.point("Australia/Sydney"), { latitude: -34, longitude: 151 });
  assert.deepEqual(engine.point("Asia/Calcutta"), engine.point("Asia/Kolkata"));
  assert.deepEqual(engine.point("US/Mountain"), engine.point("America/Denver"));
  assert.deepEqual(engine.point("America/Argentina/Buenos_Aires"), { latitude: -35, longitude: -58 });
  for (const unknown of ["UTC", "Etc/GMT+7", "America/Den", "Denver", "Mars/Olympus_Mons", "", null, undefined]) {
    assert.equal(engine.point(unknown), null, String(unknown));
  }
  const missing = Intl.supportedValuesOf("timeZone").filter((name) => !engine.point(name));
  assert.deepEqual(missing, [], "run `node scripts/build-timezones.mjs` to pick up new timezone names");
});

test("the theme follows the local sun in each city", () => {
  const cases = [
    // Denver: sunrise 07:19, sunset 16:39 in December; 05:32 and 20:33 in June.
    ["America/Denver", "2026-12-21T06:30:00-07:00", "night"],
    ["America/Denver", "2026-12-21T07:00:00-07:00", "dawn"],
    ["America/Denver", "2026-12-21T08:10:00-07:00", "dawn"],
    ["America/Denver", "2026-12-21T08:30:00-07:00", "day"],
    ["America/Denver", "2026-12-21T15:30:00-07:00", "day"],
    ["America/Denver", "2026-12-21T15:50:00-07:00", "dusk"],
    ["America/Denver", "2026-12-21T17:00:00-07:00", "dusk"],
    ["America/Denver", "2026-12-21T17:20:00-07:00", "night"],
    ["America/Denver", "2026-06-21T04:50:00-06:00", "night"],
    ["America/Denver", "2026-06-21T05:15:00-06:00", "dawn"],
    ["America/Denver", "2026-06-21T07:00:00-06:00", "day"],
    ["America/Denver", "2026-06-21T19:00:00-06:00", "day"],
    ["America/Denver", "2026-06-21T20:00:00-06:00", "dusk"],
    ["America/Denver", "2026-06-21T21:15:00-06:00", "night"],
    // New York: 07:18 and 16:31 in December.
    ["America/New_York", "2026-12-21T07:00:00-05:00", "dawn"],
    ["America/New_York", "2026-12-21T16:00:00-05:00", "dusk"],
    ["America/New_York", "2026-06-21T20:00:00-04:00", "dusk"],
    // London: 08:07 and 15:51 in December; 04:41 and 21:24 in June.
    ["Europe/London", "2026-12-21T07:00:00Z", "night"],
    ["Europe/London", "2026-12-21T08:00:00Z", "dawn"],
    ["Europe/London", "2026-12-21T12:00:00Z", "day"],
    ["Europe/London", "2026-12-21T15:00:00Z", "dusk"],
    ["Europe/London", "2026-12-21T17:00:00Z", "night"],
    ["Europe/London", "2026-06-21T04:30:00+01:00", "dawn"],
    ["Europe/London", "2026-06-21T20:00:00+01:00", "day"],
    ["Europe/London", "2026-06-21T21:00:00+01:00", "dusk"],
    ["Europe/London", "2026-06-21T22:30:00+01:00", "night"],
    // Sydney: the seasons are the other way round. 05:42 and 20:07 in December; 07:02 and 16:55 in June.
    ["Australia/Sydney", "2026-12-21T05:30:00+11:00", "dawn"],
    ["Australia/Sydney", "2026-12-21T19:00:00+11:00", "day"],
    ["Australia/Sydney", "2026-12-21T20:00:00+11:00", "dusk"],
    ["Australia/Sydney", "2026-06-21T06:00:00+10:00", "night"],
    ["Australia/Sydney", "2026-06-21T07:30:00+10:00", "dawn"],
    ["Australia/Sydney", "2026-06-21T16:30:00+10:00", "dusk"],
    ["Australia/Sydney", "2026-06-21T18:00:00+10:00", "night"],
    // Reykjavik: 11:21 and 15:33 in December; in June the sun sets just after midnight and is back by 03:00.
    ["Atlantic/Reykjavik", "2026-12-21T10:00:00Z", "night"],
    ["Atlantic/Reykjavik", "2026-12-21T11:30:00Z", "dawn"],
    ["Atlantic/Reykjavik", "2026-12-21T13:00:00Z", "day"],
    ["Atlantic/Reykjavik", "2026-12-21T15:00:00Z", "dusk"],
    ["Atlantic/Reykjavik", "2026-12-21T16:30:00Z", "night"],
    ["Atlantic/Reykjavik", "2026-06-21T12:00:00Z", "day"],
    ["Atlantic/Reykjavik", "2026-06-21T22:00:00Z", "day"],
    ["Atlantic/Reykjavik", "2026-06-21T23:30:00Z", "dusk"],
    ["Atlantic/Reykjavik", "2026-06-22T01:30:00Z", "night"],
    ["Atlantic/Reykjavik", "2026-06-22T03:00:00Z", "dawn"],
  ];
  for (const [timeZone, iso, expected] of cases) {
    const moment = engine.at(new Date(iso), timeZone);
    assert.equal(moment.theme, expected, `${timeZone} at ${iso}`);
    assert.equal(moment.basis, "sun", `${timeZone} at ${iso}`);
  }
});

test("dawn and dusk are the chosen lengths around sunrise and sunset", () => {
  const changes = walk(engine, "2026-12-21T00:00:00-07:00", "America/Denver", 24);
  assert.deepEqual(changes.map((change) => change.theme), ["night", "dawn", "day", "dusk", "night"]);
  const [, dawn, day, dusk, night] = changes.map((change) => change.at);
  const place = engine.point("America/Denver");
  const sun = engine.sun(Math.round(dawn / DAY + 2440587.5 - 2451545 + place.longitude / 360), place.latitude, place.longitude);
  assert.equal(sun.rise - dawn, DAWN_MINUTES.beforeSunrise * MINUTE);
  assert.equal(day - sun.rise, DAWN_MINUTES.afterSunrise * MINUTE);
  assert.equal(sun.set - dusk, DUSK_MINUTES.beforeSunset * MINUTE);
  assert.equal(night - sun.set, DUSK_MINUTES.afterSunset * MINUTE);
});

test("the four themes come round in order, all year, in every timezone with a sunrise", () => {
  for (const timeZone of ["America/Denver", "America/New_York", "Europe/London", "Australia/Sydney", "Atlantic/Reykjavik", "Asia/Kolkata", "Pacific/Kiritimati", "America/Anchorage"]) {
    const changes = walk(engine, "2026-01-01T00:00:00Z", timeZone, 366 * 24);
    assert.ok(changes.length > 4 * 360, `${timeZone}: ${changes.length} changes`);
    for (let i = 1; i < changes.length; i++) {
      const expected = THEMES[(THEMES.indexOf(changes[i - 1].theme) + 1) % THEMES.length];
      assert.equal(changes[i].theme, expected, `${timeZone} at ${new Date(changes[i].at).toISOString()}`);
    }
  }
});

test("a night or a day too short for its twilight is split in the middle, never out of order", () => {
  // 65.7 degrees north at midsummer: the sun is down for 24 minutes, so dusk runs straight into dawn.
  const summer = createThemeEngine({ ...THEME_CONFIG, zones: "Test/Edge,65.7,0" });
  const nights = walk(summer, "2026-06-20T12:00:00Z", "Test/Edge", 48);
  assert.deepEqual(nights.map((change) => change.theme), ["day", "dusk", "dawn", "day", "dusk", "dawn", "day"]);
  const sunset = summer.sun(Math.round(nights[1].at / DAY + 2440587.5 - 2451545), 65.7, 0).set;
  assert.ok(nights[2].at > sunset && nights[2].at - sunset < 24 * MINUTE, "dawn takes over between sunset and sunrise");

  // 67 degrees north at midwinter: 90 minutes of sun, so dawn runs straight into dusk at solar noon.
  const winter = createThemeEngine({ ...THEME_CONFIG, zones: "Test/Edge,67,0" });
  const days = walk(winter, "2026-12-21T00:00:00Z", "Test/Edge", 24);
  assert.deepEqual(days.map((change) => change.theme), ["night", "dawn", "dusk", "night"]);
  assert.equal(days[2].at, winter.sun(Math.round(days[2].at / DAY + 2440587.5 - 2451545), 67, 0).noon);
});

test("unknown timezones and polar days fall back to the fixed hours", () => {
  const fixed = (hour) => (hour < 5 ? "night" : hour < 8 ? "dawn" : hour < 17 ? "day" : hour < 20 ? "dusk" : "night");
  const cases = [
    ["UTC", "2026-06-21"],
    ["Mars/Olympus_Mons", "2026-06-21"],
    [undefined, "2026-12-21"],
    // Svalbard: midnight sun in June, polar night in December.
    ["Arctic/Longyearbyen", "2026-06-21"],
    ["Arctic/Longyearbyen", "2026-12-21"],
    ["Antarctica/Troll", "2026-12-21"],
  ];
  for (const [timeZone, date] of cases) {
    for (let hour = 0; hour < 24; hour++) {
      const now = new Date(`${date}T${String(hour).padStart(2, "0")}:20:00Z`);
      const moment = engine.at(now, timeZone);
      assert.equal(moment.basis, "clock", `${timeZone} ${date}`);
      assert.equal(moment.theme, fixed(hour), `${timeZone} ${date} ${hour}:20`);
      const after = engine.at(new Date(now.getTime() + moment.next), timeZone);
      assert.notEqual(after.theme, moment.theme, `${timeZone} ${date} ${hour}:20 next`);
      assert.equal(new Date(now.getTime() + moment.next).getUTCMinutes(), 0);
    }
  }
  // Svalbard has ordinary sunrises in spring, so it is back on the sun then.
  assert.equal(engine.at(new Date("2026-03-20T12:00:00Z"), "Arctic/Longyearbyen").basis, "sun");
});

// Runs the inline <head> script against a fake page and reports what it did.
function boot({ now, timeZone, search = "", stored = null, storage = true }) {
  const store = new Map(stored ? [[THEME_PREVIEW_KEY, stored]] : []);
  const attributes = {};
  const metas = [];
  const head = {
    firstChild: null,
    querySelector: () => metas[0] ?? null,
    insertBefore: (node) => metas.unshift(node),
  };
  const element = () => {
    const own = {};
    return { setAttribute: (name, value) => (own[name] = value), getAttribute: (name) => own[name] ?? null, own };
  };
  const page = {
    location: { search },
    sessionStorage: storage
      ? {
          getItem: (key) => store.get(key) ?? null,
          setItem: (key, value) => store.set(key, value),
          removeItem: (key) => store.delete(key),
        }
      : {
          getItem() {
            throw new Error("blocked");
          },
          setItem() {
            throw new Error("blocked");
          },
          removeItem() {
            throw new Error("blocked");
          },
        },
    document: {
      documentElement: { setAttribute: (name, value) => (attributes[name] = value), getAttribute: (name) => attributes[name] ?? null },
      head,
      createElement: element,
    },
    Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone }) }) },
    Date: class extends Date {
      constructor(...args) {
        if (args.length) super(...args);
        else super(now);
      }
    },
  };
  page.window = page;
  vm.runInNewContext(themeBootstrap(TIMEZONE_POINTS), page);
  return {
    theme: attributes["data-theme"],
    chrome: metas[0]?.own.content,
    metas: metas.length,
    stored: store.get(THEME_PREVIEW_KEY),
    engine: page[THEME_GLOBAL],
  };
}

test("the inline script sets the theme from the visitor's timezone", () => {
  const cases = [
    ["America/Denver", "2026-12-21T07:00:00-07:00", "dawn"],
    ["America/Denver", "2026-12-21T12:00:00-07:00", "day"],
    ["America/Denver", "2026-12-21T16:00:00-07:00", "dusk"],
    ["America/Denver", "2026-12-21T22:00:00-07:00", "night"],
    // The same instant is dusk in London and night in Sydney.
    ["Europe/London", "2026-12-21T08:00:00-07:00", "dusk"],
    ["Australia/Sydney", "2026-12-21T08:00:00-07:00", "night"],
    // No usable timezone: the fixed hours, read from the clock (UTC in this test).
    ["UTC", "2026-12-21T06:00:00Z", "dawn"],
    [undefined, "2026-12-21T18:00:00Z", "dusk"],
  ];
  for (const [timeZone, now, expected] of cases) {
    const page = boot({ now: Date.parse(now), timeZone });
    assert.equal(page.theme, expected, `${timeZone} at ${now}`);
    assert.equal(page.chrome, THEME_CHROME[expected]);
    assert.equal(page.theme, engine.at(new Date(now), timeZone).theme);
  }
});

test("the inline script leaves an engine behind that keeps the page in step", () => {
  const page = boot({ now: Date.parse("2026-12-21T12:00:00-07:00"), timeZone: "America/Denver" });
  assert.equal(page.theme, "day");
  const wait = page.engine.sync();
  // Dusk starts an hour before the 16:39 sunset.
  assert.ok(Math.abs(wait - (3 * HOUR + 39 * MINUTE)) < 2 * MINUTE, `wait ${wait / MINUTE} minutes`);
  assert.equal(page.metas, 1, "one toolbar colour tag, reused");
});

test("?theme= pins a theme for the tab and ?theme=auto releases it", () => {
  const noon = { now: Date.parse("2026-12-21T12:00:00-07:00"), timeZone: "America/Denver" };
  let page = boot({ ...noon, search: "?theme=dusk" });
  assert.deepEqual([page.theme, page.chrome, page.stored], ["dusk", THEME_CHROME.dusk, "dusk"]);
  assert.equal(page.engine.sync(), null, "a pinned theme is not rescheduled");
  assert.equal(boot({ ...noon, search: "?ref=x&theme=DAWN" }).theme, "dawn");
  assert.equal(boot({ ...noon, stored: "night" }).theme, "night");
  page = boot({ ...noon, search: "?theme=auto", stored: "night" });
  assert.deepEqual([page.theme, page.stored], ["day", undefined]);
  assert.equal(boot({ ...noon, search: "?theme=bogus" }).theme, "day");
  assert.equal(boot({ ...noon, search: "?theme=%E0%A4%A", stored: "dusk" }).theme, "dusk");
  assert.equal(boot({ ...noon, stored: "bogus" }).theme, "day");
  assert.equal(boot({ ...noon, search: "?theme=dawn", storage: false }).theme, "dawn");
  assert.equal(boot({ ...noon, storage: false }).theme, "day");
});

test("the browser toolbar colour matches each theme's page background", () => {
  for (const theme of THEMES) {
    const selector = theme === "night" ? ":root {" : `:root[data-theme="${theme}"] {`;
    const start = css.indexOf(selector);
    assert.notEqual(start, -1, `${theme} block in globals.css`);
    const block = css.slice(start, css.indexOf("}", start));
    assert.equal(block.match(/--background:\s*(#[0-9a-f]{6});/i)?.[1], THEME_CHROME[theme], theme);
  }
});
