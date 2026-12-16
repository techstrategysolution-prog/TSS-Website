import { useSyncExternalStore } from "react";

import { getServiceBySlug } from "@/data/services";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readSlug(): string {
  const param = new URLSearchParams(window.location.search).get("service");
  return param && getServiceBySlug(param) ? param : "";
}

function readServerSlug(): string {
  return "";
}

/**
 * Reads a validated `?service=<slug>` param from the URL in the browser.
 *
 * Hand-rolled with useSyncExternalStore instead of `useSearchParams()` so the
 * forms stay fully prerendered (no Suspense fallback swallowing the form for
 * no-JS visitors) and so prefilling never fights the setState-in-effect lint
 * rule. Server snapshot is "" — prefilling is progressive enhancement; the
 * form works either way.
 */
export function useServiceSlugParam(): string {
  return useSyncExternalStore(subscribe, readSlug, readServerSlug);
}
