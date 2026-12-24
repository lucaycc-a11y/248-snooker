"use client";

import { useSyncExternalStore } from "react";

// Phones and tablets (and reduced-motion users) get still frames instead of the
// scroll-driven 3D scenes. The server renders the lite version, so a phone never
// downloads or runs the desktop scenes; desktop upgrades after hydration.
const QUERY = "(pointer: coarse), (max-width: 820px), (prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function useLiteMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true,
  );
}
