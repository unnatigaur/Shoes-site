(function () {
  if (!App.guard("customer")) return;
  App.mount("home");
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".ar").forEach((e) => (e.innerHTML = App.arrow));
  $("arrowA").innerHTML = App.arrow;
  $("navSearch").hidden = false;

  $("hStar").innerHTML = App.starburst(22);
  $("hArch").src = HERO.homeArch; $("hPill").src = HERO.homePill;
  $("stB").src = HERO.stackB; $("stC").src = HERO.stackC;
  $("mq").innerHTML = ["Jordan", "Nike", "Adidas", "Puma", "Vans", "Converse"].map((n, i) => `<span class="${i % 2 ? "solid" : ""}">${n}</span>`).join("").repeat(2);

  /* black feature band — features the first brand's lead pair */
  const BR = () => DB.t().brands;
  const feat = DB.brand("jordan") || BR()[0];
  const shoe = DB.shoesOf(feat.slug)[0];
  $("bandTitle").innerHTML = App.esc(feat.name) + "<br>“" + App.esc(shoe.name.split(" ").slice(0, 2).join(" ")) + "”";
  $("bandText").textContent = feat.tagline;
  $("bandLink").href = "brand.html?b=" + feat.slug;
  $("bandImg").src = shoe.img;

  /* brand grid */
  const grid = $("grid");
  const draw = (list) => {
    grid.innerHTML = list.length ? list.map((b, i) => `
      <a class="brand-card" href="brand.html?b=${b.slug}" aria-label="${App.esc(b.name)} — ${DB.shoesOf(b.slug).length} models">
        <div class="frame"><div class="brand-card__img"><img src="${b.cover}" alt="${App.esc(b.name)} sneakers" loading="lazy"><span class="brand-card__no">${App.pad(BR().indexOf(b) + 1)}</span></div></div>
        <div class="brand-card__cap"><div class="brand-card__name">${App.esc(b.name)}</div><div class="brand-card__meta">${DB.shoesOf(b.slug).length} MODELS · ${DB.brandUnits(b.slug, App.scope())} PAIRS IN STOCK</div><span class="see-more">See More ${App.arrow}</span></div>
      </a>`).join("") : '<p class="no-results">No brand matches that search.</p>';
    $("count").textContent = `${list.length} brand${list.length === 1 ? "" : "s"} · tap a card to see every pair.`;
    if (!reduce && window.gsap) gsap.from(".brand-card", { y: 50, opacity: 0, duration: .7, stagger: .05, ease: "power3.out", clearProps: "all" });
  };
  let last = BR();
  draw(BR());
  App.onRefresh(() => { const cur = $("q").value.trim().toLowerCase(); const list = BR().filter((b) => b.name.toLowerCase().includes(cur)); grid.querySelectorAll(".brand-card__meta").forEach((m, i) => { if (list[i]) m.textContent = `${DB.shoesOf(list[i].slug).length} MODELS · ${DB.brandUnits(list[i].slug, App.scope())} PAIRS IN STOCK`; }); });
  $("q").addEventListener("input", (e) => { const v = e.target.value.trim().toLowerCase(); draw(BR().filter((b) => b.name.toLowerCase().includes(v))); });

  if (reduce) return;
  gsap.registerPlugin(ScrollTrigger);
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(".hero .tag", { x: -20, opacity: 0, duration: .6 })
    .from("#hTitle", { y: 50, opacity: 0, duration: .9 }, "-=.3")
    .from([".hero__lede", ".hero .see-more"], { y: 20, opacity: 0, stagger: .1, duration: .6 }, "-=.5")
    .from("#hPillWrap", { x: -60, opacity: 0, duration: .9 }, "-=.4")
    .from(".hero__art .arch", { clipPath: "inset(100% 0 0 0)", duration: 1.2, ease: "power4.inOut" }, 0)
    .from(".hero__art .arch img", { scale: 1.3, duration: 1.6 }, 0)
    .from("#hStar", { scale: 0, rotation: -140, opacity: 0, duration: 1.2, ease: "back.out(1.3)" }, .5);
  gsap.to("#hStar svg", { rotation: 360, duration: 45, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
  gsap.to("#mq", { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
  gsap.to(".hero__art .arch", { y: -14, duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut" });

  gsap.from(".section-head > *", { scrollTrigger: ".section-head", y: 30, opacity: 0, stagger: .12, duration: .8 });
  gsap.from(".band__text", { scrollTrigger: { trigger: ".band", start: "top 70%" }, x: -60, opacity: 0, duration: 1 });
  gsap.from(".band__img", { scrollTrigger: { trigger: ".band", start: "top 70%" }, y: 80, opacity: 0, duration: 1.1, delay: .15 });
  gsap.from(".stack__a", { scrollTrigger: { trigger: ".explore", start: "top 65%" }, rotation: 20, opacity: 0, duration: 1 });
  gsap.from(".stack__b", { scrollTrigger: { trigger: ".explore", start: "top 65%" }, rotation: -30, opacity: 0, duration: 1, delay: .12 });
  gsap.from(".stack__c", { scrollTrigger: { trigger: ".explore", start: "top 65%" }, rotation: 30, y: 60, opacity: 0, duration: 1, delay: .24 });
  gsap.to("#exBig", { xPercent: -22, ease: "none", scrollTrigger: { trigger: ".explore", scrub: 1, start: "top bottom", end: "bottom top" } });
  gsap.from(".explore__grid > div:first-child > *", { scrollTrigger: ".explore", y: 30, opacity: 0, stagger: .12, duration: .8 });
})();
