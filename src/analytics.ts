/**
 * Self-hosted Umami analytics (https://stats.fhrzz.me).
 *
 * The website ID is public by design: it appears in the page source of every
 * site that uses Umami. Leave it empty to build without analytics.
 * VITE_UMAMI_WEBSITE_ID / VITE_UMAMI_HOST override these at build time.
 */
const WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID ?? "";
const HOST = import.meta.env.VITE_UMAMI_HOST ?? "https://stats.fhrzz.me";

export function installAnalytics(): void {
  if (!WEBSITE_ID || import.meta.env.DEV) return;
  const script = document.createElement("script");
  script.defer = true;
  script.src = `${HOST}/script.js`;
  script.dataset.websiteId = WEBSITE_ID;
  script.dataset.hostUrl = HOST;
  // Only count visits on the real domain, never local previews.
  script.dataset.domains = "fhrzz.me,www.fhrzz.me";
  // Respect the browser's Do Not Track setting.
  script.dataset.doNotTrack = "true";
  document.head.appendChild(script);
}
