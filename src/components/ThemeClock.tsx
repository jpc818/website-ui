"use client";

import { useLayoutEffect } from "react";
import { applyTheme, currentTheme, msUntilNextTheme, previewTheme } from "@/lib/theme";

// themeBootstrap paints the first frame. This keeps the theme right afterwards: it moves to the next palette
// when the local clock crosses a boundary, and catches up after the tab was hidden or the machine slept.
export function ThemeClock() {
  useLayoutEffect(() => {
    let timer = 0;

    function sync() {
      window.clearTimeout(timer);
      applyTheme(currentTheme());
      if (!previewTheme()) timer = window.setTimeout(sync, msUntilNextTheme(new Date()) + 50);
    }

    function onVisible() {
      if (!document.hidden) sync();
    }

    // In development, Strict Mode's remount strips attributes React doesn't own from <html>, so this re-applies it.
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
