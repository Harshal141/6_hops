import { ImageResponse } from "next/og";
import { beClient } from "@/lib/service";
import { OgLogo } from "../../../OgLogo";
import { SITE } from "../../../siteMeta";

// The link preview for an invite link: "Ravi Kumar invited you to 6 hops", with Ravi's photo.
// /invite/<handle> sits behind sign-in, so a preview bot follows the redirect to
// /login?callbackUrl=/invite/<handle>, whose metadata points here. This route is outside the
// middleware matcher on purpose: bots have no session. It only ever shows what the public
// profile already shows (name and photo); a private or unknown profile gets the plain card.

const SIZE = { width: 1200, height: 630 };
const PHOTO = 260;
const PHOTO_TIMEOUT_MS = 3000;

interface Inviter {
  name: string;
  photo: string | null;
}

/** The inviter's public name and photo, or null when the profile is private, missing or the BE is down. */
async function fetchInviter(handle: string): Promise<Inviter | null> {
  try {
    const res = await beClient(`/profile/${encodeURIComponent(handle)}`);
    if (!res.ok) return null;
    const profile = (await res.json()) as { name?: string | null; icon?: string | null };
    const name = profile.name?.trim();
    if (!name) return null;
    return { name, photo: profile.icon ? await photoDataUrl(profile.icon) : null };
  } catch (err) {
    console.error("[og/invite] failed to load the inviter:", err);
    return null;
  }
}

/**
 * The photo as a data URL. Fetched here rather than left to the image renderer, because a
 * broken photo URL there fails the whole image; here it just falls back to their first letter.
 */
async function photoDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(PHOTO_TIMEOUT_MS) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/")) return null;
    const bytes = Buffer.from(await res.arrayBuffer()).toString("base64");
    return `data:${type};base64,${bytes}`;
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const inviter = await fetchInviter(handle);

  const image = new ImageResponse(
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
        {inviter ? <Photo inviter={inviter} /> : <OgLogo size={240} />}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 40, color: "#c8c8d0" }}>{inviter ? "You're invited by" : "You're invited to"}</div>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.1, marginTop: 12 }}>
            {inviter ? inviter.name : SITE.name}
          </div>
          <div style={{ fontSize: 34, lineHeight: 1.35, color: "#c8c8d0", marginTop: 28 }}>
            {inviter ? `to join ${SITE.name}. See how you're connected to anyone.` : SITE.description}
          </div>
          <div style={{ fontSize: 30, color: SITE.accent, marginTop: 36 }}>6-hops.com</div>
        </div>
      </div>
    ),
    SIZE,
  );
  // Bots fetch this once per share; an hour keeps a changed photo from lingering too long.
  image.headers.set("Cache-Control", "public, max-age=3600, s-maxage=3600");
  return image;
}

function Photo({ inviter }: { inviter: Inviter }) {
  const ring = { width: PHOTO, height: PHOTO, borderRadius: PHOTO / 2, border: `6px solid ${SITE.accent}` };
  if (inviter.photo) {
    // eslint-disable-next-line @next/next/no-img-element -- rendered to a PNG, not the page
    return <img src={inviter.photo} alt="" width={PHOTO} height={PHOTO} style={{ ...ring, objectFit: "cover" }} />;
  }
  return (
    <div
      style={{
        ...ring,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 96,
        fontWeight: 700,
        background: "#1c1c22",
      }}
    >
      {inviter.name.charAt(0).toUpperCase()}
    </div>
  );
}
