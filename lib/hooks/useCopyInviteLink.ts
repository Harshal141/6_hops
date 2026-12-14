"use client";

import { useState, useSyncExternalStore } from "react";
import { SITE } from "@/app/siteMeta";
import { inviteMessage } from "@/lib/utils/onboarding";

const noSubscribe = () => () => {};

/** A phone or tablet whose browser has a share sheet. Desktop keeps the share tiles. */
const readCanShare = () =>
  typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches;

/**
 * A referral-attributed invite link (`/invite/<userId>`) and a copier that arms a brief
 * "copied" flag. What gets copied or shared is the invite message with the link in it, so the
 * person receiving it knows what it is. The server render uses the canonical site URL; the
 * browser swaps in its own origin, so a preview deployment hands out links to itself.
 */
export function useCopyInviteLink(userId: string | undefined, inviterName?: string | null) {
  const [copied, setCopied] = useState(false);
  const origin = useSyncExternalStore(
    noSubscribe,
    () => window.location.origin,
    () => SITE.url,
  );
  const canShare = useSyncExternalStore(noSubscribe, readCanShare, () => false);
  const link = userId ? `${origin}/invite/${userId}` : "";
  const message = link ? inviteMessage(link, inviterName) : "";

  /** Resolves true once the message is on the clipboard. */
  const copy = async (): Promise<boolean> => {
    if (!message) return false;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      return true;
    } catch (err) {
      console.error("[invite] failed to copy invite link:", err);
      return false;
    }
  };

  /** Opens the device's share sheet. Resolves true once something was shared. */
  const share = async (): Promise<boolean> => {
    if (!message || !canShare) return false;
    try {
      await navigator.share({ text: message });
      return true;
    } catch (err) {
      // Closing the sheet without picking an app is not an error.
      if (!(err instanceof DOMException && err.name === "AbortError")) {
        console.error("[invite] failed to share invite link:", err);
      }
      return false;
    }
  };

  return { copied, copy, link, message, canShare, share };
}
