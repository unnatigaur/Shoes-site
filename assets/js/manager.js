(function () {
  if (!App.guard("manager")) return;
  const me0 = App.user(), esc = App.esc, $ = (s) => document.querySelector(s);
  const store = DB.store(me0.store_id);
  App.adminMount("Store manager", `${esc(store.name)} · ${esc(store.city)}`);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, G = window.gsap && !reduce;
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const first = esc(me0.name.split(" ")[0]);
  const bolt = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 2v12M2 8h12"/></svg>';

  /* static landing (never re-rendered, so the floating art keeps floating) + a #main that render() redraws */
  $("#app").innerHTML = `
    <section class="own-hero">
      <div class="own-hero__copy">
        <span class="tag own-in">${esc(store.name)} · ${esc(store.city)}</span>
        <h1 class="own-title"><span class="ln"><i>Hey ${first},</i></span><span class="ln"><i>keep the shelves</i></span><span class="ln"><i><b class="outline-text">stocked.</b></i></span></h1>
        <p class="own-lede own-in" id="heroNote"></p>
        <div class="own-cta own-in">
          <button class="own-btn own-btn--main" data-edit>${bolt} Edit inventory</button>
          <button class="own-btn" data-open>Quick restock ⚡</button>
        </div>
      </div>
      <div class="own-hero__art" aria-hidden="true">
        <div class="own-float own-star">${App.starburst(22)}</div>
        <div class="own-float own-arch"><img src="${HERO.homeArch}" alt=""></div>
        <div class="own-float own-pill"><img src="${HERO.homePill}" alt=""></div>
        <div class="own-float own-chip2"><img src="${HERO.stackC}" alt=""></div>
        <div class="own-float own-dot own-dot--a"></div><div class="own-float own-dot own-dot--b"></div><div class="own-float own-ring"></div>
        <div class="own-float own-note" id="heroBadge"></div>
      </div>
    </section>
    <div class="own-strip" aria-hidden="true"><div class="own-strip__in" id="strip"></div></div>
    <div id="main"></div>`;
  function heroSync() {
    const b = brands(), n = shoes().length;
    $("#heroNote").textContent = b.length ? `You handle ${n} models across ${b.length} brand${b.length === 1 ? "" : "s"} at this store. Edit stock cell by cell, adjust in bulk, or use Quick restock — saved changes show up for customers straight away.` : "No brands are assigned to you yet. Ask your brand owner to grant access.";
    $("#heroBadge").innerHTML = `${n} models<br><b>on your shelves</b>`;
    const names = b.map((x) => DB.brand(x).name); $("#strip").innerHTML = (names.length ? names.concat(names, names, names, names) : ["Stock", "Sole"]).map((x) => `<span>${esc(x)}</span>`).join("");
    const eb = $$("[data-edit]"); eb.forEach((x) => (x.disabled = !b.length));
  }
  function intro() {
    if (intro.done) return; intro.done = true;
    if (!G) return;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".own-hero .tag", { y: 16, opacity: 0, duration: .5 })
      .from(".own-title .ln i", { yPercent: 110, duration: .85, stagger: .12 }, "-=.2")
      .from(".own-hero .own-in", { y: 22, opacity: 0, duration: .6, stagger: .1 }, "-=.5")
      .from(".own-hero__art .own-float", { scale: 0, opacity: 0, duration: .9, stagger: .09, ease: "back.out(1.5)", clearProps: "opacity,scale" }, .15)
      .from("body > .nav", { y: -60, opacity: 0, duration: .6 }, 0);
    gsap.from("#main .stat, #main .own-brand, #main .panel, #main .own-h", { y: 28, opacity: 0, duration: .65, stagger: .06, ease: "power3.out", delay: .55, clearProps: "all" });
    $$("[data-n]").forEach((el) => { const n = +el.textContent.replace(/,/g, ""); if (n < 1) return; const o = { v: 0 }; gsap.to(o, { v: n, duration: 1.2, delay: .8, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString()) }); });
    $(".own-hero").addEventListener("mousemove", (e) => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; gsap.to(".own-hero__art", { x: x * 26, y: y * 18, duration: 1, ease: "power2.out", overwrite: "auto" }); });
  }

  /* ---- quick-restock popup: stages changes into the grid, you still Save them ---- */
  const modal = document.createElement("div");
  modal.className = "own-modal"; modal.hidden = true;
  modal.innerHTML = `
    <div class="own-modal__bg" data-close></div>
    <div class="own-modal__card" role="dialog" aria-modal="true" aria-labelledby="qTitle">
      <div class="own-float own-modal__star">${App.starburst(16)}</div>
      <div class="own-float own-modal__shoe"><img src="${HERO.stackC}" alt=""></div>
      <button class="own-modal__x" data-close aria-label="Close">✕</button>
      <h2 id="qTitle">Quick restock</h2>
      <ol class="steps" aria-label="Progress"><li id="q1" class="on"><i>1</i>Model</li><li id="q2"><i>2</i>Sizes</li><li id="q3"><i>3</i>Amount</li></ol>
      <form id="qform" class="form-row" novalidate autocomplete="off">
        <div><label for="qModel">Model</label><select class="ctl" id="qModel"></select></div>
        <div><span class="flabel">Sizes (UK)</span><div class="checks" id="qSizes"></div></div>
        <div class="passrow"><div style="flex:1"><label for="qMode">Action</label><select class="ctl" id="qMode"><option value="add">Add / subtract</option><option value="set">Set to</option></select></div>
          <div style="flex:1"><label for="qVal">Amount</label><input class="ctl" id="qVal" type="number" step="1" value="5"></div></div>
        <div class="msg" id="qMsg" role="status" aria-live="polite"></div>
        <div class="own-modal__foot"><button type="button" class="btn" data-close>Cancel</button><button class="own-btn own-btn--main" type="submit">Stage changes →</button></div>
      </form>
    </div>`;
  document.body.appendChild(modal);
  const qprog = () => {
    const sz = $$("#qSizes input:checked", modal).length, v = $("#qVal", modal).value !== "";
    $("#q1", modal).className = "done"; $("#q2", modal).className = sz ? "done" : "on"; $("#q3", modal).className = sz && v ? "on" : "";
  };
  modal.addEventListener("input", qprog); modal.addEventListener("change", qprog);
  let lastFocus = null;
  function openQ() {
    lastFocus = document.activeElement;
    $("#qModel", modal).innerHTML = shoes().map((s) => `<option value="${s.id}">${esc(DB.brand(s.brand).name)} — ${esc(s.name)}</option>`).join("");
    $("#qSizes", modal).innerHTML = `<label><input type="checkbox" id="qAll" checked> All sizes</label>` + DB.SIZES.map((z) => `<label><input type="checkbox" value="${z}" checked> ${z}</label>`).join("");
    $("#qMsg", modal).textContent = ""; qprog();
    modal.hidden = false; document.body.style.overflow = "hidden";
    if (G) { gsap.fromTo(".own-modal__bg", { opacity: 0 }, { opacity: 1, duration: .3 }); gsap.fromTo(".own-modal__card", { y: 60, scale: .86, opacity: 0, rotation: -2 }, { y: 0, scale: 1, opacity: 1, rotation: 0, duration: .6, ease: "back.out(1.6)" }); gsap.from(".own-modal__card > .own-float", { scale: 0, rotation: -90, duration: .7, delay: .25, stagger: .1, ease: "back.out(2)" }); gsap.from(".own-modal__card form > *", { y: 14, opacity: 0, duration: .4, stagger: .05, delay: .2, clearProps: "all" }); }
    setTimeout(() => $("#qModel", modal).focus(), 80);
  }
  function closeQ(cb) {
    const done = () => { modal.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); cb && cb(); };
    if (!G) return done();
    gsap.to(".own-modal__card", { y: 30, scale: .94, opacity: 0, duration: .25, ease: "power2.in" }); gsap.to(".own-modal__bg", { opacity: 0, duration: .28, onComplete: done });
  }
  document.addEventListener("keydown", (e) => { if (!modal.hidden && e.key === "Escape") closeQ(); });
  $("#qSizes", modal).addEventListener("change", (e) => {
    const boxes = $$("#qSizes input[value]", modal);
    if (e.target.id === "qAll") boxes.forEach((b) => (b.checked = e.target.checked)); else $("#qAll", modal).checked = boxes.every((b) => b.checked);
  });
  function confetti(x, y) {
    if (reduce) return;
    const cols = ["#0a0a0a", "#fff", "#cfc9c1", "#8d8d8d", "#ece9e4"];
    for (let i = 0; i < 34; i++) {
      const p = document.createElement("i"); p.className = "own-conf"; p.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % 5]}`; document.body.appendChild(p);
      const a = Math.random() * 6.283, d = 80 + Math.random() * 170;
      p.animate([{ transform: "translate(0,0) rotate(0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 100}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => p.remove();
    }
  }
  $("#qform", modal).addEventListener("submit", (e) => {
    e.preventDefault();
    const id = $("#qModel", modal).value, sizes = $$("#qSizes input[value]:checked", modal).map((i) => +i.value), v = parseInt($("#qVal", modal).value, 10), mode = $("#qMode", modal).value, msg = $("#qMsg", modal);
    if (!id) { msg.className = "msg bad"; msg.textContent = "No models to restock."; return; }
    if (!sizes.length) { msg.className = "msg bad"; msg.textContent = "Pick at least one size."; if (G) gsap.fromTo(".own-modal__card", { x: -12 }, { x: 0, duration: .6, ease: "elastic.out(1,.25)" }); return; }
    if (Number.isNaN(v)) { msg.className = "msg bad"; msg.textContent = "Enter a whole number."; return; }
    sizes.forEach((z) => { const cur = +val(id, z) || 0, next = Math.min(999, Math.max(0, mode === "set" ? v : cur + v)); if (next === orig(id, z)) st.edits.delete(key(id, z)); else st.edits.set(key(id, z), next); });
    st.editing = true; st.f = { cat: "", brand: "", size: "", price: "", status: "", q: DB.shoe(id).name };
    const b = $(".own-modal__card .own-btn--main", modal).getBoundingClientRect(); confetti(b.left + b.width / 2, b.top);
    closeQ(() => { render(); App.toast(`${sizes.length} size${sizes.length === 1 ? "" : "s"} staged — review, then Save changes.`); const g = $("#grid"); if (g) g.scrollIntoView({ behavior: "smooth", block: "start" }); });
  });

  const BANDS = { "": "Any price", lt80: "Under $80", "80-120": "$80 – $120", "120-160": "$120 – $160", gt160: "$160+" };
  const inBand = (p, b) => !b || (b === "lt80" ? p < 80 : b === "80-120" ? p >= 80 && p < 120 : b === "120-160" ? p >= 120 && p < 160 : p >= 160);
  const st = { editing: false, f: { cat: "", brand: "", size: "", price: "", status: "", q: "" }, edits: new Map(), bulk: { mode: "add", val: 1 } };
  const key = (id, sz) => id + "|" + sz;
  const brands = () => DB.managerBrands(me0.id);                 // always re-read: owners can revoke live
  const shoes = () => DB.t().shoes.filter((s) => brands().includes(s.brand));
  const orig = (id, sz) => DB.qty(id, sz, store.id);
  const val = (id, sz) => (st.edits.has(key(id, sz)) ? st.edits.get(key(id, sz)) : orig(id, sz));
  const sizesShown = () => (st.f.size ? [+st.f.size] : DB.SIZES);
  const cellStatus = (q) => (q === 0 ? "out" : q <= DB.LOW ? "low" : "in");

  function rows() {
    const f = st.f, q = f.q.trim().toLowerCase();
    return shoes().filter((s) => (!f.cat || s.category === f.cat) && (!f.brand || s.brand === f.brand) && inBand(s.price, f.price) && (!q || s.name.toLowerCase().includes(q))
      && (!f.status || sizesShown().some((sz) => cellStatus(orig(s.id, sz)) === f.status)));
  }
  const visibleCells = () => { const out = []; rows().forEach((s) => sizesShown().forEach((sz) => { if (!st.f.status || cellStatus(orig(s.id, sz)) === st.f.status) out.push([s.id, sz]); })); return out; };

  function render() {
    const active = document.activeElement, keepFocus = active && active.dataset && active.dataset.cell ? active.dataset.cell : null, fq = active && active.id === "fq";
    const all = shoes(); let units = 0, low = 0, out = 0;
    all.forEach((s) => DB.SIZES.forEach((sz) => { const q = orig(s.id, sz); units += q; if (!q) out++; else if (q <= DB.LOW) low++; }));
    const R = rows(), sz = sizesShown(), cats = [...new Set(all.map((s) => s.category))].sort();
    const log = DB.t().audit_log.filter((l) => l.store_id === store.id).slice(0, 12);
    $("#main").innerHTML = `
      <h2 class="own-h own-in" style="margin-top:.4rem">Your brands</h2>
      <div class="own-brands own-in">
        <button class="own-brand ${st.f.brand === "" ? "on" : ""}" data-fb=""><b>All</b><span>${brands().length} brand${brands().length === 1 ? "" : "s"}</span></button>
        ${brands().map((b) => `<button class="own-brand ${st.f.brand === b ? "on" : ""}" data-fb="${b}"><img src="${DB.brand(b).cover}" alt=""><b>${esc(DB.brand(b).name)}</b><span>${DB.shoesOf(b).length} models</span></button>`).join("")}
      </div>
      <div class="cards">
        <div class="stat"><b data-n>${units.toLocaleString()}</b><span>Units in this store</span></div>
        <div class="stat"><b data-n>${all.length}</b><span>Models handled</span></div>
        <div class="stat warn"><b data-n>${low}</b><span>Low-stock lines (≤${DB.LOW})</span></div>
        <div class="stat bad"><b data-n>${out}</b><span>Out-of-stock lines</span></div>
      </div>
      <div class="panel" id="grid">
        ${st.editing ? `<span class="badge low" style="font-size:.7rem;display:inline-block;margin-bottom:.8rem">Editing mode</span>` : ""}
        <div class="mbar">
          <div><label class="flabel" for="fCat">Category</label><select class="ctl" id="fCat"><option value="">All categories</option>${cats.map((c) => `<option ${st.f.cat === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
          <div><label class="flabel" for="fBrand">Brand</label><select class="ctl" id="fBrand"><option value="">All my brands</option>${brands().map((b) => `<option value="${b}" ${st.f.brand === b ? "selected" : ""}>${esc(DB.brand(b).name)}</option>`).join("")}</select></div>
          <div><label class="flabel" for="fSize">Size (UK)</label><select class="ctl" id="fSize"><option value="">All sizes</option>${DB.SIZES.map((s) => `<option ${+st.f.size === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
          <div><label class="flabel" for="fPrice">Price</label><select class="ctl" id="fPrice">${Object.entries(BANDS).map(([k, v]) => `<option value="${k}" ${st.f.price === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
          <div><label class="flabel" for="fStatus">Stock level</label><select class="ctl" id="fStatus">${[["", "Any level"], ["in", "In stock"], ["low", "Low (≤" + DB.LOW + ")"], ["out", "Out of stock"]].map(([k, v]) => `<option value="${k}" ${st.f.status === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
          <div class="grow"><label class="flabel" for="fq">Search model</label><input class="ctl" id="fq" value="${esc(st.f.q)}" placeholder="e.g. Air Max" autocomplete="off"></div>
          <div style="flex:0 0 auto;min-width:0"><button class="btn" id="clr">Clear filters</button></div>
        </div>
        ${st.editing ? `<div class="bulk"><b>Bulk adjust</b>
          <select class="ctl" id="bMode"><option value="add" ${st.bulk.mode === "add" ? "selected" : ""}>Add / subtract</option><option value="set" ${st.bulk.mode === "set" ? "selected" : ""}>Set to</option></select>
          <input class="ctl" id="bVal" type="number" step="1" value="${st.bulk.val}" style="width:90px" aria-label="Bulk value">
          <button class="btn" id="bApply">Apply to ${visibleCells().length} cells</button>
          <span style="font-size:.66rem;color:#555">Applies to the cells shown by the filters above (sizes are never pushed below 0).</span></div>` : ""}
        <div style="font-size:.7rem;color:#555;margin-bottom:.5rem">${R.length} of ${all.length} models · ${sz.length === 1 ? "UK " + sz[0] : "all sizes"}</div>
        ${R.length ? `<div class="gridwrap"><table class="tbl"><thead><tr><th>Model</th><th>Category</th><th>Price</th>${sz.map((s) => `<th class="sg-cell">UK ${s}</th>`).join("")}<th>Total</th></tr></thead><tbody>
        ${R.map((s) => `<tr><td><div class="cellname"><img class="thumb" src="${s.img}" alt=""><div><b>${esc(s.name)}</b><span>${esc(DB.brand(s.brand).name)}</span></div></div></td><td>${esc(s.category)}</td><td>${App.money(s.price)}</td>
          ${sz.map((z) => { const v = val(s.id, z), d = st.edits.has(key(s.id, z)); return `<td class="sg-cell"><input class="qty ${d ? "dirty" : ""} q${v <= 1 ? v : ""}" type="number" min="0" max="999" step="1" data-cell="${s.id}|${z}" value="${v}" ${st.editing ? "" : "readonly tabindex=-1"} aria-label="${esc(s.name)} UK ${z}"></td>`; }).join("")}
          <td><b>${sz.reduce((n, z) => n + (+val(s.id, z) || 0), 0)}</b></td></tr>`).join("")}
        </tbody></table></div>` : `<div class="empty">No models match these filters.</div>`}
        ${st.editing ? `<div class="savebar"><span id="dirtyN"></span><span id="saveErr" style="color:#ffb4b4"></span><span style="flex:1"></span><button class="btn" id="discard">Discard</button><button class="btn btn--solid" id="save">Save changes</button></div>` : ""}
      </div>
      <div class="panel"><h2>Recent changes <small>this store</small></h2>${log.length ? `<ul class="log">${log.map((l) => `<li><time>${new Date(l.at).toLocaleString()}</time><b>${esc(l.user)}</b> ${esc(DB.shoe(l.shoe_id).name)} · UK ${l.size}: ${l.from} → <b>${l.to}</b></li>`).join("")}</ul>` : `<div class="empty">No stock edits yet.</div>`}</div>`;
    dirty(); heroSync(); intro();
    if (keepFocus) { const el = document.querySelector(`[data-cell="${keepFocus}"]`); if (el) el.focus(); }
    if (fq) { const el = $("#fq"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }

  function dirty() {
    const n = st.edits.size, el = $("#dirtyN"); if (el) el.textContent = n ? `${n} unsaved change${n === 1 ? "" : "s"}` : "No unsaved changes";
    const sv = $("#save"); if (sv) sv.disabled = !n;
  }

  /* ---- events ---- */
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open]")) return openQ();
    if (e.target.closest("[data-close]")) return closeQ();
    if (e.target.closest("[data-edit]")) { st.editing = true; render(); const g = $("#grid"); if (g) g.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const fb = e.target.closest("[data-fb]"); if (fb) { st.f.brand = fb.dataset.fb; render(); return; }
    if (e.target.id === "clr") { st.f = { cat: "", brand: "", size: "", price: "", status: "", q: "" }; render(); }
    if (e.target.id === "discard") { if (st.edits.size && !confirm("Discard all unsaved changes?")) return; st.edits.clear(); st.editing = false; render(); }
    if (e.target.id === "bApply") {
      const v = parseInt($("#bVal").value, 10); if (Number.isNaN(v)) { $("#bVal").focus(); return; }
      st.bulk = { mode: $("#bMode").value, val: v };
      visibleCells().forEach(([id, sz]) => { const cur = +val(id, sz) || 0, next = Math.min(999, Math.max(0, st.bulk.mode === "set" ? v : cur + v)); if (next === orig(id, sz)) st.edits.delete(key(id, sz)); else st.edits.set(key(id, sz), next); });
      render();
    }
    if (e.target.id === "save") {
      const bad = document.querySelector(".qty.bad"); if (bad) { $("#saveErr").textContent = "Fix the highlighted quantities (whole numbers 0–999)."; bad.focus(); return; }
      const changes = [...st.edits].map(([k, qty]) => { const [shoe_id, size] = k.split("|"); return { shoe_id, size: +size, qty }; });
      try { const n = DB.saveInventory(me0.id, changes); st.edits.clear(); st.editing = false; if (n) { const r = e.target.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top); } render(); App.toast(n ? `Saved — ${n} stock change${n === 1 ? "" : "s"} are live for customers` : "No changes to save"); }
      catch (er) { $("#saveErr").textContent = er.userMessage || er.message; }
    }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.cell) {
      const [id, sz] = t.dataset.cell.split("|"), raw = t.value.trim(), n = Number(raw), ok = raw !== "" && Number.isInteger(n) && n >= 0 && n <= 999;
      t.classList.toggle("bad", !ok);
      if (ok) { if (n === orig(id, +sz)) st.edits.delete(key(id, +sz)); else st.edits.set(key(id, +sz), n); t.classList.toggle("dirty", n !== orig(id, +sz)); const tr = t.closest("tr"); tr.lastElementChild.innerHTML = "<b>" + [...tr.querySelectorAll(".qty")].reduce((a, i) => a + (+i.value || 0), 0) + "</b>"; }
      $("#saveErr") && ($("#saveErr").textContent = ""); dirty();
    }
    if (t.id === "fq") { st.f.q = t.value; render(); }
    if (t.id === "bVal") st.bulk.val = t.value;
  });
  document.addEventListener("change", (e) => {
    const map = { fCat: "cat", fBrand: "brand", fSize: "size", fPrice: "price", fStatus: "status" };
    if (map[e.target.id]) { st.f[map[e.target.id]] = e.target.value; render(); }
    if (e.target.id === "bMode") st.bulk.mode = e.target.value;
  });
  window.addEventListener("beforeunload", (e) => { if (st.edits.size) { e.preventDefault(); e.returnValue = ""; } });

  /* live: if an owner revokes brands or someone else changes stock while we look (not while typing) */
  App.onRefresh(() => {
    const u = DB.user(me0.id); if (!u || !u.active) { location.replace("index.html"); return; }
    const a = document.activeElement; if (a && a.dataset && a.dataset.cell) return;
    [...st.edits.keys()].forEach((k) => { const [id, sz] = k.split("|"); if (!brands().includes(DB.shoe(id).brand) || st.edits.get(k) === orig(id, +sz)) st.edits.delete(k); });
    render();
  });
  render();
})();
