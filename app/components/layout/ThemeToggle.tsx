"use client";

import { useTheme } from "@/lib/hooks/useTheme";
import type { ThemeChoice } from "@/lib/utils/theme";
import { IconButton } from "../ui";

const GLYPH = { light: "☀", dark: "☾", system: "◐" } as const;
const LABEL = { light: "Light", dark: "Dark", system: "System" } as const;

/** Navbar switch: light → dark → system. Until clicked, the theme follows the clock. */
export function ThemeToggle() {
  const { theme, choice, cycle } = useTheme();
  const shown: Exclude<ThemeChoice, "auto"> = choice === "auto" ? theme : choice;

  return (
    <IconButton ariaLabel={`${LABEL[shown]} theme`} title={LABEL[shown]} onClick={cycle} tone="muted" size="md">
      {GLYPH[shown]}
    </IconButton>
  );
}
