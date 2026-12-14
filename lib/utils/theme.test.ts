import { afterEach, describe, expect, it, vi } from "vitest";
import { THEME_INIT_SCRIPT, parseThemeChoice, resolveTheme, type ThemeChoice } from "./theme";

describe("parseThemeChoice", () => {
  it("keeps a valid stored choice", () => {
    expect(parseThemeChoice("light")).toBe("light");
    expect(parseThemeChoice("dark")).toBe("dark");
    expect(parseThemeChoice("system")).toBe("system");
  });

  it("treats missing or unknown values as auto", () => {
    expect(parseThemeChoice(null)).toBe("auto");
    expect(parseThemeChoice("purple")).toBe("auto");
  });
});

describe("resolveTheme", () => {
  it("uses a stored light/dark choice at any hour, whatever the OS says", () => {
    expect(resolveTheme("light", true, 23)).toBe("light");
    expect(resolveTheme("dark", false, 12)).toBe("dark");
  });

  it("follows the OS when the visitor picked system", () => {
    expect(resolveTheme("system", true, 12)).toBe("dark");
    expect(resolveTheme("system", false, 23)).toBe("light");
  });

  it("uses the clock when nothing is stored: dark from 19:00 to 06:59", () => {
    expect(resolveTheme("auto", false, 18)).toBe("light");
    expect(resolveTheme("auto", false, 19)).toBe("dark");
    expect(resolveTheme("auto", false, 0)).toBe("dark");
    expect(resolveTheme("auto", false, 6)).toBe("dark");
    expect(resolveTheme("auto", false, 7)).toBe("light");
  });

  it("ignores the OS setting when nothing is stored", () => {
    expect(resolveTheme("auto", true, 12)).toBe("light");
  });
});

describe("THEME_INIT_SCRIPT", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Runs the inline script against a fake browser and returns the data-theme it set. */
  function runScript(stored: string | null, systemDark: boolean, hour: number, storageThrows = false) {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 14, hour, 30));
    const dataset: Record<string, string> = {};
    const localStorage = {
      getItem: () => {
        if (storageThrows) throw new Error("blocked");
        return stored;
      },
    };
    const matchMedia = () => ({ matches: systemDark });
    const document = { documentElement: { dataset } };
    new Function("localStorage", "matchMedia", "document", THEME_INIT_SCRIPT)(localStorage, matchMedia, document);
    return dataset.theme;
  }

  it("agrees with resolveTheme for every choice, OS setting and hour", () => {
    const stored: (string | null)[] = ["light", "dark", "system", null];
    for (const raw of stored) {
      for (const systemDark of [true, false]) {
        for (let hour = 0; hour < 24; hour++) {
          const choice: ThemeChoice = parseThemeChoice(raw);
          expect(runScript(raw, systemDark, hour)).toBe(resolveTheme(choice, systemDark, hour));
        }
      }
    }
  });

  it("falls back to the clock when storage is blocked", () => {
    expect(runScript(null, false, 22, true)).toBe("dark");
    expect(runScript(null, false, 10, true)).toBe("light");
  });
});
