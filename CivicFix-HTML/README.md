# CivicFix — HTML, CSS and JavaScript

A standalone conversion of the supplied CivicFix Lovable frontend. All nine pages contain their own HTML markup. There is no React, TypeScript, router, npm dependency, build step or Lovable configuration required to run the website.

## Start

Open `index.html` in a modern browser, or open this folder in VS Code and start Live Server. For a local HTTP server, run this from the `CivicFix-HTML` directory:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`. Geolocation requires browser permission and a secure context (localhost or HTTPS).

## Files

- `index.html` — Home
- `citizen.html` — Combined citizen reporting and complaint registration
- `complaint-registration.html` — Legacy URL that redirects to the combined registration form
- `complaint-validation.html` — Validation
- `status-tracking.html` — Five-stage complaint tracking and timestamped update history
- `feedback-and-rating.html` — Feedback
- `field-worker.html` — Field worker interface
- `municipal-admin.html` — Municipal admin interface
- `forms.html` — All user-story forms
- `css/style.css` — Local compiled CSS, including original design tokens, responsive utilities and animation styles
- `js/script.js` — Native JavaScript form and UI behavior
- `assets/civicfix-emblem.png` — 64x64 PNG used as the site favicon and header/footer emblem
- `assets/civic-hero.svg` — Home-page hero illustration

The original font families (DM Sans and Bricolage Grotesque) load from Google Fonts when internet is available. System font fallbacks work offline. Inline SVG icons recreate the original icon style without a library; some paths differ slightly from the Lucide originals.

## Production

The static demo is deployed at [civicfix-rust.vercel.app](https://civicfix-rust.vercel.app). The repository-root `vercel.json` configures the page and asset routes.

## Behavior and verification

The original was a frontend-only demo. No complaints, photos, IDs, task assignments or ratings are transmitted to a server or stored in a database. Tracking displays the stages Reported, Validated, Reviewed, Assigned and Resolved. Entering a stage name advances the timeline; other updates appear in its timestamped activity history. Tracking data resets on reload. Registration generates a demonstration ID; the feedback page accepts a star rating and optional comment.

All local file references and anchor targets were checked. The nine pages were rendered in Chromium at desktop (1440px) and mobile (390px) widths using the actual HTML and inlined copies of the bundled CSS and JS because the test environment blocks file and localhost navigation. Tested mobile menu, complaint validation, registration, image/PDF selection and removal/reset behavior, citizen report and status form, star ratings and resolved-state gating, five-stage tracking progression and update history, admin classification and assignment, and field worker task/resolution submissions. No JavaScript exceptions were observed in those checks. Live geolocation permission and Google Fonts network loading were not verified in this environment.
