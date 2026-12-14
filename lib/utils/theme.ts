export type Theme = "light" | "dark";

/** What the visitor picked in the navbar. "auto" means nothing stored yet. */
export type ThemeChoice = Theme | "system" | "auto";

export const THEME_STORAGE_KEY = "hops-theme";

/** Before the visitor picks, 19:00–06:59 local time is dark. */
export const NIGHT_START_HOUR = 19;
export const NIGHT_END_HOUR = 7;

/** The navbar toggle cycles through these, in this order. */
export const THEME_CYCLE = ["light", "dark", "system"] as const;

export function parseThemeChoice(raw: string | null | undefined): ThemeChoice {
  return raw === "light" || raw === "dark" || raw === "system" ? raw : "auto";
}

/** Stored choice first, then the OS setting if they picked "system", else the clock. */
export function resolveTheme(choice: ThemeChoice, systemPrefersDark: boolean, hour: number): Theme {
  if (choice === "light" || choice === "dark") return choice;
  if (choice === "system") return systemPrefersDark ? "dark" : "light";
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR ? "dark" : "light";
}

/**
 * Inlined in <head> so `data-theme` is set before first paint — otherwise a night visitor
 * sees a white flash. Must match `resolveTheme`; theme.test.ts runs both over every case.
 */
export const THEME_INIT_SCRIPT = `(function(){
var c;try{c=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}
var d;
if(c==="light"||c==="dark")d=c==="dark";
else if(c==="system")d=matchMedia("(prefers-color-scheme: dark)").matches;
else{var h=new Date().getHours();d=h>=${NIGHT_START_HOUR}||h<${NIGHT_END_HOUR}}
document.documentElement.dataset.theme=d?"dark":"light";
})()`;
