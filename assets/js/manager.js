(function () {
  if (!App.guard("manager")) return;
  const me0 = App.user(), esc = App.esc, $ = (s) => document.querySelector(s);
  const store = DB.store(me0.store_id);
  App.adminMount("Store manager", `${esc(store.name)} · ${esc(store.city)}`);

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
    $("#app").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:end;gap:1rem;flex-wrap:wrap">
        <div><h1>Stock · ${esc(store.name)}</h1>
          <p class="admin__lede" style="margin-bottom:0">You handle ${brands().length} brand${brands().length === 1 ? "" : "s"}: ${brands().map((b) => esc(DB.brand(b).name)).join(", ") || "none yet"}. Changes you save appear to customers immediately.</p></div>
        ${st.editing ? `<span class="badge low" style="font-size:.7rem">Editing mode</span>` : `<button class="btn btn--solid" id="editBtn" ${brands().length ? "" : "disabled"}>Edit inventory</button>`}
      </div>
      <div class="cards">
        <div class="stat"><b>${units.toLocaleString()}</b><span>Units in this store</span></div>
        <div class="stat"><b>${all.length}</b><span>Models handled</span></div>
        <div class="stat warn"><b>${low}</b><span>Low-stock lines (≤${DB.LOW})</span></div>
        <div class="stat bad"><b>${out}</b><span>Out-of-stock lines</span></div>
      </div>
      <div class="panel">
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
    dirty();
    if (keepFocus) { const el = document.querySelector(`[data-cell="${keepFocus}"]`); if (el) el.focus(); }
    if (fq) { const el = $("#fq"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }

  function dirty() {
    const n = st.edits.size, el = $("#dirtyN"); if (el) el.textContent = n ? `${n} unsaved change${n === 1 ? "" : "s"}` : "No unsaved changes";
    const sv = $("#save"); if (sv) sv.disabled = !n;
  }

  /* ---- events ---- */
  document.addEventListener("click", (e) => {
    if (e.target.id === "editBtn") { st.editing = true; render(); }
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
      try { const n = DB.saveInventory(me0.id, changes); st.edits.clear(); st.editing = false; render(); App.toast(n ? `Saved — ${n} stock change${n === 1 ? "" : "s"} are live for customers` : "No changes to save"); }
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
