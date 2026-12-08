# SOLE — shoe store (static demo)

## What this is
A static shoe-store web app with no real backend. Data lives in a dummy relational "database" (`assets/js/db.js`, persisted in `localStorage`). Three roles: **customer** (Login → Home → Brand page → Bag → Checkout), **brand owner** (onboards store managers) and **store manager** (edits stock). Visual reference: an editorial Dribbble "Shoes Web UI" (screenshots in `design-reference/`): white / black / warm-grey, bold serif headlines, arch and pill image masks, black starburst, outlined oversized text, thin offset frame lines, black feature band.

## Stack
Plain HTML, CSS and vanilla JS. GSAP + ScrollTrigger (bundled in `assets/js/vendor/`) for animation. Fonts bundled locally (Source Serif 4, Poppins). No build step.

Run: `python3 -m http.server 8000`, open `http://localhost:8000`.

## Files
- `index.html` + `assets/js/login.js` — login page (validation, shake on error, curtain transition).
- `home.html` + `assets/js/home.js` — hero, brand marquee, searchable 20-brand grid, black band, explore section.
- `brand.html?b=<slug>` + `assets/js/brand.js` — brand hero, 6 shoe cards, sort chips (Featured / Price / On sale), add to bag, next-brand links.
- `assets/js/app.js` — shared: auth, nav and footer rendering, starburst SVG, bag, toast.
- `assets/js/data.js` — seed data: `window.BRANDS` (20 brands × 6 shoes, each with a category) and `window.HERO`. The app reads from the DB, not from this file.
- `assets/js/db.js` — the dummy database and all business rules. `owner.html`/`owner.js`, `manager.html`/`manager.js`, `bag.html`/`bag.js`, `orders.html`/`orders.js` — the new screens. `css/admin.css` — admin and stock UI styles.
- `css/styles.css` — all styles and responsive rules.
- `design-reference/` — the 8 reference screenshots.
- `.claude/skills/fable-goal/` — skill that turns a ramble into a goal prompt.

## Roles and the dummy DB
- `assets/js/db.js` defines tables: `users, stores, brands, categories, shoes, sizes, owner_brand_access, manager_brand_access, inventory (shoe × size × store → qty), orders, order_items, audit_log`. Seeded once from `data.js` into `localStorage` key `sole_db_v1`; `DB.reset()` (the "Reset demo data" button) restores the seed.
- **Owner** (`owner.html`): owns one or more brands (`owner_brand_access`). Onboards store managers; an existing manager email gets extra brand access instead of a duplicate account. Can revoke brands, deactivate or reassign a manager only when every brand that manager holds belongs to this owner.
- **Manager** (`manager.html`): one store, many brands (`manager_brand_access`). "Edit inventory" opens edit mode with filters (category, brand, size, price band, stock level, search), inline and bulk edits, Save/Discard, and an audit log. Permissions are enforced in `DB.saveInventory`.
- **Customer**: picks a store (or "All stores") in the nav; sees In stock / Low stock / Sold out, per-size availability and a per-store breakdown; checkout (`DB.placeOrder`) decrements stock. Pages update live via the `storage` event, so saved manager edits appear in open customer tabs.
- Stock is per store. Low stock = total ≤ 12 per model, or ≤ 4 per size line.
- Demo logins (also listed on the login page): customer `demo@sole.com`/`sole123`; owners `owner1`–`owner6@sole.com`/`owner123`; managers `manager1`–`manager3@sole.com`/`manager123`. Any other valid email + 6+ chars creates a customer. Passwords are plain text: demo only. Data is per browser, not shared across devices.

## State and auth
Login and the bag are in `sessionStorage` (`sole_user`, `sole_bag`, `sole_store`); the database is in `localStorage`. Routes are role-guarded: a role visiting another role's page is sent to its own home. Demo login: `demo@sole.com` / `sole123`, or any valid email with a 6+ character password. Pages redirect to `index.html` when logged out; an unknown brand slug redirects to `home.html`.

## Images (current status)
Shoe images are **generated SVG illustrations** in `assets/img/<brand>/NN.svg` and `assets/img/hero/`, not photos. Wikimedia Commons rate-limited this build environment's IP, so real photos could not be downloaded. To use real photos, put files in `assets/img/` and change the `img` paths in `data.js`; keep a `CREDITS.md` with sources and licences. Prices, colours and descriptions are demo content.

## Conventions
- Respect `prefers-reduced-motion` (animations are skipped).
- Keep it dependency-free; do not add a framework or backend.
- Brand names belong to their owners; this is a portfolio demo, not a real store.

## Checking changes
Serve the site and run a Playwright pass in ONE browser context (so localStorage and storage events are shared between tabs): owner onboards a manager, a second owner grants another brand to the same email, the manager filters/edits/saves stock, an open customer tab updates live, checkout decrements stock, permission blocks and discard; check desktop (1440px) and mobile (390px) for console errors, broken images and horizontal scroll.
