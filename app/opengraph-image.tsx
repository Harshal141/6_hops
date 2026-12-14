import { ImageResponse } from "next/og";
import { OgLogo } from "./OgLogo";
import { SITE } from "./siteMeta";

// The link preview shown when the site is shared (WhatsApp, LinkedIn, X, Slack, iMessage).
// Drawn rather than taken from the logo file, which is only 100px and would blur at this size.

export const alt = `${SITE.name}: ${SITE.description}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 96px",
          background: SITE.background,
          color: "#ffffff",
        }}
      >
        <OgLogo size={240} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -4 }}>{SITE.name}</div>
          <div style={{ fontSize: 38, lineHeight: 1.35, color: "#c8c8d0", marginTop: 24 }}>
            {SITE.description}
          </div>
          <div style={{ fontSize: 30, color: SITE.accent, marginTop: 40 }}>6-hops.com</div>
        </div>
      </div>
    ),
    size,
  );
}
