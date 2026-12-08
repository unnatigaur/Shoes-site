(function () {
  if (!App.guard()) return;
  const slug = new URLSearchParams(location.search).get("b");
  const brand = App.brand(slug);
  if (!brand) { location.replace("home.html"); return; }
  document.title = `SOLE — ${brand.name}`;
  const i = BRANDS.indexOf(brand), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
        <div class="bhero__stats"><div><b>${brand.shoes.length}</b><span>Pairs</span></div><div><b>$${Math.round(minP)}</b><span>From</span></div><div><b>${brand.est}</b><span>Founded</span></div></div>
      </div>
      <div class="bhero__art"><div class="star" id="bStar">${App.starburst(22)}</div><div class="arch"><img src="${brand.shoes[0].img}" alt="${App.esc(brand.shoes[0].name)}"></div><div class="pill"><img src="${brand.cover}" alt=""></div></div>
    </div>
    <div class="bbig outline-text" id="bBig" aria-hidden="true">${App.esc(brand.name)} ${App.esc(brand.name)}</div>
  </div></section>

  <section class="wrap" id="pairs">
    <div class="toolbar"><h2>New Release</h2>
      <div class="sorts" role="group" aria-label="Sort"><button class="chip on" data-s="feat">Featured</button><button class="chip" data-s="lo">Price ↑</button><button class="chip" data-s="hi">Price ↓</button><button class="chip" data-s="sale">On sale</button></div></div>
    <div class="shoe-grid" id="sg"></div>
  </section>

  <section class="wrap" style="margin-top:6rem"><div class="section-head" style="margin-top:0"><h2>Keep exploring</h2><p>Jump to the next house.</p></div>
    <div class="next-brands">${[1, 2, 3].map((k) => { const b = BRANDS[(i + k) % BRANDS.length]; return `<a href="brand.html?b=${b.slug}"><span>${App.esc(b.name)}</span>${App.arrow.replace("<svg", '<svg width="30"')}</a>`; }).join("")}</div></section>`;
  App.mount();

  const sg = document.getElementById("sg");
  const card = (s) => `
    <article class="shoe">
      <h3 class="shoe__name">${App.esc(s.name)}</h3>
      <div class="shoe__price"><s>${App.money(s.old)}</s><b>${App.money(s.price)}</b></div>
      <div class="shoe__img"><img src="${s.img}" alt="${App.esc(s.name)}" loading="lazy"><span class="shoe__sale">-${Math.round((1 - s.price / s.old) * 100)}%</span></div>
      <div class="shoe__colors" title="Available colours">${s.colors.map((c) => `<span class="dot" style="background:${c}"></span>`).join("")}</div>
      <p class="shoe__desc">${App.esc(s.desc)}</p>
      <button class="add" data-id="${s.id}">Add to bag ${App.arrow}</button>
    </article>`;
  const draw = (list, animate) => {
    sg.innerHTML = list.map(card).join("");
    if (animate && !reduce) gsap.from(".shoe", { y: 50, opacity: 0, duration: .6, stagger: .06, ease: "power3.out", clearProps: "all" });
  };
  draw(brand.shoes);
  sg.addEventListener("click", (e) => {
    const b = e.target.closest(".add"); if (!b) return;
    const s = brand.shoes.find((x) => x.id === b.dataset.id);
    App.addToBag({ id: s.id, name: s.name, price: s.price }); App.toast(`Added “${s.name}” to your bag`);
  });
  document.querySelector(".sorts").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    document.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === c));
    let l = brand.shoes.slice();
    if (c.dataset.s === "lo") l.sort((a, b) => a.price - b.price);
    if (c.dataset.s === "hi") l.sort((a, b) => b.price - a.price);
    if (c.dataset.s === "sale") l.sort((a, b) => (b.old - b.price) / b.old - (a.old - a.price) / a.old);
    draw(l, true);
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
