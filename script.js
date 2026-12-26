/**
 * G Square Momentum — Interactive Landing Page Behavior
 * Handles: mobile menu, plot pre-selection, location category filtering,
 * gallery/master-plan lightbox modal, WhatsApp message enrichment, and lead form submission.
 */

(function (window, document) {
  'use strict';

  const WHATSAPP_NUMBER = '919876543210';
  const LEAD_STORAGE_KEY = 'gsquare_momentum_leads';
  // Optional CRM / Webhook endpoint (leave empty for client-side demo / interview review)
  const CRM_WEBHOOK_URL = '';

  function initMobileMenu() {
    const toggle = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileNav');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', function () {
      const isOpen = !drawer.hasAttribute('hidden');
      if (isOpen) {
        drawer.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      } else {
        drawer.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function initPlotPreselect() {
    const plotSelect = document.getElementById('leadPlot');
    const enquireSection = document.getElementById('enquire');
    const nameInput = document.getElementById('leadName');

    document.querySelectorAll('.js-select-plot').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const chosenPlot = btn.getAttribute('data-plot');
        if (plotSelect && chosenPlot) {
          plotSelect.value = chosenPlot;
        }
        if (enquireSection) {
          enquireSection.scrollIntoView({ behavior: 'smooth' });
        }
        if (nameInput) {
          setTimeout(function () {
            nameInput.focus({ preventScroll: true });
          }, 450);
        }
      });
    });
  }

  function initLocationFilter() {
    const tabs = document.querySelectorAll('[data-loc-filter]');
    const items = document.querySelectorAll('[data-loc-cat]');
    if (!tabs.length || !items.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const filter = tab.getAttribute('data-loc-filter');

        tabs.forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');

        items.forEach(function (item) {
          const cat = item.getAttribute('data-loc-cat');
          if (filter === 'all' || cat === filter) {
            item.removeAttribute('hidden');
          } else {
            item.setAttribute('hidden', '');
          }
        });
      });
    });
  }

  function initGalleryCarousel() {
    const track = document.getElementById('galleryGrid');
    const dotsWrap = document.getElementById('galleryDots');
    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');
    if (!track || !dotsWrap) return;

    const cards = Array.from(track.querySelectorAll('.gallery-card'));
    if (!cards.length) return;

    dotsWrap.innerHTML = '';
    const dots = cards.map(function (_, idx) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gallery-dot' + (idx === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', 'Go to slide ' + (idx + 1));
      dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      dot.addEventListener('click', function () {
        scrollToCard(idx);
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function getStepWidth() {
      const card = cards[0];
      const gap = parseFloat(window.getComputedStyle(track).gap || '16');
      return card.getBoundingClientRect().width + gap;
    }

    function setActiveDot(index) {
      dots.forEach(function (dot, i) {
        const active = i === index;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function scrollToCard(index) {
      const clamped = Math.max(0, Math.min(cards.length - 1, index));
      track.scrollTo({
        left: clamped * getStepWidth(),
        behavior: 'smooth'
      });
      setActiveDot(clamped);
    }

    let scrollTimer;
    track.addEventListener('scroll', function () {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        const step = getStepWidth();
        const activeIdx = step > 0 ? Math.round(track.scrollLeft / step) : 0;
        setActiveDot(Math.max(0, Math.min(cards.length - 1, activeIdx)));
      }, 60);
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        const step = getStepWidth();
        const current = step > 0 ? Math.round(track.scrollLeft / step) : 0;
        scrollToCard(current <= 0 ? cards.length - 1 : current - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        const step = getStepWidth();
        const current = step > 0 ? Math.round(track.scrollLeft / step) : 0;
        scrollToCard(current >= cards.length - 1 ? 0 : current + 1);
      });
    }
  }

  function initLightboxModal() {
    const modal = document.getElementById('mediaModal');
    const modalBody = document.getElementById('modalBody');
    const modalCaption = document.getElementById('modalCaption');
    const modalNav = document.getElementById('modalNav');
    const closeBtn = document.getElementById('modalClose');
    const prevBtn = document.getElementById('modalPrev');
    const nextBtn = document.getElementById('modalNext');

    const galleryCards = Array.from(document.querySelectorAll('[data-gallery-index]'));
    const masterPlanTriggers = [
      document.getElementById('openMasterPlanBtn'),
      document.getElementById('viewMasterPlanBtn')
    ].filter(Boolean);

    if (!modal || !modalBody || !modalCaption) return;

    let activeIndex = 0;

    function openModalWithMedia(mediaEl, caption, showNav) {
      modalBody.innerHTML = '';
      if (mediaEl) {
        modalBody.appendChild(mediaEl.cloneNode(true));
      }
      modalCaption.textContent = caption || '';
      if (modalNav) {
        modalNav.style.display = showNav ? 'flex' : 'none';
      }
      modal.removeAttribute('hidden');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function openGalleryIndex(index) {
      activeIndex = (index + galleryCards.length) % galleryCards.length;
      const card = galleryCards[activeIndex];
      const media = card.querySelector('img, svg');
      const caption = card.getAttribute('data-caption');
      openModalWithMedia(media, caption, true);
    }

    function closeModal() {
      modal.setAttribute('hidden', '');
      document.body.style.overflow = '';
    }

    galleryCards.forEach(function (card, idx) {
      card.addEventListener('click', function () {
        openGalleryIndex(idx);
      });
    });

    masterPlanTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const previewBtn = document.getElementById('openMasterPlanBtn');
        const media = previewBtn ? previewBtn.querySelector('img, svg') : null;
        openModalWithMedia(media, 'G Square Momentum — Master Plan Layout (16 Acres, Kasar Amboli, Pune)', false);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        openGalleryIndex(activeIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        openGalleryIndex(activeIndex + 1);
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (modal.hasAttribute('hidden')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft' && modalNav && modalNav.style.display !== 'none') {
        openGalleryIndex(activeIndex - 1);
      }
      if (e.key === 'ArrowRight' && modalNav && modalNav.style.display !== 'none') {
        openGalleryIndex(activeIndex + 1);
      }
    });
  }

  function initLeadForm() {
    const form = document.getElementById('leadForm');
    const successBox = document.getElementById('formSuccess');
    const successSummary = document.getElementById('successSummary');
    const successWhatsapp = document.getElementById('successWhatsapp');
    const resetBtn = document.getElementById('resetFormBtn');
    if (!form) return;

    const nameInput = document.getElementById('leadName');
    const phoneInput = document.getElementById('leadPhone');
    const emailInput = document.getElementById('leadEmail');
    const plotSelect = document.getElementById('leadPlot');
    const consentInput = document.getElementById('leadConsent');
    const submitBtn = document.getElementById('submitBtn');

    const errName = document.getElementById('errName');
    const errPhone = document.getElementById('errPhone');
    const errEmail = document.getElementById('errEmail');
    const errConsent = document.getElementById('errConsent');

    // Enforce digits-only on mobile input
    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
      });
    }

    function clearErrors() {
      [nameInput, phoneInput, emailInput].forEach(function (el) {
        if (el) el.classList.remove('is-invalid');
      });
      [errName, errPhone, errEmail, errConsent].forEach(function (el) {
        if (el) el.textContent = '';
      });
    }

    function validate() {
      clearErrors();
      let valid = true;

      const nameVal = nameInput.value.trim();
      const phoneVal = phoneInput.value.trim();
      const emailVal = emailInput.value.trim();

      if (nameVal.length < 2) {
        errName.textContent = 'Please enter your full name.';
        nameInput.classList.add('is-invalid');
        valid = false;
      }

      if (!/^[6-9]\d{9}$/.test(phoneVal)) {
        errPhone.textContent = 'Enter a valid 10-digit Indian mobile number.';
        phoneInput.classList.add('is-invalid');
        valid = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        errEmail.textContent = 'Enter a valid email address.';
        emailInput.classList.add('is-invalid');
        valid = false;
      }

      if (!consentInput.checked) {
        errConsent.textContent = 'Please accept the communication consent to continue.';
        valid = false;
      }

      return valid;
    }

    async function persistLead(leadPayload) {
      // Save locally for QA / interview verification
      try {
        const existing = JSON.parse(window.localStorage.getItem(LEAD_STORAGE_KEY) || '[]');
        existing.push(leadPayload);
        window.localStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(existing));
      } catch (_) {
        // Ignore storage restrictions
      }

      if (CRM_WEBHOOK_URL) {
        await window.fetch(CRM_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(leadPayload)
        });
      }
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!validate()) return;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      const formData = new FormData(form);
      const attribution = window.GSquareTracking ? window.GSquareTracking.getAttribution() : {};

      const payload = Object.assign(
        {
          name: formData.get('name').trim(),
          mobile: formData.get('mobile').trim(),
          email: formData.get('email').trim(),
          plot_interest: formData.get('plot_interest'),
          submitted_at: new Date().toISOString()
        },
        attribution
      );

      try {
        await persistLead(payload);
      } catch (err) {
        console.warn('Lead webhook failed; stored locally:', err);
      }

      if (window.GSquareTracking) {
        window.GSquareTracking.trackEvent('generate_lead', {
          plot_interest: payload.plot_interest
        });
      }

      if (successSummary) {
        successSummary.textContent =
          'Thank you, ' +
          payload.name +
          '! Our advisor will contact +91 ' +
          payload.mobile +
          ' shortly with details for ' +
          payload.plot_interest +
          '.';
      }

      if (successWhatsapp) {
        const waText =
          'Hi, I just submitted an enquiry for G Square Momentum (Kasar Amboli, Pune).\n' +
          'Name: ' +
          payload.name +
          '\nPlot Interest: ' +
          payload.plot_interest +
          '\nSource: ' +
          (payload.utm_source || 'direct');
        successWhatsapp.href =
          'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(waText);
      }

      form.setAttribute('hidden', '');
      if (successBox) successBox.removeAttribute('hidden');

      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>Submit Enquiry</span><span aria-hidden="true">→</span>';
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        clearErrors();
        if (successBox) successBox.setAttribute('hidden', '');
        form.removeAttribute('hidden');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initPlotPreselect();
    initLocationFilter();
    initGalleryCarousel();
    initLightboxModal();
    initLeadForm();
  });
})(window, document);
