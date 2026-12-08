(function () {
  if (!App.guard("customer")) return;
  const slug = new URLSearchParams(location.search).get("b");
  const brandRow = App.brand(slug);
  if (!brandRow) { location.replace("home.html"); return; }
  const brand = Object.assign({}, brandRow, { shoes: DB.shoesOf(slug) });
  document.title = `SOLE — ${brand.name}`;
  const esc = App.esc;
  const BL = DB.t().brands, i = BL.findIndex((b) => b.slug === slug), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const main = document.getElementById("main");
  const minP = Math.min(...brand.shoes.map((s) => s.price));

  main.innerHTML = `
  <section class="bhero"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="home.html">All Brands</a><span>/</span><span>${App.esc(brand.name)}</span></nav>
    <div class="bhero__grid">
      <div>
        <span class="tag">Brand ${App.pad(i + 1)}<br>${brand.shoes.length} pairs<br>Est. ${brand.est}</span>
        <h1 id="bT">${App.esc(brand.name)}<br>New Release</h1>
        <p class="bhero__lede">${App.esc(brand.tagline)}</p>
        <a class="see-more" href="#pairs">See all pairs ${App.arrow}</a>
        <div class="bhero__stats"><div><b>${brand.shoes.length}</b><span>Models</span></div><div><b id="bUnits">0</b><span>Pairs in <u id="bScope" style="text-decoration:none"></u></span></div><div><b>$${Math.round(minP)}</b><span>From</span></div><div><b>${brand.est}</b><span>Founded</span></div></div>
      </div>
      <div class="bhero__art"><div class="star" id="bStar">${App.starburst(22)}</div><div class="arch"><img src="${brand.shoes[0].img}" alt="${App.esc(brand.shoes[0].name)}"></div><div class="pill"><img src="${brand.cover}" alt=""></div></div>
    </div>
    <div class="bbig outline-text" id="bBig" aria-hidden="true">${App.esc(brand.name)} ${App.esc(brand.name)}</div>
  </div></section>

  <section class="wrap" id="pairs">
    <div class="toolbar"><h2>New Release</h2>
      <div class="sorts" role="group" aria-label="Sort"><button class="chip on" data-s="feat">Featured</button><button class="chip" data-s="lo">Price ↑</button><button class="chip" data-s="hi">Price ↓</button><button class="chip" data-s="sale">On sale</button><button class="chip" data-s="stock">Most stock</button></div></div>
    <div class="shoe-grid" id="sg"></div>
  </section>

  <section class="wrap" style="margin-top:6rem"><div class="section-head" style="margin-top:0"><h2>Keep exploring</h2><p>Jump to the next house.</p></div>
    <div class="next-brands">${[1, 2, 3].map((k) => { const b = BL[(i + k) % BL.length]; return `<a href="brand.html?b=${b.slug}"><span>${App.esc(b.name)}</span>${App.arrow.replace("<svg", '<svg width="30"')}</a>`; }).join("")}</div></section>`;
  App.mount();

  const sg = document.getElementById("sg");
  const sel = {};            // shoe id -> chosen size (customer's choice, kept across live refreshes)
  let sortMode = "feat", firstDraw = true;
  const storeNames = () => DB.t().stores.map((x) => x.name);
  const card = (s) => {
    const sc = App.scope(), k = DB.stock(s.id, sc), sold = k.total === 0;
    if (sel[s.id] && k.bySize[sel[s.id]] === 0) delete sel[s.id];
    const label = { in: "In stock", low: "Low stock", out: "Sold out" }[k.status];
    const breakdown = sc === "all" ? DB.t().stores.map((x) => `${esc(x.name)} ${k.byStore[x.id] || 0}`).join(" · ") : `${k.total} pair${k.total === 1 ? "" : "s"} at ${esc(DB.store(sc).name)}`;
    return `
    <article class="shoe ${sold ? "sold" : ""}" data-id="${s.id}">
      <h3 class="shoe__name">${esc(s.name)}</h3>
      <div class="shoe__price"><s>${App.money(s.old)}</s><b>${App.money(s.price)}</b></div>
      <div class="shoe__img"><img src="${s.img}" alt="${esc(s.name)}" loading="lazy"><span class="shoe__sale">-${Math.round((1 - s.price / s.old) * 100)}%</span>${sold ? '<div class="sold-stamp">Sold out</div>' : ""}</div>
      <div class="shoe__stock"><span class="badge ${k.status}">${label}</span><span>${breakdown}</span></div>
      <div class="sizes" role="group" aria-label="Size (UK)">${DB.SIZES.map((z) => `<button class="size ${sel[s.id] === z ? "on" : ""}" data-size="${z}" ${k.bySize[z] === 0 ? "disabled title=\"Sold out\"" : `title="${k.bySize[z]} left"`}>${z}</button>`).join("")}</div>
      <div class="shoe__colors" title="Available colours">${s.colors.map((c) => `<span class="dot" style="background:${c}"></span>`).join("")}</div>
      <p class="shoe__desc">${esc(s.desc)}</p>
      <button class="add" data-id="${s.id}" ${sold ? "disabled" : ""}>${sold ? "Sold out" : "Add to bag"} ${App.arrow}</button>
    </article>`;
  };
  const sorted = () => {
    const l = DB.shoesOf(slug);
    if (sortMode === "lo") l.sort((a, b) => a.price - b.price);
    if (sortMode === "hi") l.sort((a, b) => b.price - a.price);
    if (sortMode === "sale") l.sort((a, b) => (b.old - b.price) / b.old - (a.old - a.price) / a.old);
    if (sortMode === "stock") l.sort((a, b) => DB.stock(b.id, App.scope()).total - DB.stock(a.id, App.scope()).total);
    return l;
  };
  const draw = (animate) => {
    sg.innerHTML = sorted().map(card).join("");
    if (animate && !reduce) gsap.from(".shoe", { y: 50, opacity: 0, duration: .6, stagger: .06, ease: "power3.out", clearProps: "all" });
    const units = DB.brandUnits(slug, App.scope()), el = document.getElementById("bUnits"); if (el) el.textContent = units;
    const sl = document.getElementById("bScope"); if (sl) sl.textContent = App.scopeLabel();
  };
  draw();
  App.onRefresh(() => draw(false));   // stock changed (any tab) or store switched → everything re-renders live
  sg.addEventListener("click", (e) => {
    const z = e.target.closest(".size");
    if (z) { const id = z.closest(".shoe").dataset.id; sel[id] = sel[id] === +z.dataset.size ? undefined : +z.dataset.size; draw(false); return; }
    const b = e.target.closest(".add"); if (!b || b.disabled) return;
    const s = DB.shoe(b.dataset.id), size = sel[s.id];
    if (!size) { App.toast("Pick a size first"); const row = b.closest(".shoe").querySelector(".sizes"); if (!reduce) gsap.fromTo(row, { x: -6 }, { x: 0, duration: .5, ease: "elastic.out(1,.3)" }); return; }
    let store_id = App.scope() === "all" ? (DB.bestStoreFor(s.id, size) || {}).store_id : +App.scope();
    if (!store_id) { App.toast("Sorry — that size just sold out"); draw(false); return; }
    const inBag = App.bag().filter((x) => x.shoe_id === s.id && x.size === size && x.store_id === store_id).length;
    if (inBag >= DB.qty(s.id, size, store_id)) {
      const alt = App.scope() === "all" ? DB.t().stores.find((x) => x.id !== store_id && DB.qty(s.id, size, x.id) > App.bag().filter((y) => y.shoe_id === s.id && y.size === size && y.store_id === x.id).length) : null;
      if (!alt) { App.toast(`No more UK ${size} available${App.scope() === "all" ? "" : " at " + DB.store(store_id).name}`); return; }
      store_id = alt.id;
    }
    App.addToBag({ shoe_id: s.id, size, store_id }); App.toast(`Added UK ${size} “${s.name}” — pickup at ${DB.store(store_id).name}`);
  });
  document.querySelector(".sorts").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === c));
    sortMode = c.dataset.s; draw(true);
  });

  if (reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .from(".crumbs", { opacity: 0, y: -10, duration: .5 })
    .from(".bhero .tag", { x: -20, opacity: 0, duration: .6 }, "-=.2")
    .from("#bT", { y: 50, opacity: 0, duration: .9 }, "-=.3")
    .from([".bhero__lede", ".bhero .see-more", ".bhero__stats"], { y: 24, opacity: 0, stagger: .1, duration: .6 }, "-=.5")
    .from(".bhero__art .arch", { clipPath: "inset(100% 0 0 0)", duration: 1.2, ease: "power4.inOut" }, 0)
    .from(".bhero__art .arch img", { scale: 1.3, duration: 1.6 }, 0)
    .from("#bStar", { scale: 0, rotation: -140, opacity: 0, duration: 1.2, ease: "back.out(1.3)" }, .5)
    .from(".bhero__art .pill", { x: 60, opacity: 0, duration: .9 }, .8);
  gsap.to("#bStar svg", { rotation: 360, duration: 45, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
  gsap.to("#bBig", { xPercent: -30, ease: "none", scrollTrigger: { trigger: "#bBig", scrub: 1, start: "top bottom", end: "bottom top" } });
  gsap.from(".shoe", { scrollTrigger: { trigger: "#sg", start: "top 85%" }, y: 60, opacity: 0, duration: .7, stagger: .08, ease: "power3.out", clearProps: "all" });
})();
