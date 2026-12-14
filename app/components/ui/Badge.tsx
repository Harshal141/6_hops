type Tone = "neutral" | "success" | "warning" | "info" | "contrast" | "accent";

interface BadgeProps {
  children: React.ReactNode;
  tone?: Tone;
  /** A small rounded pill, for a marker pinned to another element's corner. */
  pill?: boolean;
  /** A tight square tag that sits inline beside a name. */
  compact?: boolean;
}

const TONES: Record<Tone, string> = {
  neutral: "bg-neutral-100 text-neutral-600 border-neutral-200",
  // dark: a dim tint of the same hue with light text; the light pastels glare on a dark page
  success:
    "bg-green-100 text-green-700 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30",
  warning:
    "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30",
  info: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
  // The app's own ink on paper (white surface, neutral-800 like the CTAs). Reads on both a
  // light background and on top of a dark button.
  contrast: "bg-white text-neutral-800 border-neutral-800",
  // the brand purple (globals.css --color-accent), for a marker like "Invited you"
  accent: "bg-accent text-on-fill border-accent",
};

/** A non-interactive status label. Square, like every other surface, unless `pill`. */
export function Badge({ children, tone = "neutral", pill = false, compact = false }: BadgeProps) {
  const shape = pill
    ? "rounded-full text-[10px] leading-none px-2 py-1 whitespace-nowrap"
    : compact
      ? "text-[10px] leading-tight px-1.5 py-0.5 whitespace-nowrap"
      : "text-xs px-3 py-1.5";
  return <span className={`font-mono border inline-block ${shape} ${TONES[tone]}`}>{children}</span>;
}
