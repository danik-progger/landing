# Calendar landing page

From `landing/`, run `python3 -m http.server 4174 --bind 127.0.0.1 --directory public` and open `http://127.0.0.1:4174/`.

Deploy `landing/` as a standalone Vercel project with its private Blob store connected. Vercel serves `public/` at the site root. The release function reads the latest manifests through Vercel OIDC and issues five-minute installer links on demand. Each platform stays unavailable until its first successful release.

Design: bundled Mulish typography, warm white surfaces, coral accent, and category colors. ENERGY 1 / RHYTHM 2 / MOTION 1. Three feature screens stack vertically for normal scrolling: calendar overview, event details, and cross-platform sync. Each section’s text sits above its full-width preview on desktop and mobile. No carousel, rotation timers, or slide controls. Mulish is served locally from `/fonts` with its SIL Open Font License. No external font requests.

Feature previews intentionally enlarge events and text for readability while retaining the app’s white toolbar, subtle grid, 8px event corners, category colors, date labels, segmented view switch, and editor styling. Sample events are labeled as illustrative. The final screen illustrates cross-platform sync with matching events on desktop and phone, plus web, Android, macOS, Windows, and Linux labels.

Scroll motion uses IntersectionObserver and CSS transforms/opacity, with one entrance per section: staggered calendar events, a small editor pop, device slides, and staggered download options. Entrances settle within 1.2 seconds. Reduced-motion preferences disable movement; without JavaScript, all content stays visible. Keyboard focus reveals its section immediately.

`screenshots/` retains unmodified 1280 × 720 captures of an earlier web build as design references: week view, event editor, and three-day view. Colors and shapes in the enlarged previews follow these references and the app’s source CSS.
