// Listed in the order they happen: dawn, day, dusk, then night until the next dawn.
export const THEMES = ["dawn", "day", "dusk", "night"] as const;

export type Theme = (typeof THEMES)[number];

// Dawn runs from 30 minutes before the visitor's sunrise to an hour after it, and dusk from an hour before
// their sunset to 30 minutes after: roughly civil twilight plus the golden hour.
export const DAWN_MINUTES = { beforeSunrise: 30, afterSunrise: 60 };
export const DUSK_MINUTES = { beforeSunset: 60, afterSunset: 30 };

// Used when the sun can't be worked out: an unknown timezone, or a day when it doesn't rise or set.
export const THEME_START_HOURS: Record<Theme, number> = { dawn: 5, day: 8, dusk: 17, night: 20 };

// The browser toolbar colour for each theme. Keep equal to --background in globals.css; theme.test.mjs checks.
export const THEME_CHROME: Record<Theme, string> = {
  dawn: "#fbf1e6",
  day: "#f4f6f9",
  dusk: "#1a1429",
  night: "#090b0f",
};

export const THEME_ATTRIBUTE = "data-theme";
export const THEME_CHROME_ATTRIBUTE = "data-theme-chrome";

// ?theme=dusk pins a theme for the tab so it survives navigation; ?theme=auto goes back to the sun.
export const THEME_PARAM = "theme";
export const THEME_AUTO = "auto";
export const THEME_PREVIEW_KEY = "jarg_theme_preview";

// Where the inline <head> script leaves the engine for ThemeClock.
export const THEME_GLOBAL = "__jargTheme";

export type ThemeConfig = {
  themes: readonly Theme[];
  startHours: Record<Theme, number>;
  chrome: Record<Theme, string>;
  dawn: typeof DAWN_MINUTES;
  dusk: typeof DUSK_MINUTES;
  // "Area/City,latitude,longitude;" for every timezone name, in whole degrees. See timezones.ts.
  zones: string;
  attribute: string;
  chromeAttribute: string;
  param: string;
  auto: string;
  previewKey: string;
};

export type ThemeMoment = {
  theme: Theme;
  // Milliseconds until the theme changes next.
  next: number;
  // "sun" when sunrise and sunset were used, "clock" when the fixed hours were.
  basis: "sun" | "clock";
};

export type ThemeEngine = {
  point(timeZone: string | null | undefined): { latitude: number; longitude: number } | null;
  sun(day: number, latitude: number, longitude: number): { rise: number; noon: number; set: number } | null;
  at(now: Date, timeZone: string | null | undefined): ThemeMoment;
  preview(): Theme | null;
  sync(): number | null;
};

declare global {
  interface Window {
    [THEME_GLOBAL]?: ThemeEngine;
  }
}

export const THEME_CONFIG: Omit<ThemeConfig, "zones"> = {
  themes: THEMES,
  startHours: THEME_START_HOURS,
  chrome: THEME_CHROME,
  dawn: DAWN_MINUTES,
  dusk: DUSK_MINUTES,
  attribute: THEME_ATTRIBUTE,
  chromeAttribute: THEME_CHROME_ATTRIBUTE,
  param: THEME_PARAM,
  auto: THEME_AUTO,
  previewKey: THEME_PREVIEW_KEY,
};

// The whole theme engine. themeBootstrap pastes this function's source into an inline <head> script, so it
// has to stay self-contained: it may use nothing from outside its own body except `config`, and only plain
// syntax that compiles without helpers. The visitor's place is only ever the timezone name their browser
// already reports, looked up in a table shipped with the page. Nothing is asked for, stored or sent.
export function createThemeEngine(config: ThemeConfig): ThemeEngine {
  const DAY = 86400000;
  const MINUTE = 60000;
  const RAD = Math.PI / 180;
  const J2000 = 2451545;
  const UNIX_EPOCH = 2440587.5;

  function isTheme(value: unknown): value is Theme {
    return config.themes.indexOf(value as Theme) !== -1;
  }

  function point(timeZone: string | null | undefined) {
    if (!timeZone) return null;
    const table = ";" + config.zones;
    const start = table.indexOf(";" + timeZone + ",");
    if (start === -1) return null;
    const fields = table.slice(start + 1, table.indexOf(";", start + 1)).split(",");
    return { latitude: Number(fields[1]), longitude: Number(fields[2]) };
  }

  // Sunrise, solar noon and sunset, in Unix milliseconds, for solar day `day` (days since 1 January 2000)
  // at a place. Null when the sun stays up or stays down all day. This is the standard sunrise equation,
  // good to a minute or two, which is far finer than a timezone pins down the place.
  function sun(day: number, latitude: number, longitude: number) {
    const meanNoon = day - longitude / 360;
    const anomaly = ((357.5291 + 0.98560028 * meanNoon) % 360) * RAD;
    const centre = 1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) + 0.0003 * Math.sin(3 * anomaly);
    const ecliptic = ((anomaly / RAD + centre + 282.9372) % 360) * RAD;
    const transit = J2000 + meanNoon + 0.0053 * Math.sin(anomaly) - 0.0069 * Math.sin(2 * ecliptic);
    const sinDeclination = Math.sin(ecliptic) * Math.sin(23.4397 * RAD);
    const cosDeclination = Math.cos(Math.asin(sinDeclination));
    // -0.833 degrees puts the sun's upper edge on the horizon, allowing for refraction.
    const cosHourAngle =
      (Math.sin(-0.833 * RAD) - Math.sin(latitude * RAD) * sinDeclination) / (Math.cos(latitude * RAD) * cosDeclination);
    if (cosHourAngle < -1 || cosHourAngle > 1) return null;
    const halfDay = Math.acos(cosHourAngle) / RAD / 360;
    return {
      rise: Math.round((transit - halfDay - UNIX_EPOCH) * DAY),
      noon: Math.round((transit - UNIX_EPOCH) * DAY),
      set: Math.round((transit + halfDay - UNIX_EPOCH) * DAY),
    };
  }

  function byClock(now: Date): ThemeMoment {
    const hour = now.getHours();
    let theme: Theme = "night";
    let nextStart = config.startHours[config.themes[0]] + 24;
    for (let i = config.themes.length - 1; i >= 0; i--) {
      const start = config.startHours[config.themes[i]];
      if (hour >= start) {
        theme = config.themes[i];
        break;
      }
      nextStart = start;
    }
    const next = new Date(now.getTime());
    next.setHours(nextStart, 0, 0, 0);
    return { theme: theme, next: next.getTime() - now.getTime(), basis: "clock" };
  }

  function at(now: Date, timeZone: string | null | undefined): ThemeMoment {
    const place = point(timeZone);
    if (!place) return byClock(now);
    const time = now.getTime();
    // The solar day that `now` falls in at that place, with the day before and the day after.
    const today = Math.round(time / DAY + UNIX_EPOCH - J2000 + place.longitude / 360);
    const changes: { time: number; theme: Theme }[] = [];
    let lastSet = 0;
    for (let offset = -1; offset <= 1; offset++) {
      const day = sun(today + offset, place.latitude, place.longitude);
      if (!day) return byClock(now);
      let dawnStart = day.rise - config.dawn.beforeSunrise * MINUTE;
      if (changes.length) {
        // A night too short for both twilight margins is split at its middle instead of overlapping.
        const midnight = Math.round((lastSet + day.rise) / 2);
        const nightfall = changes[changes.length - 1];
        nightfall.time = Math.min(nightfall.time, midnight);
        dawnStart = Math.max(dawnStart, midnight);
      }
      // Likewise a day too short for a full dawn and dusk is split at solar noon.
      changes.push({ time: dawnStart, theme: "dawn" });
      changes.push({ time: Math.min(day.rise + config.dawn.afterSunrise * MINUTE, day.noon), theme: "day" });
      changes.push({ time: Math.max(day.set - config.dusk.beforeSunset * MINUTE, day.noon), theme: "dusk" });
      changes.push({ time: day.set + config.dusk.afterSunset * MINUTE, theme: "night" });
      lastSet = day.set;
    }
    let theme: Theme = "night";
    for (let i = 0; i < changes.length; i++) {
      if (changes[i].time > time) return { theme: theme, next: changes[i].time - time, basis: "sun" };
      theme = changes[i].theme;
    }
    return byClock(now);
  }

  function preview(): Theme | null {
    let asked: string | null = null;
    try {
      const match = window.location.search.match(new RegExp("[?&]" + config.param + "=([^&#]*)"));
      if (match) asked = decodeURIComponent(match[1].replace(/\+/g, " ")).toLowerCase();
    } catch {}
    try {
      if (isTheme(asked)) {
        window.sessionStorage.setItem(config.previewKey, asked);
        return asked;
      }
      if (asked === config.auto) {
        window.sessionStorage.removeItem(config.previewKey);
        return null;
      }
      const kept = window.sessionStorage.getItem(config.previewKey);
      return isTheme(kept) ? kept : null;
    } catch {
      return isTheme(asked) ? asked : null;
    }
  }

  function apply(theme: Theme) {
    const root = document.documentElement;
    if (root.getAttribute(config.attribute) !== theme) root.setAttribute(config.attribute, theme);
    let chrome = document.head.querySelector("meta[" + config.chromeAttribute + "]");
    if (!chrome) {
      chrome = document.createElement("meta");
      chrome.setAttribute("name", "theme-color");
      chrome.setAttribute(config.chromeAttribute, "");
      document.head.insertBefore(chrome, document.head.firstChild);
    }
    if (chrome.getAttribute("content") !== config.chrome[theme]) chrome.setAttribute("content", config.chrome[theme]);
  }

  // Puts the right theme on the page. Returns how long until it should be called again, or null while a
  // preview is pinned.
  function sync(): number | null {
    const pinned = preview();
    if (pinned) {
      apply(pinned);
      return null;
    }
    let timeZone: string | null = null;
    try {
      timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {}
    const moment = at(new Date(), timeZone);
    apply(moment.theme);
    return moment.next;
  }

  return { point: point, sun: sun, at: at, preview: preview, sync: sync };
}

// The inline <head> script. It runs while the HTML is still being parsed, so the first paint already has
// the right palette, then leaves the engine on window for ThemeClock to keep the page in step.
// `zones` is TIMEZONE_POINTS; it is passed in so that only the server-rendered script carries the table.
export function themeBootstrap(zones: string): string {
  const config: ThemeConfig = { ...THEME_CONFIG, zones };
  const json = JSON.stringify(config).replace(/</g, "\\u003c");
  return `(function(){var engine=(${createThemeEngine.toString()})(${json});window.${THEME_GLOBAL}=engine;engine.sync();})();`;
}
