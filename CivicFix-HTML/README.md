# CivicFix — HTML, CSS and JavaScript

A standalone conversion of the supplied CivicFix Lovable frontend. All nine pages contain their own HTML markup. There is no React, TypeScript, router, npm dependency, build step or Lovable configuration required to run the website.

## Start

Extract the ZIP and open `index.html` in a modern browser, or open the folder in VS Code and start Live Server. A local HTTP server is recommended for location access:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`. Geolocation requires browser permission and a secure context (localhost or HTTPS).

## Files

- `index.html` — Home
- `citizen.html` — Combined citizen reporting and complaint registration
- `complaint-registration.html` — Legacy URL that redirects to the combined registration form
- `complaint-validation.html` — Validation
- `status-tracking.html` — Tracking and manual timeline
- `feedback-and-rating.html` — Feedback
- `field-worker.html` — Field worker interface
- `municipal-admin.html` — Municipal admin interface
- `forms.html` — All user-story forms
- `css/style.css` — Local compiled CSS, including original design tokens, responsive utilities and animation styles
- `js/script.js` — Native JavaScript form and UI behavior
- `assets/favicon.svg` — Original favicon

The original font families (DM Sans and Bricolage Grotesque) load from Google Fonts when internet is available. System font fallbacks work offline. Inline SVG icons recreate the original icon style without a library; some paths differ slightly from the Lucide originals.

## Behavior and verification

The original was a frontend-only demo. No complaints, photos, IDs, task assignments or ratings are transmitted to a server or stored in a database. The manual tracking timeline resets on reload. Registration generates a demonstration ID; the feedback page accepts a star rating and optional comment.

All local file references and anchor targets were checked. The nine pages were rendered in Chromium at desktop (1440px) and mobile (390px) widths using the actual HTML and inlined copies of the bundled CSS and JS because the test environment blocks file and localhost navigation. Tested mobile menu, complaint validation, registration, image/PDF selection and removal/reset behavior, citizen report and status form, star ratings and resolved-state gating, timeline completion/restart, admin classification and assignment, and field worker task/resolution submissions. No JavaScript exceptions were observed in those checks. Live geolocation permission and Google Fonts network loading were not verified in this environment.
