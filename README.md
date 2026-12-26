# G Square Momentum — Web Developer Assignment

Responsive, fast-loading, SEO-friendly, and conversion-tracking-ready landing page for **G Square Momentum | Kasar Amboli, Pune**.

## Folder Structure

- `index.html` — Semantic HTML5 landing page with Open Graph tags, JSON-LD `RealEstateListing` schema, GTM noscript fallback, and accessible sections.
- `styles.css` — Mobile-first responsive CSS design system aligned with G Square branding (`#0B2545` navy, `#0077C8` blue).
- `script.js` — Mobile drawer, plot pre-selection, location category tabs, gallery/master-plan lightbox modal, click-to-call/WhatsApp enrichment, and validated lead form submission.
- `tracking.js` — Ready-to-activate **GTM**, **GA4**, **Google Ads Conversion**, **Meta Pixel**, and **UTM / GCLID / FBCLID** session attribution.
- `robots.txt` & `sitemap.xml` — Search engine crawl and indexing metadata.

## Implemented Assignment Requirements

1. **Hero Section**: Project headline (*Your Land. Your Legacy.*), architectural banner visual, key highlights strip (`16 Acres`, `220 Plots`, `1,200+ Sq. Ft.`, `Ready for Construction`), and primary Enquiry + WhatsApp CTAs.
2. **Project Details**:
   - **Project Overview**: Highlights 220 residential villa plots, well-planned blacktop roads, 24×7 CCTV surveillance, 1-year free maintenance, and Paud Road connectivity.
   - **Plot Configurations**: 3 plot tiers (`1,200–1,450 Sq. Ft.`, `1,500–1,950 Sq. Ft.`, `2,000+ Sq. Ft.`) with one-click form pre-fill.
   - **Amenities**: 8 unified icon cards.
   - **Location Advantages**: Filterable proximity cards (`All`, `Education`, `Connectivity`, `Care & Hubs`) + connectivity map (`Paud Road`, `Pirangut`, `Hinjewadi`).
3. **Gallery & Master Plan**: Interactive lightbox modal with keyboard (`Esc`, `←`, `→`) and button navigation.
4. **Lead Form & Integrations**:
   - Name, 10-digit Indian mobile validation, Email ID, plot preference, and consent checkbox.
   - Click-to-call (`tel:+919876543210`), contextual WhatsApp links (`wa.me`), and sticky mobile bottom action bar.
5. **Tracking & UTM Readiness (`tracking.js`)**:
   - Captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, and `fbclid` into `sessionStorage` and hidden form inputs.
   - Pushes `generate_lead`, `whatsapp_click`, `phone_click`, `cta_click`, and `master_plan_view` events to `window.dataLayer`.

## Quick Verification for Demo / Interview

1. Open `index.html` in a browser with query params, e.g.:
   `index.html?utm_source=google&utm_medium=cpc&utm_campaign=pune_villa_plots&gclid=test123`
2. Open DevTools Console to see `[Tracking]` debug logs and inspect `window.dataLayer`.
3. Submit the enquiry form to verify inline validation, local lead storage (`localStorage.getItem('gsquare_momentum_leads')`), `generate_lead` event dispatch, and dynamic WhatsApp pre-filled message.
4. Before production deployment, replace the placeholder IDs in `tracking.js` (`TRACKING_CONFIG`), `index.html` GTM `<noscript>`, and the phone/webhook constants in `script.js`.
