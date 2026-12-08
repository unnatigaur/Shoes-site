(function () {
  if (!App.guard("owner")) return;
  const me = App.user(), esc = App.esc, $ = (s) => document.querySelector(s);
  const myBrands = () => DB.ownerBrands(me.id);
  let sel = "all"; // "all" or brand slug
  App.adminMount("Owner", `${myBrands().length} brands`);

  const stores = () => DB.t().stores;
  const scoped = () => (sel === "all" ? myBrands() : [sel]);

  function render() {
    const brands = scoped(), st = stores();
    // stock stats across scoped brands, all stores
    let units = 0, low = 0, out = 0;
    DB.t().inventory.forEach((r) => { const s = DB.shoe(r.shoe_id); if (!brands.includes(s.brand)) return; units += r.qty; if (r.qty === 0) out++; else if (r.qty <= DB.LOW) low++; });
    const mgrs = DB.managersForOwner(me.id);
    const hadForm = $("#onb"), keep = hadForm ? { n: $("#mName").value, e: $("#mEmail").value, p: $("#mPass").value, s: $("#mStore").value, b: [...document.querySelectorAll("#mBrands input:checked")].map((i) => i.value) } : null;
    $("#app").innerHTML = `
      <h1>Brands &amp; managers</h1>
      <p class="admin__lede">You manage ${myBrands().length} brand${myBrands().length === 1 ? "" : "s"}. Onboard store managers, choose which of your brands each can handle, and watch stock across stores. Managers edit the stock; customers see it instantly.</p>
      <div class="tabs" role="group" aria-label="Brand filter"><button class="chip ${sel === "all" ? "on" : ""}" data-b="all">All my brands</button>${myBrands().map((b) => `<button class="chip ${sel === b ? "on" : ""}" data-b="${b}">${esc(DB.brand(b).name)}</button>`).join("")}</div>
      <div class="cards">
        <div class="stat"><b>${brands.length}</b><span>Brands</span></div>
        <div class="stat"><b>${units.toLocaleString()}</b><span>Units in stock</span></div>
        <div class="stat warn"><b>${low}</b><span>Low-stock lines (≤${DB.LOW})</span></div>
        <div class="stat bad"><b>${out}</b><span>Out-of-stock lines</span></div>
      </div>

      <div class="panel"><h2>Stock by store <small>read-only — managers edit it</small></h2>
        <div class="gridwrap"><table class="tbl"><thead><tr><th>Brand</th>${st.map((s) => `<th>${esc(s.name)}</th>`).join("")}<th>Total</th></tr></thead><tbody>
        ${brands.map((b) => { const per = st.map((s) => DB.brandUnits(b, s.id)); return `<tr><td><b>${esc(DB.brand(b).name)}</b></td>${per.map((n) => `<td>${n}</td>`).join("")}<td><b>${per.reduce((a, c) => a + c, 0)}</b></td></tr>`; }).join("")}
        </tbody></table></div></div>

      <div class="grid2">
        <div class="panel"><h2>Onboard a store manager</h2>
          <form id="onb" class="form-row" novalidate>
            <div><label for="mName">Full name</label><input class="ctl" id="mName" placeholder="e.g. Jamie Cruz" autocomplete="off"></div>
            <div><label for="mEmail">Email</label><input class="ctl" id="mEmail" type="email" placeholder="manager@store.com" autocomplete="off"><div class="msg" id="mHint" aria-live="polite"></div></div>
            <div id="newOnly" class="form-row">
              <div><label for="mPass">Temporary password</label><input class="ctl" id="mPass" type="text" placeholder="min 6 characters" autocomplete="off"></div>
              <div><label for="mStore">Store</label><select class="ctl" id="mStore">${st.map((s) => `<option value="${s.id}">${esc(s.name)} — ${esc(s.city)}</option>`).join("")}</select></div>
            </div>
            <div><span class="flabel">Brands this manager can handle</span><div class="checks" id="mBrands">${myBrands().map((b) => `<label><input type="checkbox" value="${b}" ${sel === b ? "checked" : ""}> ${esc(DB.brand(b).name)}</label>`).join("")}</div></div>
            <button class="btn btn--solid" type="submit">Onboard manager</button><div class="msg" id="mMsg" role="status" aria-live="polite"></div>
          </form></div>

        <div class="panel"><h2>Your managers <small>${mgrs.length} total</small></h2>
          ${mgrs.length ? `<div class="gridwrap"><table class="tbl"><thead><tr><th>Manager</th><th>Store</th><th>Brands</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          ${mgrs.map((m) => { const excl = DB.exclusiveTo(me.id, m.id), mine = myBrands(); return `<tr data-m="${m.id}">
            <td><b>${esc(m.name)}</b><br><span style="color:#666;font-size:.66rem">${esc(m.email)}</span></td>
            <td>${esc(DB.store(m.store_id).name)}</td>
            <td>${DB.managerBrands(m.id).map((b) => mine.includes(b) ? `<span class="pill">${esc(DB.brand(b).name)} <button data-rev="${b}" aria-label="Revoke ${esc(DB.brand(b).name)}" title="Revoke access">×</button></span>` : `<span class="pill off" title="Granted by another owner">${esc(DB.brand(b).name)}</span>`).join("")}</td>
            <td class="${m.active ? "tag-active" : "tag-off"}">${m.active ? "Active" : "Deactivated"}</td>
            <td><select class="ctl" data-store style="width:auto;padding:.3rem" ${excl ? "" : "disabled title=\"Shared with another owner\""}>${st.map((s) => `<option value="${s.id}" ${s.id === m.store_id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
              <button class="btn" data-toggle ${excl ? "" : "disabled title=\"Shared with another owner\""}>${m.active ? "Deactivate" : "Activate"}</button></td></tr>`; }).join("")}
          </tbody></table></div><div class="msg" id="tMsg" role="status" aria-live="polite"></div>` : `<div class="empty">No managers yet. Onboard your first one.</div>`}
        </div>
      </div>`;
    if (keep) { $("#mName").value = keep.n; $("#mEmail").value = keep.e; $("#mPass").value = keep.p; $("#mStore").value = keep.s; document.querySelectorAll("#mBrands input").forEach((i) => (i.checked = keep.b.includes(i.value))); }
    hint();
    if (!render.animated && window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches) { render.animated = true; gsap.from(".stat,.panel", { y: 28, opacity: 0, duration: .6, stagger: .07, ease: "power3.out", clearProps: "all" }); }
  }

  /* typing an existing manager's email switches the form to "grant access" mode */
  function hint() {
    const el = $("#mEmail"); if (!el) return;
    const u = DB.userByEmail(el.value), h = $("#mHint"), nw = $("#newOnly");
    if (u && u.role === "manager") { h.className = "msg ok"; h.textContent = `Existing manager (${u.name}, ${DB.store(u.store_id).name}) — they'll be granted the selected brands. Store stays the same.`; nw.style.display = "none"; }
    else if (u) { h.className = "msg bad"; h.textContent = `That email is already a ${u.role} account.`; nw.style.display = ""; }
    else { h.textContent = ""; nw.style.display = ""; }
  }

  document.addEventListener("input", (e) => { if (e.target.id === "mEmail") hint(); });
  document.addEventListener("click", (e) => {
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
  document.addEventListener("submit", (e) => {
    if (e.target.id !== "onb") return; e.preventDefault();
    const msg = $("#mMsg"); const brands = [...document.querySelectorAll("#mBrands input:checked")].map((i) => i.value);
    try {
      const r = DB.onboardManager(me.id, { name: $("#mName").value, email: $("#mEmail").value, password: $("#mPass").value, store_id: $("#mStore").value, brands });
      const note = r.created ? `Created manager ${r.user.name} (${DB.store(r.user.store_id).name}) with ${r.added} brand${r.added === 1 ? "" : "s"}. Share the temporary password.` : (r.added ? `Granted ${r.added} more brand${r.added === 1 ? "" : "s"} to ${r.user.name}.` : `${r.user.name} already had access to those brands.`);
      render(); $("#onb").reset(); hint(); const m2 = $("#mMsg"); m2.className = "msg ok"; m2.textContent = note;
    } catch (er) { msg.className = "msg bad"; msg.textContent = er.userMessage || er.message; }
  });
  App.onRefresh(() => { if (document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName) && document.activeElement.closest("#onb")) return; render(); });
  render();
})();
