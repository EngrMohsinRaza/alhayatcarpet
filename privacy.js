// Local preferences and opt-in measurement. No remote tag is embedded in the main document.
(() => {
  "use strict";
  const key = "ahcf.analytics.v1";
  const day = 86400000;
  const lifetime = 180 * day;
  const stream = "G-3FT35QY4K6";
  const homepage = "https://hayat-carpet.com/";
  const production = ["https://hayat-carpet.com", "https://www.hayat-carpet.com"].includes(location.origin);
  const prompt = document.getElementById("analytics-choice");
  const settings = document.getElementById("privacy-settings");
  const opener = document.getElementById("privacy-open");
  const more = document.getElementById("privacy-more");
  const notice = document.getElementById("privacy-result");
  const status = document.getElementById("analytics-state");
  const description = document.querySelector('meta[name="description"]');
  const defaultDescription = description.content;
  const root = document.documentElement;
  const t = (english, arabic) => root.lang === "ar" ? arabic : english;
  let current = null;
  let memoryOnly = false;
  let expiryTimer, messageTimer, frame, send;
  let previousFocus;

  // Never run the tag on a preview, on arbitrary URLs or on visits carrying search terms.
  function safePage() {
    if (!production || location.search || !["/", "/index.html"].includes(location.pathname)) return false;
    const fragments = ["", "#top", "#main", "#spaces", "#story", "#work", "#partners",
      "#contact", "#kashta", "#expertise", "#inspiration"];
    return fragments.includes(location.hash);
  }

  function readPreference() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (!value) return null;
      if (["allow", "deny"].includes(value.choice) && Number.isSafeInteger(value.expires)
          && value.expires > Date.now() && value.expires <= Date.now() + lifetime) return value;
      localStorage.removeItem(key);
    } catch { /* Storage may be unavailable. Start with no consent. */ }
    return null;
  }

  function consented() {
    return current?.choice === "allow" && current.expires > Date.now()
      && !memoryOnly && safePage() && readPreference()?.choice === "allow";
  }

  function removeCookies() {
    if (!production) return;
    try {
      // Delete only the host-only analytics cookies for this implementation.
      for (const pair of document.cookie.split(";")) {
        const name = pair.split("=")[0].trim();
        if (/^ahcf_+[a-zA-Z0-9_-]+$/.test(name)) {
          document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax; Secure";
        }
      }
    } catch { /* Some browsers block all cookie access. */ }
  }

  function stop(clear) {
    send = null;
    if (frame) {
      const context = frame.contentWindow;
      if (context) context["ga-disable-" + stream] = true;
      frame.remove();
      frame = null;
    }
    if (clear) removeCookies();
  }

  // No form, gallery or visitor links exist in the measurement document.
  // Load the external library only into this fresh, no-referrer context after opt-in.
  function start() {
    if (frame || !consented()) return;
    const box = document.createElement("iframe");
    frame = box;
    box.hidden = true;
    box.tabIndex = -1;
    box.title = "Analytics";
    box.setAttribute("aria-hidden", "true");
    box.referrerPolicy = "no-referrer";
    box.addEventListener("load", () => {
      if (box !== frame || !consented()) return;
      const w = box.contentWindow;
      if (!w || !["/analytics-context", "/analytics-context.html"].includes(w.location.pathname)
          || w.location.search || w.location.hash || !w.document.body.hasAttribute("data-measurement")
          || w.document.querySelector("a, form, input, textarea, select, [contenteditable]")) {
        stop(false);
        return;
      }
      w.dataLayer = [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      const tag = w.gtag;
      tag("consent", "default", {
        analytics_storage: "denied", ad_storage: "denied",
        ad_user_data: "denied", ad_personalization: "denied",
        personalization_storage: "denied"
      });
      tag("set", "ads_data_redaction", true);
      tag("set", "url_passthrough", false);
      tag("consent", "update", {analytics_storage: "granted"});
      tag("js", new Date());
      const fixedPage = {
        page_location: homepage,
        page_title: "Al Hayat Carpet Factory",
        page_referrer: "",
        ignore_referrer: true
      };
      tag("config", stream, {
        ...fixedPage,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        allow_enhanced_conversions: false,
        cookie_prefix: "ahcf",
        cookie_domain: "none",
        cookie_path: "/",
        cookie_flags: "SameSite=Lax;Secure",
        cookie_expires: 90 * 86400,
        cookie_update: false
      });
      send = (eventName, category) => {
        if (frame !== box || !consented()) return;
        const params = {...fixedPage, send_to: stream};
        if (category) params.action_category = category;
        tag("event", eventName, params);
      };
      send("page_view");
      const script = w.document.createElement("script");
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + stream;
      script.addEventListener("error", () => {
        if (frame === box) stop(false);
      });
      w.document.head.appendChild(script);
    }, {once: true});
    box.src = "/analytics-context.html";
    document.body.appendChild(box);
  }

  // Fixed categories only. No labels, URLs, form fields or user text are passed to the tag.
  const actions = [
    ["address a:first-of-type", "contact_click", "phone"],
    ["address a:last-of-type", "contact_click", "email"],
    ["#view-enquire", "enquiry_click", "design_request"],
    ["#copy", "enquiry_click", "copy_draft"],
    ['#brief button[type="submit"]', "enquiry_click", "open_draft"],
    ['a[href="#contact"]', "contact_click", "contact_section"],
    ['[data-gallery="kashta"],.thumbs button,.pair button:last-child', "product_interest", "kashta"],
    ['[data-gallery="hotel"]', "product_interest", "hospitality"],
    ['[data-gallery="mosque"]', "product_interest", "mosque"],
    ['[data-gallery="home"]', "product_interest", "home"],
    ["#hero-expand", "product_interest", "featured"],
    [".accordion summary", "product_interest", "services"]
  ];
  document.addEventListener("click", (e) => {
    if (!send || !e.isTrusted || !(e.target instanceof Element)) return;
    for (const [selector, eventName, category] of actions) {
      if (e.target.closest(selector)) {
        send(eventName, category);
        return;
      }
    }
  }, true);

  function refreshText() {
    const allowed = current?.choice === "allow";
    description.lang = root.lang;
    description.content = t(defaultDescription, description.dataset.descriptionAr);
    status.textContent = allowed
      ? t("Analytics allowed on this browser.", "سمحت بالتحليلات في هذا المتصفح.")
      : t("Analytics are off.", "التحليلات متوقفة.");
    if (!production) status.textContent += t(" Preview only. No data is sent to Google.", " هذه معاينة فقط. لا تُرسل بيانات إلى Google.");
    const withdraw = settings.querySelector('[data-choice="deny"]');
    withdraw.textContent = allowed
      ? t("Withdraw consent", "سحب الموافقة")
      : t("Reject analytics", "رفض التحليلات");
    settings.querySelector('[data-choice="allow"]').hidden = allowed;
  }

  function apply(value) {
    current = value;
    clearTimeout(expiryTimer);
    prompt.hidden = Boolean(value);
    refreshText();
    if (value?.choice === "allow" && !memoryOnly) {
      if (safePage()) start();
      else stop(false);
    } else stop(true);
    if (value) {
      expiryTimer = setTimeout(() => {
        if (value !== current) return;
        if (value.expires <= Date.now()) apply(null);
        else apply(memoryOnly ? value : readPreference());
      }, Math.max(1, Math.min(day, value.expires - Date.now())));
    }
  }

  function choose(choice) {
    const next = {choice, expires: Date.now() + lifetime};
    memoryOnly = false;
    try {
      localStorage.setItem(key, JSON.stringify(next));
      if (readPreference()?.choice !== choice) throw new Error();
    } catch {
      memoryOnly = true;
      next.choice = "deny";
      try { localStorage.removeItem(key); } catch {}
    }
    if (settings.open) settings.close();
    const atFooter = previousFocus === opener && opener === document.activeElement;
    apply(next);
    if (!atFooter && document.activeElement === document.body) {
      document.getElementById("language").focus({preventScroll:true});
    }
    clearTimeout(messageTimer);
    notice.textContent = memoryOnly
      ? t("Unable to save your choice. Analytics are off for this visit.", "تعذّر حفظ اختيارك. التحليلات متوقفة لهذه الزيارة.")
      : status.textContent;
    messageTimer = setTimeout(() => { notice.textContent = ""; }, 3600);
  }

  for (const control of [opener, more]) {
    control.addEventListener("click", () => {
      previousFocus = control;
      refreshText();
      settings.showModal();
    });
  }
  settings.addEventListener("close", () => {
    if (previousFocus && !previousFocus.closest("[hidden]")) previousFocus.focus({preventScroll:true});
    previousFocus = null;
  });
  document.getElementById("privacy-close").addEventListener("click", () => settings.close());
  for (const button of document.querySelectorAll("[data-choice]")) {
    button.addEventListener("click", () => choose(button.dataset.choice));
  }
  new MutationObserver(() => {
    refreshText();
    notice.textContent = "";
  }).observe(root, {attributes:true, attributeFilter:["lang"]});
  function sync() {
    apply(memoryOnly ? current : readPreference());
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== null && e.key !== key) return;
    memoryOnly = false;
    sync();
  });
  window.addEventListener("pageshow", sync);
  window.addEventListener("pagehide", () => stop(false));
  window.addEventListener("hashchange", sync);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") sync();
  });
  opener.hidden = false;
  sync();
})();
