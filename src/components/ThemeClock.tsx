"use client";

import { useLayoutEffect } from "react";
import { THEME_GLOBAL } from "@/lib/theme";

// themeBootstrap paints the first frame. This keeps the theme right afterwards: it moves to the next palette
// when the visitor's sun crosses a boundary, and catches up after the tab was hidden or the machine slept.
export function ThemeClock() {
  useLayoutEffect(() => {
    const engine = window[THEME_GLOBAL];
    if (!engine) return;
    let timer = 0;

    const sync = () => {
      window.clearTimeout(timer);
      const wait = engine.sync();
      if (wait !== null) timer = window.setTimeout(sync, wait + 50);
    };
    const onVisible = () => {
      if (!document.hidden) sync();
    };

    sync();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", sync);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  return null;
}
