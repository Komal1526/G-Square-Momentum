/**
 * G Square Momentum — Analytics, Conversion & UTM Attribution Module
 * Ready for: Google Tag Manager (GTM), Google Analytics 4 (GA4),
 * Google Ads Conversion Tracking, and Meta Pixel.
 *
 * Replace the placeholder IDs in TRACKING_CONFIG before production launch.
 */

(function (window, document) {
  'use strict';

  const TRACKING_CONFIG = {
    gtmId: 'GTM-XXXXXXX',           // Replace with live GTM container ID
    ga4MeasurementId: 'G-XXXXXXXXXX', // Replace with live GA4 Measurement ID
    googleAdsSendTo: 'AW-XXXXXXXXXX/XXXXXXXXXXX', // Replace with Google Ads conversion label
    metaPixelId: '000000000000000', // Replace with live Meta Pixel ID
    enableConsoleDebug: true        // Logs structured events to console for QA / interview demo
  };

  const UTM_KEYS = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'gclid',
    'fbclid'
  ];

  const STORAGE_KEY = 'gsquare_momentum_attribution';

  // Ensure global dataLayer exists for GTM
  window.dataLayer = window.dataLayer || [];

  function isConfigured(id) {
    return Boolean(id) && !/X{4,}|0{6,}/.test(id);
  }

  function logDebug(label, payload) {
    if (TRACKING_CONFIG.enableConsoleDebug && window.console) {
      console.info(`[Tracking] ${label}`, payload);
    }
  }

  /**
   * Initialize GTM, GA4, and Meta Pixel safely only when live IDs are provided.
   * Prevents 404/invalid-ID console noise in staging/interview evaluation.
   */
  function initVendorScripts() {
    if (isConfigured(TRACKING_CONFIG.gtmId)) {
      (function (w, d, s, l, i) {
        w[l] = w[l] || [];
        w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
        const f = d.getElementsByTagName(s)[0];
        const j = d.createElement(s);
        const dl = l !== 'dataLayer' ? '&l=' + l : '';
        j.async = true;
        j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
        f.parentNode.insertBefore(j, f);
      })(window, document, 'script', 'dataLayer', TRACKING_CONFIG.gtmId);
    }

    if (isConfigured(TRACKING_CONFIG.ga4MeasurementId)) {
      const gtagScript = document.createElement('script');
      gtagScript.async = true;
      gtagScript.src =
        'https://www.googletagmanager.com/gtag/js?id=' +
        encodeURIComponent(TRACKING_CONFIG.ga4MeasurementId);
      document.head.appendChild(gtagScript);

      window.gtag =
        window.gtag ||
        function () {
          window.dataLayer.push(arguments);
        };
      window.gtag('js', new Date());
      window.gtag('config', TRACKING_CONFIG.ga4MeasurementId);
    }

    if (isConfigured(TRACKING_CONFIG.metaPixelId)) {
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', TRACKING_CONFIG.metaPixelId);
      window.fbq('track', 'PageView');
    }
  }

  /**
   * Capture UTM parameters & ad click IDs from URL and persist in sessionStorage.
   */
  function captureAttribution() {
    const params = new URLSearchParams(window.location.search);
    let stored = {};

    try {
      stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || '{}');
    } catch (_) {
      stored = {};
    }

    const captured = Object.assign({}, stored);
    let hasNewParams = false;

    UTM_KEYS.forEach(function (key) {
      const val = params.get(key);
      if (val) {
        captured[key] = val.trim();
        hasNewParams = true;
      }
    });

    if (!captured.landing_page) {
      captured.landing_page = window.location.pathname + window.location.search;
    }
    if (!captured.referrer && document.referrer) {
      captured.referrer = document.referrer;
    }
    if (!captured.utm_source) {
      captured.utm_source = 'direct';
    }
    if (!captured.utm_medium) {
      captured.utm_medium = 'none';
    }

    if (hasNewParams || !stored.landing_page) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(captured));
      } catch (_) {
        // Ignore storage errors in restricted browsing modes
      }
    }

    return captured;
  }

  /**
   * Populate hidden UTM inputs inside all enquiry forms on the page.
   */
  function populateFormAttribution(attribution) {
    const forms = document.querySelectorAll('form[data-lead-form]');
    forms.forEach(function (form) {
      UTM_KEYS.concat(['landing_page', 'referrer']).forEach(function (key) {
        const input = form.querySelector('input[name="' + key + '"]');
        if (input) {
          input.value = attribution[key] || '';
        }
      });
    });
  }

  /**
   * Push unified event across GTM dataLayer, GA4 gtag, Meta Pixel, and Google Ads.
   */
  function trackEvent(eventName, details) {
    const attribution = captureAttribution();
    const payload = Object.assign(
      {
        event: eventName,
        project_name: 'G Square Momentum',
        project_location: 'Kasar Amboli, Pune',
        timestamp: new Date().toISOString()
      },
      attribution,
      details || {}
    );

    window.dataLayer.push(payload);
    logDebug(eventName, payload);

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }

    if (eventName === 'generate_lead') {
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', {
          content_name: 'G Square Momentum',
          content_category: payload.plot_interest || 'Villa Plots',
          city: 'Pune'
        });
      }
      if (typeof window.gtag === 'function' && isConfigured(TRACKING_CONFIG.googleAdsSendTo)) {
        window.gtag('event', 'conversion', {
          send_to: TRACKING_CONFIG.googleAdsSendTo,
          value: 1.0,
          currency: 'INR'
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initVendorScripts();
    const attribution = captureAttribution();
    populateFormAttribution(attribution);
    logDebug('attribution_initialized', attribution);

    // Track declarative click events (WhatsApp, Call, CTAs, Master Plan)
    document.querySelectorAll('[data-track]').forEach(function (el) {
      el.addEventListener('click', function () {
        const eventType = el.getAttribute('data-track');
        const label = el.getAttribute('data-track-label') || el.textContent.trim();
        trackEvent(eventType, { interaction_label: label });
      });
    });
  });

  window.GSquareTracking = {
    config: TRACKING_CONFIG,
    getAttribution: captureAttribution,
    trackEvent: trackEvent
  };
})(window, document);
