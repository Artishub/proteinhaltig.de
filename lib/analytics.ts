declare global {
  interface Window {
    gtag?: (command: "event", name: string, params?: Record<string, string | number | boolean>) => void;
  }
}

// Emits a GA4 event only when gtag was loaded after cookie consent.
export function trackEvent(name: string, params?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
