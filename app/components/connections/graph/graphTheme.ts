import type { EgoNetworkPerson } from "@/lib/hooks/connection";
import type { Theme } from "@/lib/utils/theme";

type Degree = EgoNetworkPerson["degree"];

export interface GraphPalette {
  ring: Record<Degree, string>;
  link: Record<Degree, string>;
  /** matches the card surface, not force-graph's default near-black */
  background: string;
  /** the circle behind a photo, and the initial drawn when there is none */
  avatarFill: string;
  avatarInitial: string;
}

/**
 * Palette for the 3D graph, per theme. The graph draws on a canvas, which can't read the CSS
 * variables in globals.css, so both themes are spelled out here. Deliberately monochrome —
 * degree is read from ring weight/node size, not competing hues, so the avatar photos stay
 * the only color in the frame.
 */
export const GRAPH_PALETTE: Record<Theme, GraphPalette> = {
  light: {
    ring: {
      0: "#171717", // neutral-900 — you
      1: "#404040", // neutral-700 — direct connection, kept clearly darker than 2nd degree
      2: "#a3a3a3", // neutral-400 — friend of a friend
    },
    link: {
      0: "#d4d4d4",
      1: "#d4d4d4", // neutral-300 — edges into a 1st-degree node
      2: "#e5e5e5", // neutral-200 — edges into a 2nd-degree node, one shade lighter
    },
    background: "#fafafa",
    avatarFill: "#e5e5e5",
    avatarInitial: "#737373",
  },
  // The same steps mirrored: "you" is the brightest ring, 2nd degree the faintest.
  dark: {
    ring: { 0: "#f5f5f5", 1: "#d4d4d4", 2: "#737373" },
    link: { 0: "#404040", 1: "#404040", 2: "#2e2e2e" },
    background: "#181818",
    avatarFill: "#333333",
    avatarInitial: "#a3a3a3",
  },
};

export const NODE_RADIUS: Record<EgoNetworkPerson["degree"], number> = { 0: 15, 1: 10, 2: 6.5 };
