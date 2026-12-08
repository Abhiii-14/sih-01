# CivicFix — Smart Civic Issue Reporting

CivicFix is a responsive civic-service portal where residents can report local problems and follow their progress. It brings citizen reporting and municipal workflows together in a browser-based frontend.

**Hosted website:** [https://civicfix-rust.vercel.app](https://civicfix-rust.vercel.app)

## Project modules

- **Home:** Overview of the portal and its reporting process.
- **Citizen reporting:** Submit an issue with category, description, location, and optional photo.
- **Complaint registration and validation:** Review submitted details and demonstrate complaint validation.
- **Status tracking:** Follow Reported, Validated, Reviewed, Assigned, and Resolved stages, with a timestamped update history.
- **Feedback and rating:** Provide a rating and feedback after resolution.
- **Field worker portal:** View and update assigned work.
- **Municipal admin portal:** Demonstrate complaint review, classification, and assignment.
- **Forms reference:** View the forms used across the portal.

## Technologies and modules used

- **HTML5** — Page structure and accessible forms across the nine portal pages.
- **CSS3** — Responsive layout, visual styling, status indicators, and animations in the bundled stylesheet.
- **Vanilla JavaScript (ES6+)** — Browser-side navigation, form validation, previews, demo tracking updates, and interactive controls. No JavaScript framework or third-party runtime package is required.
- **Tailwind CSS utilities** — Utility classes included in the compiled CSS; no build step is needed to serve the site.
- **Google Fonts** — DM Sans and Bricolage Grotesque, with system font fallbacks.
- **Vercel** — Static hosting and routing configured in [`vercel.json`](./vercel.json).

## Project structure

The website source is in [`CivicFix-HTML/`](./CivicFix-HTML/):

- `index.html` — Home page
- `citizen.html` — Citizen issue reporting
- `complaint-registration.html` — Registration entry page
- `complaint-validation.html` — Validation workflow
- `status-tracking.html` — Complaint progress and update history
- `feedback-and-rating.html` — Feedback form
- `field-worker.html` — Field worker workflow
- `municipal-admin.html` — Municipal admin workflow
- `forms.html` — Forms reference
- `css/style.css` — Compiled styles and responsive utilities
- `js/script.js` — Browser-side interactions
- `assets/` — Favicon, emblem, and illustrations

## Demo limitations

This project is a frontend demonstration and does not connect to a municipal backend. Complaints, photos, tracking updates, assignments, and ratings are not submitted to a server or saved to a database. Tracking updates remain in the page and reset when it reloads.
