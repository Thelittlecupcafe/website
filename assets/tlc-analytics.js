// The Little Cup Cafe — main website GA4 (basic consent mode).
// No tag, cookies or event queue for visitors who have not opted in.
(function () {
  'use strict';
  if (window.tlcAnalytics || !/^https?:$/.test(window.location.protocol)) return;
  const ID = 'G-FVVNEDF9KV';
  const PREF = 'tlc_main_analytics_consent_v1';
  const DISABLE = 'ga-disable-' + ID;
  const COOKIE_PREFIX = 'tlc_main';
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  const granted = { ...denied, analytics_storage: 'granted' };
  const categories = new Set(['Home', 'Featured', 'Savoury Catering', 'Brownies & Blondies', 'Sweet Tray Bakes', 'Cookies', 'Tarts', 'Cupcakes', 'Cake Favourites', 'Custom Cakes', 'Cheesecakes', 'Gluten Friendly', 'Vegan Bakes', 'Dessert Cups', 'Boozy Bakes']);
  const enquiryEvents = { custom_cake: 'custom_cake_enquiry_submitted', catering: 'catering_enquiry_submitted', other: 'general_enquiry_submitted' };
  const completedEvents = new Set(['order_submitted', 'wholesale_enquiry_submitted', ...Object.values(enquiryEvents)]);
  let preference = null;
  let initialized = false;
  let pageViewSent = false;
  window[DISABLE] = true;

  // Only fixed website paths and allowlisted campaign source/medium values are
  // sent, never arbitrary URL queries, fragments, referral paths or form text.
  const url = new URL(window.location.href);
  const knownPaths = Object.freeze({
  "/": "/",
  "/index.html": "/",
  "/summer.html": "/summer.html",
  "/autumn.html": "/autumn.html",
  "/winter.html": "/winter.html",
  "/spring.html": "/spring.html",
  "/christmas.html": "/christmas.html",
  "/valentines-day.html": "/valentines-day.html",
  "/easter.html": "/easter.html",
  "/mothers-day.html": "/mothers-day.html",
  "/fathers-day.html": "/fathers-day.html",
  "/catering": "/catering/",
  "/catering/": "/catering/",
  "/catering/index.html": "/catering/",
  "/custom-cakes": "/custom-cakes/",
  "/custom-cakes/": "/custom-cakes/",
  "/custom-cakes/index.html": "/custom-cakes/",
  "/corporate-catering": "/corporate-catering/",
  "/corporate-catering/": "/corporate-catering/",
  "/corporate-catering/index.html": "/corporate-catering/",
  "/wholesale": "/wholesale/",
  "/wholesale/": "/wholesale/",
  "/wholesale/index.html": "/wholesale/",
  "/funeral-catering": "/funeral-catering/",
  "/funeral-catering/": "/funeral-catering/",
  "/funeral-catering/index.html": "/funeral-catering/",
  "/high-tea-desserts": "/high-tea-desserts/",
  "/high-tea-desserts/": "/high-tea-desserts/",
  "/high-tea-desserts/index.html": "/high-tea-desserts/",
  "/club-sporting-catering": "/club-sporting-catering/",
  "/club-sporting-catering/": "/club-sporting-catering/",
  "/club-sporting-catering/index.html": "/club-sporting-catering/"
});
  function safePath(path) { return Object.prototype.hasOwnProperty.call(knownPaths, path) ? knownPaths[path] : '/'; }
  const locationForGA = new URL(safePath(url.pathname), url.origin);
  const sources = new Set(['google', 'bing', 'yahoo', 'duckduckgo', 'facebook', 'instagram', 'pinterest', 'tiktok', 'youtube', 'meta', 'newsletter', 'email', 'linkedin', 'reddit', 'chatgpt', 'direct']);
  const mediums = new Set(['organic', 'cpc', 'ppc', 'paid', 'paid_search', 'paid_social', 'social', 'social_media', 'email', 'referral', 'display', 'affiliate', 'newsletter']);
  const source = (url.searchParams.get('utm_source') || '').toLowerCase();
  const medium = (url.searchParams.get('utm_medium') || '').toLowerCase();
  if (sources.has(source)) locationForGA.searchParams.set('utm_source', source);
  if (mediums.has(medium)) locationForGA.searchParams.set('utm_medium', medium);
  if (!locationForGA.searchParams.has('utm_source') && ['gclid', 'gbraid', 'wbraid'].some(key => url.searchParams.has(key))) {
    locationForGA.searchParams.set('utm_source', 'google');
    if (!locationForGA.searchParams.has('utm_medium')) locationForGA.searchParams.set('utm_medium', 'cpc');
  }
  let safeReferrer = '';
  try {
    const referrer = new URL(document.referrer);
    if (referrer.protocol === 'http:' || referrer.protocol === 'https:') safeReferrer = referrer.origin + (referrer.origin === url.origin ? safePath(referrer.pathname) : '/');
  } catch (_) {}
  const titles = Object.freeze({
  "/": "Catering & Custom Cakes Wagga Wagga | The Little Cup Café",
  "/catering/": "Sweet & Savoury Catering Wagga Wagga | The Little Cup Café",
  "/custom-cakes/": "Custom Cakes & Cupcakes Wagga Wagga | The Little Cup Café",
  "/corporate-catering/": "Corporate & Office Catering Wagga Wagga | The Little Cup Café",
  "/wholesale/": "Wholesale Baking Wagga Wagga | The Little Cup Café",
  "/funeral-catering/": "Funeral & Memorial Catering Wagga Wagga | The Little Cup Café",
  "/high-tea-desserts/": "High Tea & Dessert Catering Wagga Wagga | The Little Cup Café",
  "/club-sporting-catering/": "Club & Sporting Event Catering Wagga Wagga | The Little Cup Café",
  "/summer.html": "Catering & Custom Cakes Wagga Wagga | The Little Cup Café",
  "/autumn.html": "Catering & Custom Cakes Wagga Wagga | The Little Cup Café",
  "/winter.html": "Catering & Custom Cakes Wagga Wagga | The Little Cup Café",
  "/spring.html": "Catering & Custom Cakes Wagga Wagga | The Little Cup Café",
  "/christmas.html": "Christmas Catering & Baking Wagga Wagga | The Little Cup Café",
  "/valentines-day.html": "Valentine’s Day Cakes & Sweet Gifts Wagga Wagga | The Little Cup Café",
  "/easter.html": "Easter Catering & Bakes Wagga Wagga | The Little Cup Café",
  "/mothers-day.html": "Mother’s Day Cakes & High Tea Wagga Wagga | The Little Cup Café",
  "/fathers-day.html": "Father’s Day Catering & Sweet Treats Wagga Wagga | The Little Cup Café"
});
  const menuNames = new Set(['summer','autumn','winter','spring','christmas','easter','mothers-day','fathers-day','valentines-day']);
  const normalizedPath = safePath(url.pathname);
  const menuName = normalizedPath === '/' ? window.TLC_SEASON?.name : normalizedPath.slice(1).replace(/\.html$/, '');
  const page = { page_location: locationForGA.href, page_referrer: safeReferrer, page_title: titles[normalizedPath] || titles['/'],
    ...(menuNames.has(menuName) ? { menu_occasion: menuName } : {}) };

  function getSavedPreference() {
    try {
      const value = localStorage.getItem(PREF);
      return value === 'granted' || value === 'denied' ? value : null;
    } catch (_) { return null; }
  }

  function clearAnalyticsCookies() {
    try {
      for (const entry of document.cookie.split(';')) {
        const name = entry.split('=')[0].trim();
        if (name !== COOKIE_PREFIX + '_ga' && !name.startsWith(COOKIE_PREFIX + '_ga_')) continue;
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + window.location.hostname;
      }
    } catch (_) {}
  }

  function event(name, params) {
    if (preference !== 'granted' || !initialized || window[DISABLE]) return;
    try {
      window.gtag('event', name, { ...page, ...params, send_to: ID });
    } catch (_) { /* Analytics must not interfere with the website. */ }
  }

  function enable() {
    window[DISABLE] = false;
    if (!initialized) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', denied);
      window.gtag('consent', 'update', granted);
      window.gtag('set', page);
      window.gtag('js', new Date());
      window.gtag('config', ID, {
        ...page,
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_prefix: COOKIE_PREFIX,
        cookie_domain: window.location.hostname
      });
      initialized = true;
      if (!document.getElementById('tlc-ga4-tag') && !Array.from(document.scripts).some(script => script.src && script.src.includes('googletagmanager.com/gtag/js') && script.src.includes(ID))) {
        const tag = document.createElement('script');
        tag.id = 'tlc-ga4-tag';
        tag.async = true;
        tag.referrerPolicy = 'no-referrer';
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
        document.head.appendChild(tag);
      }
    } else {
      window.gtag('consent', 'update', granted);
    }
    if (!pageViewSent) {
      pageViewSent = true;
      event('page_view', {});
    }
  }

  function applyPreference(value) {
    preference = value;
    if (value === 'granted') {
      enable();
    } else {
      window[DISABLE] = true;
      if (initialized) window.gtag('consent', 'update', denied);
      clearAnalyticsCookies();
    }
  }

  function setPreference(value) {
    if (value !== 'granted' && value !== 'denied') return;
    try { localStorage.setItem(PREF, value); } catch (_) {}
    applyPreference(value);
    const panel = document.getElementById('tlc-cookie-panel');
    if (panel) panel.hidden = true;
    const settings = document.getElementById('tlc-cookie-settings');
    if (settings) settings.focus({ preventScroll: true });
  }

  window.tlcAnalytics = Object.freeze({
    category(category) {
      if (categories.has(category) && category !== 'Home') event('product_category_view', { product_category: category });
    },
    addToOrder(category, quantity) {
      if (categories.has(category) && Number.isInteger(quantity) && quantity > 0) {
        event('add_to_order', { product_category: category, quantity });
      }
    },
    submission(name) {
      if (completedEvents.has(name)) event(name, {});
    },
    enquirySubmission(type) {
      if (Object.prototype.hasOwnProperty.call(enquiryEvents, type)) event(enquiryEvents[type], {});
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    const panel = document.getElementById('tlc-cookie-panel');
    const settings = document.getElementById('tlc-cookie-settings');
    const accept = document.getElementById('tlc-cookie-accept');
    const decline = document.getElementById('tlc-cookie-decline');
    if (panel && settings && accept && decline) {
      panel.hidden = preference !== null;
      settings.addEventListener('click', function () { panel.hidden = false; accept.focus({ preventScroll: true }); });
      accept.addEventListener('click', function () { setPreference('granted'); });
      decline.addEventListener('click', function () { setPreference('denied'); });
    }
    // A single delegated listener handles actual public link clicks without
    // transmitting the href, contact details, or link text.
    document.addEventListener('click', function (e) {
      const anchor = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!anchor || anchor.closest('#admin')) return;
      const href = anchor.getAttribute('href') || '';
      const publicCatalogues = {"/catalogues/The-Little-Cup-Cafe-Catering-and-Workplace-Catering-Guide-2027.pdf": "workplace", "/catalogues/The-Little-Cup-Cafe-Funeral-and-Memorial-Catering-2027.pdf": "funeral"};
      if (Object.prototype.hasOwnProperty.call(publicCatalogues, href)) { event('catalogue_download', { catalogue: publicCatalogues[href] }); return; }
      if (/^tel:/i.test(href)) { event('phone_click', {}); return; }
      if (/^mailto:/i.test(href)) { event('email_click', {}); return; }
      try {
        const link = new URL(href, window.location.origin);
        if (link.protocol !== 'https:' && link.protocol !== 'http:') return;
        const host = link.hostname.toLowerCase().replace(/^www\./, '');
        const platforms = { 'facebook.com': 'facebook', 'fb.com': 'facebook', 'instagram.com': 'instagram', 'pinterest.com': 'pinterest', 'pinterest.com.au': 'pinterest', 'tiktok.com': 'tiktok', 'youtube.com': 'youtube', 'youtu.be': 'youtube', 'linkedin.com': 'linkedin' };
        if (Object.prototype.hasOwnProperty.call(platforms, host)) event('social_click', { platform: platforms[host] });
      } catch (_) {}
    }, true);
  });

  window.addEventListener('storage', function (e) {
    if (e.key !== PREF && e.key !== null) return;
    const value = getSavedPreference();
    if (value === preference) return;
    applyPreference(value);
    const panel = document.getElementById('tlc-cookie-panel');
    if (panel) panel.hidden = value !== null;
  });

  applyPreference(getSavedPreference());
})();
