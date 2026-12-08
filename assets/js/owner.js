(function () {
  if (!App.guard("owner")) return;
  const me = App.user(), esc = App.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, G = window.gsap && !reduce;
  const myBrands = () => DB.ownerBrands(me.id);
  let sel = "all", fresh = null; // selected brand filter; id of the manager just added (glows once)
  App.adminMount("Owner", `${myBrands().length} brands`);
  const stores = () => DB.t().stores;
  const scoped = () => (sel === "all" ? myBrands() : [sel]);
  const first = () => esc(me.name.split(" ")[0]);
  const initials = (n) => esc(n.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase());
  const plus = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 2v12M2 8h12"/></svg>';

  /* ---------------- page ---------------- */
  function render() {
    const brands = scoped(), st = stores(), mgrs = DB.managersForOwner(me.id);
    let units = 0, low = 0, out = 0;
    DB.t().inventory.forEach((r) => { const s = DB.shoe(r.shoe_id); if (!brands.includes(s.brand)) return; units += r.qty; if (r.qty === 0) out++; else if (r.qty <= DB.LOW) low++; });
    $("#app").innerHTML = `
      <section class="own-hero" id="top">
        <div class="own-hero__copy">
          <span class="tag own-in">Owner desk · ${myBrands().length} brands · ${mgrs.length} manager${mgrs.length === 1 ? "" : "s"}</span>
          <h1 class="own-title"><span class="ln"><i>Welcome back,</i></span><span class="ln"><i>${first()}.</i></span><span class="ln"><i>Run your <b class="outline-text">brands.</b></i></span></h1>
          <p class="own-lede own-in">Add the people who run your stores, choose which of your brands each one can handle, and keep an eye on stock. Managers edit it; customers see it instantly.</p>
          <div class="own-cta own-in">
            <button class="own-btn own-btn--main" data-open>${plus} Add store manager</button>
            <a class="own-btn" href="#managers">See my managers ↓</a>
          </div>
        </div>
        <div class="own-hero__art" aria-hidden="true">
          <div class="own-float own-star">${App.starburst(22)}</div>
          <div class="own-float own-arch"><img src="${HERO.homeArch}" alt=""></div>
          <div class="own-float own-pill"><img src="${HERO.homePill}" alt=""></div>
          <div class="own-float own-chip2"><img src="${HERO.stackC}" alt=""></div>
          <div class="own-float own-dot own-dot--a"></div><div class="own-float own-dot own-dot--b"></div><div class="own-float own-ring"></div>
          <div class="own-float own-note">${mgrs.length} manager${mgrs.length === 1 ? "" : "s"}<br><b>on your team</b></div>
        </div>
      </section>

      <div class="own-strip" aria-hidden="true"><div class="own-strip__in">${myBrands().concat(myBrands()).concat(myBrands()).concat(myBrands()).map((b) => `<span>${esc(DB.brand(b).name)}</span>`).join("")}</div></div>

      <div class="cards own-in">
        <div class="stat"><b data-n>${brands.length}</b><span>Brands</span></div>
        <div class="stat"><b data-n>${units.toLocaleString()}</b><span>Units in stock</span></div>
        <div class="stat warn"><b data-n>${low}</b><span>Low-stock lines (≤${DB.LOW})</span></div>
        <div class="stat bad"><b data-n>${out}</b><span>Out-of-stock lines</span></div>
      </div>

      <h2 class="own-h own-in">Your brands</h2>
      <div class="own-brands own-in">
        <button class="own-brand ${sel === "all" ? "on" : ""}" data-b="all"><b>All</b><span>${myBrands().length} brands</span></button>
        ${myBrands().map((b) => `<button class="own-brand ${sel === b ? "on" : ""}" data-b="${b}"><img src="${DB.brand(b).cover}" alt=""><b>${esc(DB.brand(b).name)}</b><span>${DB.brandUnits(b, "all")} pairs</span></button>`).join("")}
      </div>

      <div class="own-row own-in" id="managers"><h2 class="own-h">Your managers <small>${mgrs.length} total</small></h2><button class="own-btn own-btn--main own-btn--sm" data-open>${plus} Add manager</button></div>
      <div class="panel own-in">
        ${mgrs.length ? `<div class="gridwrap"><table class="tbl"><thead><tr><th>Manager</th><th>Store</th><th>Brands</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${mgrs.map((m) => { const excl = DB.exclusiveTo(me.id, m.id), mine = myBrands(); return `<tr data-m="${m.id}" class="${fresh === m.id ? "fresh" : ""}">
          <td><div class="who-cell"><span class="avatar">${initials(m.name)}</span><div><b>${esc(m.name)}</b><br><span class="sub">${esc(m.email)}</span></div></div></td>
          <td>${esc(DB.store(m.store_id).name)}</td>
          <td>${DB.managerBrands(m.id).map((b) => mine.includes(b) ? `<span class="pill">${esc(DB.brand(b).name)} <button data-rev="${b}" aria-label="Revoke ${esc(DB.brand(b).name)}" title="Revoke access">×</button></span>` : `<span class="pill off" title="Granted by another owner">${esc(DB.brand(b).name)}</span>`).join("")}</td>
          <td class="${m.active ? "tag-active" : "tag-off"}">● ${m.active ? "Active" : "Deactivated"}</td>
          <td><select class="ctl" data-store style="width:auto;padding:.3rem" ${excl ? "" : "disabled title=\"Shared with another owner\""}>${st.map((s) => `<option value="${s.id}" ${s.id === m.store_id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
            <button class="btn" data-toggle ${excl ? "" : "disabled title=\"Shared with another owner\""}>${m.active ? "Deactivate" : "Activate"}</button></td></tr>`; }).join("")}
        </tbody></table></div><div class="msg" id="tMsg" role="status" aria-live="polite"></div>` : `<div class="empty">No managers yet — hit <b>Add store manager</b> to onboard your first one.</div>`}
      </div>

      <details class="panel own-in" id="stock"><summary class="own-sum"><h2>Stock by store <small>read-only — managers edit it</small></h2></summary>
        <div class="gridwrap"><table class="tbl"><thead><tr><th>Brand</th>${st.map((s) => `<th>${esc(s.name)}</th>`).join("")}<th>Total</th></tr></thead><tbody>
        ${brands.map((b) => { const per = st.map((s) => DB.brandUnits(b, s.id)); return `<tr><td><b>${esc(DB.brand(b).name)}</b></td>${per.map((n) => `<td>${n}</td>`).join("")}<td><b>${per.reduce((a, c) => a + c, 0)}</b></td></tr>`; }).join("")}
        </tbody></table></div></details>`;
    intro(); fresh = null;
  }

  /* one-time entrance + count-up (re-renders after edits stay calm) */
  function intro() {
    if (render.done || !G) { render.done = true; return; }
    render.done = true;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".own-hero .tag", { y: 16, opacity: 0, duration: .5 })
      .from(".own-title .ln i", { yPercent: 110, duration: .85, stagger: .12 }, "-=.2")
      .from(".own-hero .own-in", { y: 22, opacity: 0, duration: .6, stagger: .1 }, "-=.5")
      .from(".own-hero__art .own-float", { scale: 0, opacity: 0, duration: .9, stagger: .09, ease: "back.out(1.5)", clearProps: "opacity,scale" }, 0.15)
      .from("body > .nav", { y: -60, opacity: 0, duration: .6 }, 0);
    gsap.from("#app > .own-in, .cards.own-in .stat, .own-brand", { scrollTrigger: undefined, y: 28, opacity: 0, duration: .65, stagger: .06, ease: "power3.out", delay: .55, clearProps: "all" });
    $$("[data-n]").forEach((el) => { const n = +el.textContent.replace(/,/g, ""); if (n < 1) return; const o = { v: 0 }; gsap.to(o, { v: n, duration: 1.2, delay: .8, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString()) }); });
    /* mouse parallax on the floating art */
    $(".own-hero").addEventListener("mousemove", (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; gsap.to(".own-hero__art", { x: x * 26, y: y * 18, duration: 1, ease: "power2.out", overwrite: "auto" }); });
  }

  /* ---------------- popup ---------------- */
  const modal = document.createElement("div");
  modal.className = "own-modal"; modal.hidden = true;
  modal.innerHTML = `
    <div class="own-modal__bg" data-close></div>
    <div class="own-modal__card" role="dialog" aria-modal="true" aria-labelledby="mTitle">
      <div class="own-float own-modal__star">${App.starburst(16)}</div>
      <div class="own-float own-modal__shoe"><img src="${HERO.stackC}" alt=""></div>
      <button class="own-modal__x" data-close aria-label="Close">✕</button>
      <h2 id="mTitle">Add a store manager</h2>
      <ol class="steps" aria-label="Progress"><li id="s1" class="on"><i>1</i>Details</li><li id="s2"><i>2</i>Store</li><li id="s3"><i>3</i>Brands</li></ol>
      <form id="onb" class="form-row" novalidate autocomplete="off">
        <div><label for="mName">Full name</label><input class="ctl" id="mName" placeholder="e.g. Jamie Cruz"></div>
        <div><label for="mEmail">Email</label><input class="ctl" id="mEmail" type="email" placeholder="manager@store.com"><div class="msg" id="mHint" aria-live="polite"></div></div>
        <div id="newOnly" class="form-row">
          <div><label for="mPass">Temporary password</label><div class="passrow"><input class="ctl" id="mPass" type="text" placeholder="min 6 characters"><button type="button" class="btn" id="gen">Generate</button></div></div>
          <div><span class="flabel">Store</span><div class="storepills" id="mStore">${stores().map((s, i) => `<label><input type="radio" name="store" value="${s.id}" ${i === 0 ? "checked" : ""}><span><b>${esc(s.name)}</b>${esc(s.city)}</span></label>`).join("")}</div></div>
        </div>
        <div><span class="flabel">Brands this manager can handle</span><div class="checks" id="mBrands"></div></div>
        <div class="own-modal__foot"><button type="button" class="btn" data-close>Cancel</button><button class="own-btn own-btn--main" type="submit" id="mGo">Add manager →</button></div>
        <div class="msg" id="mMsg" role="status" aria-live="polite"></div>
      </form>
    </div>`;
  document.body.appendChild(modal);
  const form = $("#onb", modal);

  const fillBrands = () => { $("#mBrands", modal).innerHTML = myBrands().map((b) => `<label><input type="checkbox" value="${b}" ${sel === b ? "checked" : ""}> ${esc(DB.brand(b).name)}</label>`).join(""); };
  function hint() {
    const u = DB.userByEmail($("#mEmail", modal).value), h = $("#mHint", modal), nw = $("#newOnly", modal);
    if (u && u.role === "manager") { h.className = "msg ok"; h.textContent = `Existing manager (${u.name}, ${DB.store(u.store_id).name}) — they'll just be granted the selected brands.`; nw.style.display = "none"; }
    else if (u) { h.className = "msg bad"; h.textContent = `That email is already a ${u.role} account.`; nw.style.display = ""; }
    else { h.textContent = ""; nw.style.display = ""; }
    progress();
  }
  function progress() {
    const e = $("#mEmail", modal).value, existing = (DB.userByEmail(e) || {}).role === "manager";
    const d = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && (existing || ($("#mName", modal).value.trim() && $("#mPass", modal).value.length >= 6));
    const b = $$("#mBrands input:checked", modal).length > 0;
    $("#s1", modal).className = d ? "done" : "on"; $("#s2", modal).className = d ? (b ? "done" : "on") : ""; $("#s3", modal).className = d ? (b ? "done" : "") : "";
    if (d && !b) $("#s3", modal).className = "on";
  }
  form.addEventListener("input", hint); form.addEventListener("change", progress);
  $("#gen", modal).onclick = () => { const c = "abcdefghjkmnpqrstuvwxyz23456789"; $("#mPass", modal).value = Array.from({ length: 8 }, () => c[Math.floor(Math.random() * c.length)]).join(""); progress(); };

  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement; form.reset(); fillBrands(); $("#mMsg", modal).textContent = ""; hint();
    modal.hidden = false; document.body.style.overflow = "hidden";
    if (G) { gsap.fromTo(".own-modal__bg", { opacity: 0 }, { opacity: 1, duration: .3 }); gsap.fromTo(".own-modal__card", { y: 60, scale: .86, opacity: 0, rotation: -2 }, { y: 0, scale: 1, opacity: 1, rotation: 0, duration: .6, ease: "back.out(1.6)" }); gsap.from(".own-modal__card > .own-float", { scale: 0, rotation: -90, duration: .7, delay: .25, stagger: .1, ease: "back.out(2)" }); gsap.from(".own-modal__card form > *", { y: 14, opacity: 0, duration: .4, stagger: .05, delay: .2, clearProps: "all" }); }
    setTimeout(() => $("#mName", modal).focus(), 80);
  }
  function close(cb) {
    const done = () => { modal.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); cb && cb(); };
    if (!G) return done();
    gsap.to(".own-modal__card", { y: 30, scale: .94, opacity: 0, duration: .25, ease: "power2.in" }); gsap.to(".own-modal__bg", { opacity: 0, duration: .28, onComplete: done });
  }
  document.addEventListener("keydown", (e) => { if (!modal.hidden && e.key === "Escape") close(); });

  function confetti(x, y) {
    if (reduce) return;
    const cols = ["#0a0a0a", "#fff", "#cfc9c1", "#8d8d8d", "#ece9e4"];
    for (let i = 0; i < 34; i++) {
      const p = document.createElement("i"); p.className = "own-conf"; p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 5]}`; document.body.appendChild(p);
      const a = Math.random() * 6.283, d = 80 + Math.random() * 170;
      p.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 100}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => p.remove();
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#mMsg", modal), brands = $$("#mBrands input:checked", modal).map((i) => i.value), st = $("input[name=store]:checked", modal);
    try {
      const r = DB.onboardManager(me.id, { name: $("#mName", modal).value, email: $("#mEmail", modal).value, password: $("#mPass", modal).value, store_id: st && st.value, brands });
      const b = $("#mGo", modal).getBoundingClientRect(); confetti(b.left + b.width / 2, b.top);
      fresh = r.user.id;
      close(() => { render(); App.toast(r.created ? `${r.user.name} added to ${DB.store(r.user.store_id).name}.` : `Granted ${r.added} brand${r.added === 1 ? "" : "s"} to ${r.user.name}.`);
        const row = $(`[data-m="${r.user.id}"]`); if (row) { row.scrollIntoView({ behavior: "smooth", block: "center" }); if (G) gsap.from(row, { x: -50, opacity: 0, duration: .7, ease: "power3.out", clearProps: "all" }); } });
    } catch (er) { msg.className = "msg bad"; msg.textContent = er.userMessage || er.message; if (G) gsap.fromTo(".own-modal__card", { x: -12 }, { x: 0, duration: .6, ease: "elastic.out(1,.25)" }); }
  });

  /* ---------------- page events ---------------- */
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open]")) return open();
    if (e.target.closest("[data-close]")) return close();
    const chip = e.target.closest("[data-b]"); if (chip) { sel = chip.dataset.b; render(); return; }
    const rev = e.target.closest("[data-rev]"), row = e.target.closest("[data-m]");
    try {
      if (rev) { const m = DB.user(+row.dataset.m); if (!confirm(`Revoke ${DB.brand(rev.dataset.rev).name} from ${m.name}?`)) return; DB.revokeBrand(me.id, m.id, rev.dataset.rev); render(); $("#tMsg").className = "msg ok"; $("#tMsg").textContent = "Access revoked."; }
      if (e.target.closest("[data-toggle]")) { const m = DB.user(+row.dataset.m); DB.setManagerActive(me.id, m.id, !m.active); render(); $("#tMsg").className = "msg ok"; $("#tMsg").textContent = `${m.name} ${m.active ? "activated" : "deactivated"}.`; }
    } catch (er) { const t = $("#tMsg"); if (t) { t.className = "msg bad"; t.textContent = er.userMessage || er.message; } else alert(er.userMessage); }
  });
  document.addEventListener("change", (e) => {
    if (!e.target.matches("[data-store]")) return;
    const row = e.target.closest("[data-m]");
    try { DB.reassignStore(me.id, +row.dataset.m, e.target.value); render(); $("#tMsg").className = "msg ok"; $("#tMsg").textContent = "Store reassigned."; } catch (er) { $("#tMsg").className = "msg bad"; $("#tMsg").textContent = er.userMessage; render(); }
  });
  App.onRefresh(() => render());
  render();
})();
