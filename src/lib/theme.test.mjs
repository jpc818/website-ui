import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import {
  THEMES,
  THEME_CHROME,
  THEME_PREVIEW_KEY,
  msUntilNextTheme,
  themeBootstrap,
  themeForHour,
} from "./theme.ts";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

// Runs the inline <head> script against a fake page and reports what it did.
function boot({ hour, search = "", stored = null }) {
  const store = new Map(stored ? [[THEME_PREVIEW_KEY, stored]] : []);
  const attributes = {};
  const head = { firstChild: null, inserted: [], insertBefore: (node) => head.inserted.push(node) };
  vm.runInNewContext(themeBootstrap(), {
    location: { search },
    sessionStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
      removeItem: (key) => store.delete(key),
    },
    document: {
      documentElement: { setAttribute: (name, value) => (attributes[name] = value) },
      head,
      createElement: () => ({ setAttribute() {} }),
    },
    Date: class {
      getHours() {
        return hour;
      }
    },
  });
  return { theme: attributes["data-theme"], chrome: head.inserted[0]?.content, stored: store.get(THEME_PREVIEW_KEY) };
}

test("each hour of the day maps to the expected theme", () => {
  const expected = (hour) => (hour < 5 ? "night" : hour < 8 ? "dawn" : hour < 17 ? "day" : hour < 20 ? "dusk" : "night");
  for (let hour = 0; hour < 24; hour++) assert.equal(themeForHour(hour), expected(hour), `hour ${hour}`);
});

test("the inline bootstrap agrees with themeForHour for every hour", () => {
  for (let hour = 0; hour < 24; hour++) {
    const { theme, chrome } = boot({ hour });
    assert.equal(theme, themeForHour(hour), `hour ${hour}`);
    assert.equal(chrome, THEME_CHROME[theme]);
  }
});

test("?theme= pins a theme for the tab and ?theme=auto releases it", () => {
  assert.deepEqual(boot({ hour: 12, search: "?theme=dusk" }), { theme: "dusk", chrome: THEME_CHROME.dusk, stored: "dusk" });
  assert.equal(boot({ hour: 12, search: "?ref=x&theme=DAWN" }).theme, "dawn");
  assert.equal(boot({ hour: 12, stored: "night" }).theme, "night");
  assert.deepEqual(boot({ hour: 12, search: "?theme=auto", stored: "night" }), {
    theme: "day",
    chrome: THEME_CHROME.day,
    stored: undefined,
  });
  assert.equal(boot({ hour: 12, search: "?theme=bogus" }).theme, "day");
  assert.equal(boot({ hour: 12, search: "?theme=%E0%A4%A", stored: "dusk" }).theme, "dusk");
  assert.equal(boot({ hour: 12, stored: "bogus" }).theme, "day");
});

test("the next switch is scheduled for the next boundary", () => {
  const at = (h, m = 0, s = 0) => new Date(2026, 5, 15, h, m, s);
  assert.equal(msUntilNextTheme(at(4, 59, 59)), 1000);
  assert.equal(msUntilNextTheme(at(5)), 3 * 3600_000);
  assert.equal(msUntilNextTheme(at(12, 30)), 4.5 * 3600_000);
  assert.equal(msUntilNextTheme(at(19, 59)), 60_000);
  assert.equal(msUntilNextTheme(at(20)), 9 * 3600_000);
  assert.equal(msUntilNextTheme(at(23, 30)), 5.5 * 3600_000);
  for (let hour = 0; hour < 24; hour++) {
    const wait = msUntilNextTheme(at(hour, 17));
    assert.ok(wait > 0 && wait <= 9 * 3600_000, `hour ${hour}`);
    const after = new Date(at(hour, 17).getTime() + wait);
    assert.notEqual(themeForHour(after.getHours()), themeForHour(hour), `hour ${hour}`);
  }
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
