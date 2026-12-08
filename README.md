# SOLE — shoe store (static demo)

A static, database-free shoe store inspired by an editorial Dribbble "Shoes Web UI" (white / black / warm-grey, bold serif, arch & pill image masks, starbursts, outlined type).

**Flow:** Login → Home (20 brand cards, searchable) → Brand page (all shoes, sortable, add to bag).

## Run
No build step. Serve the folder with any static server and open `index.html`:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

Demo login: `demo@sole.com` / `sole123` — or any valid email with a 6+ character password.

## Notes
- All data is in `assets/js/data.js` (JS variables); login and the bag live in `sessionStorage`.
- Animation: GSAP + ScrollTrigger (bundled in `assets/js/vendor`), fonts (Source Serif 4, Poppins) bundled locally.
- Imagery: sneaker artwork is generated SVG (no external assets). To use real photos, drop files in `assets/img/` and change the `img` paths in `assets/js/data.js`. Prices, colours and descriptions are demo content.
- Respects `prefers-reduced-motion`.
