import copy from "../content/analytics.json";
import { isRelease } from "./build";
import { siteOrigin } from "./website";

const storageKey = "visose.analytics";
const lifetimeSeconds = 180 * 24 * 60 * 60;

// Keep honoring unexpired rejections saved by the earlier consent banner.
function readPreference(): boolean | null {
  try {
    if (!navigator.cookieEnabled) return null;
    const saved = localStorage.getItem(storageKey);
    if (!saved) return true;
    const { accepted, expires } = JSON.parse(saved);
    if (typeof accepted !== "boolean" || !Number.isFinite(expires)) return null;
    return accepted || expires <= Date.now();
  } catch {
    return null;
  }
}

function optOutValue() {
  const expires = Date.now() + lifetimeSeconds * 1000;
  return JSON.stringify({ accepted: false, expires });
}

// Storage can be readable but full. Check room for an opt-out before loading GA4.
function canSavePreference() {
  const key = storageKey + ".check";
  try {
    const value = optOutValue();
    localStorage.setItem(key, value);
    const saved = localStorage.getItem(key) === value;
    localStorage.removeItem(key);
    return saved;
  } catch {
    return false;
  }
}

function savePreference(enabled: boolean) {
  try {
    if (enabled) {
      if (!canSavePreference()) return false;
      localStorage.removeItem(storageKey);
    } else localStorage.setItem(storageKey, optOutValue());
    return readPreference() === enabled;
  } catch {
    return false;
  }
}

export function setupAnalytics() {
  const toggle = document.querySelector<HTMLInputElement>("#analytics-toggle");
  const status = document.getElementById("analytics-status");
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  const live =
    isRelease && location.origin === siteOrigin && window.top === window;
  const setTracking =
    live && canonical ? createTracker(new URL(canonical.href)) : undefined;
  if (!toggle && !setTracking) return;

  let writable: boolean | undefined;
  function refresh() {
    const preference = readPreference();
    if (preference) writable ??= canSavePreference();
    const enabled = writable === false ? null : preference;
    if (toggle) toggle.checked = enabled === true;
    if (status)
      status.textContent =
        enabled === null ? copy.unavailable : live ? "" : copy.preview;
    setTracking?.(enabled === true);
  }

  if (toggle) {
    toggle.addEventListener("change", () => {
      writable = savePreference(toggle.checked);
      refresh();
    });
    document.getElementById("analytics-controls")!.hidden = false;
  }
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) refresh();
  });
  window.addEventListener("pageshow", refresh);
  refresh();
}

const robotsPath = "/projects/robots";

function pageDetails(canonical: URL) {
  const robots =
    canonical.pathname === robotsPath ||
    (canonical.pathname === "/contact" &&
      new URLSearchParams(location.search).get("area") ===
        "Robots support or development");
  const source = /^https?:\/\//.test(document.referrer)
    ? new URL(document.referrer)
    : null;
  return {
    page_location: canonical.origin + canonical.pathname,
    page_referrer: source ? source.origin + "/" : "",
    content_group: robots ? "Robots" : "Consultancy",
  };
}

type AnalyticsEvent =
  | "page_view"
  | "email_click"
  | "discuss_project_click"
  | "robots_services_click"
  | "inquiry_start"
  | "inquiry_error"
  | "generate_lead";

function createTracker(canonical: URL) {
  const id = "G-0P4KTCKRFM";
  const disableKey = `ga-disable-${id}` as const;
  const google = window as Window & {
    dataLayer?: IArguments[];
    [disableKey]?: boolean;
  };
  const tag: (...args: unknown[]) => void = function () {
    (google.dataLayer ??= []).push(arguments);
  };
  const page = pageDetails(canonical);
  let loading: Promise<boolean> | undefined;
  let configured = false;

  function load() {
    tag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    return new Promise<boolean>((resolve) => {
      const script = document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.append(script);
    });
  }

  async function record(event: AnalyticsEvent) {
    if (google[disableKey]) return;
    loading ??= load();
    // A visitor may opt out while the script is loading.
    if (!(await loading) || google[disableKey] || !readPreference()) return;
    if (!configured) {
      tag("js", new Date());
      tag("config", id, {
        ...page,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_domain: "none",
        cookie_expires: lifetimeSeconds,
        cookie_update: false,
        cookie_flags: "SameSite=Lax;Secure",
      });
      configured = true;
    } else if (event === "page_view") return;
    tag("event", event, { ...page, send_to: id });
  }

  function trackClicks(selector: string, event: AnalyticsEvent) {
    for (const link of document.querySelectorAll(selector))
      link.addEventListener("click", () => record(event));
  }

  trackClicks('a[href^="mailto:"]', "email_click");
  trackClicks(
    'main a[href="/contact"], main a[href^="/contact?"]',
    "discuss_project_click",
  );
  if (canonical.pathname === robotsPath)
    trackClicks('a[href^="/services"]', "robots_services_click");

  const form = document.getElementById("contact-form");
  if (form) {
    const start = () => record("inquiry_start");
    const watch = () => form.addEventListener("input", start, { once: true });
    watch();
    form.addEventListener("reset", watch);
    form.addEventListener("contact:failed", () => record("inquiry_error"));
    form.addEventListener("contact:accepted", () => record("generate_lead"));
  }

  return (enabled: boolean) => {
    const disabled = !enabled;
    if (google[disableKey] === disabled) return;
    google[disableKey] = disabled;
    if (enabled) return void record("page_view");
    for (const name of ["_ga", "_ga_" + id.slice(2)]) {
      const expired = name + "=; Path=/; Max-Age=0";
      document.cookie = expired;
      document.cookie = expired + "; Domain=" + canonical.hostname;
    }
  };
}
