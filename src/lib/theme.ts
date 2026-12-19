// Listed in clock order: each theme runs from its start hour until the next one's. Night wraps past midnight to dawn.
export const THEMES = ["dawn", "day", "dusk", "night"] as const;

export type Theme = (typeof THEMES)[number];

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

// ?theme=dusk pins a theme for the tab so it survives navigation; ?theme=auto goes back to the clock.
export const THEME_PARAM = "theme";
export const THEME_AUTO = "auto";
export const THEME_PREVIEW_KEY = "jarg_theme_preview";

export function isTheme(value: unknown): value is Theme {
  return (THEMES as readonly unknown[]).includes(value);
}

export function themeForHour(hour: number): Theme {
  let theme: Theme = "night";
  for (const candidate of THEMES) {
    if (hour >= THEME_START_HOURS[candidate]) theme = candidate;
  }
  return theme;
}

export function msUntilNextTheme(now: Date): number {
  const starts = THEMES.map((theme) => THEME_START_HOURS[theme]);
  const nextStart = starts.find((start) => start > now.getHours()) ?? starts[0] + 24;
  const next = new Date(now);
  next.setHours(nextStart, 0, 0, 0);
  return next.getTime() - now.getTime();
}

function askedTheme(): string | null {
  try {
    return new URLSearchParams(window.location.search).get(THEME_PARAM)?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}

export function previewTheme(): Theme | null {
  const asked = askedTheme();
  if (isTheme(asked)) return asked;
  if (asked === THEME_AUTO) return null;
  try {
    const kept = window.sessionStorage.getItem(THEME_PREVIEW_KEY);
    return isTheme(kept) ? kept : null;
  } catch {
    return null;
  }
}

export function currentTheme(): Theme {
  return previewTheme() ?? themeForHour(new Date().getHours());
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (root.getAttribute(THEME_ATTRIBUTE) !== theme) root.setAttribute(THEME_ATTRIBUTE, theme);
  let chrome = document.head.querySelector<HTMLMetaElement>(`meta[${THEME_CHROME_ATTRIBUTE}]`);
  if (!chrome) {
    chrome = document.createElement("meta");
    chrome.name = "theme-color";
    chrome.setAttribute(THEME_CHROME_ATTRIBUTE, "");
    document.head.prepend(chrome);
  }
  if (chrome.content !== THEME_CHROME[theme]) chrome.content = THEME_CHROME[theme];
}

// Runs in <head> while the HTML is still being parsed, so the first paint already has the right palette.
// Plain ES5 on purpose: it is not compiled. It has to agree with currentTheme and applyTheme above.
export function themeBootstrap(): string {
  return `
(function () {
  var themes = ${JSON.stringify(THEMES)};
  var starts = ${JSON.stringify(THEMES.map((theme) => THEME_START_HOURS[theme]))};
  var chrome = ${JSON.stringify(THEME_CHROME)};
  var asked = null;
  var theme = null;
  try {
    var match = location.search.match(/[?&]${THEME_PARAM}=([^&#]*)/);
    if (match) asked = decodeURIComponent(match[1].replace(/\\+/g, " ")).toLowerCase();
  } catch (e) {}
  var pinned = themes.indexOf(asked) !== -1;
  try {
    if (pinned) sessionStorage.setItem("${THEME_PREVIEW_KEY}", asked);
    else if (asked === "${THEME_AUTO}") sessionStorage.removeItem("${THEME_PREVIEW_KEY}");
    else {
      var kept = sessionStorage.getItem("${THEME_PREVIEW_KEY}");
      if (themes.indexOf(kept) !== -1) theme = kept;
    }
  } catch (e) {}
  if (pinned) theme = asked;
  if (!theme) {
    var hour = new Date().getHours();
    theme = "night";
    for (var i = 0; i < themes.length; i++) {
      if (hour >= starts[i]) theme = themes[i];
    }
  }
  document.documentElement.setAttribute("${THEME_ATTRIBUTE}", theme);
  var meta = document.createElement("meta");
  meta.name = "theme-color";
  meta.content = chrome[theme];
  meta.setAttribute("${THEME_CHROME_ATTRIBUTE}", "");
  document.head.insertBefore(meta, document.head.firstChild);
})();
`.trim();
}
