import { SITE } from "./siteMeta";

/**
 * The H mark for link-preview images: two bars joined by an arc, traced from the logo at
 * 512×512 and cropped to the mark. Drawn rather than taken from the logo file, which is only
 * 100px and would blur at preview size.
 */
export function OgLogo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="150 150 212 212">
      <rect x="178" y="165" width="35" height="187" fill="#ffffff" />
      <rect x="300" y="165" width="35" height="187" fill="#ffffff" />
      <path d="M206 250 Q256 214 307 250" stroke={SITE.accent} strokeWidth="10" fill="none" strokeLinecap="round" />
      <circle cx="206" cy="250" r="11" fill={SITE.accent} />
      <circle cx="307" cy="250" r="11" fill={SITE.accent} />
    </svg>
  );
}
