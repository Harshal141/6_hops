import { useSyncExternalStore } from "react";
import {
  THEME_CYCLE,
  THEME_STORAGE_KEY,
  parseThemeChoice,
  resolveTheme,
  type Theme,
  type ThemeChoice,
} from "@/lib/utils/theme";

const SYSTEM_DARK = "(prefers-color-scheme: dark)";
const CHANGE_EVENT = "hops-theme-change";

function readChoice(): ThemeChoice {
  try {
    return parseThemeChoice(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return "auto";
  }
}

/** Recomputes `data-theme` on <html>, the attribute globals.css keys the dark palette off. */
function applyTheme(choice: ThemeChoice = readChoice()) {
  const theme = resolveTheme(choice, window.matchMedia(SYSTEM_DARK).matches, new Date().getHours());
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(SYSTEM_DARK);
  // Another tab changed the choice, or the OS flipped while "system" is picked.
  const reapply = () => applyTheme();
  media.addEventListener("change", reapply);
  window.addEventListener("storage", reapply);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    media.removeEventListener("change", reapply);
    window.removeEventListener("storage", reapply);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * The active theme and the visitor's stored choice. The first paint is already themed by
 * THEME_INIT_SCRIPT in the root layout; this only drives the toggle and JS-drawn colours
 * (the 3D graphs). The server render assumes light/auto.
 */
export function useTheme(): { theme: Theme; choice: ThemeChoice; cycle: () => void } {
  const theme = useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"),
    () => "light" as const
  );
  const choice = useSyncExternalStore(subscribe, readChoice, () => "auto" as const);

  const cycle = () => {
    // From "auto", the first click flips what they see now, so it always visibly does something.
    const next =
      choice === "auto"
        ? theme === "dark" ? "light" : "dark"
        : THEME_CYCLE[(THEME_CYCLE.indexOf(choice) + 1) % THEME_CYCLE.length];
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // storage blocked (private mode): the switch still applies for this page view
    }
    applyTheme(next);
  };

  return { theme, choice, cycle };
}
