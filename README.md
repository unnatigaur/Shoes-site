# SOLE — shoe store (static demo)

A static, database-free shoe store inspired by an editorial Dribbble "Shoes Web UI" (white / black / warm-grey, bold serif, arch & pill image masks, starbursts, outlined type).

**Roles:** customer (browse, pick a store, see live stock, checkout), brand owner (onboard store managers per brand) and store manager (edit stock). Data is a dummy relational DB in `localStorage` (`assets/js/db.js`), so it works without a server but is per browser.

## Run
No build step. Serve the folder with any static server and open `index.html`:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

Demo logins (also on the login page):
- Customer: `demo@sole.com` / `sole123` (any other valid email + 6+ chars creates a customer)
- Owners: `owner1@sole.com` … `owner6@sole.com` / `owner123` (each owns 3–4 brands; owner1 = Nike, Jordan, Converse, Under Armour)
- Managers: `manager1@sole.com` (Downtown), `manager2@sole.com` (Mall), `manager3@sole.com` (Airport) / `manager123`

Try it: log in as owner1, onboard a manager, log in as that manager, click **Edit inventory**, change stock and save. Keep a customer tab open and watch it update. Use **Reset demo data** to restore the seed.

## Notes
- Seed data is in `assets/js/data.js`; the live database is in `localStorage` (`sole_db_v1`); login and the bag live in `sessionStorage`. Passwords are plain text (demo only).
- Animation: GSAP + ScrollTrigger (bundled in `assets/js/vendor`), fonts (Source Serif 4, Poppins) bundled locally.
- Imagery: sneaker artwork is generated SVG (no external assets). To use real photos, drop files in `assets/img/` and change the `img` paths in `assets/js/data.js`. Prices, colours and descriptions are demo content.
- Respects `prefers-reduced-motion`.
