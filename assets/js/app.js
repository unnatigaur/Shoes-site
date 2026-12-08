/* Shared helpers: auth (in-memory + sessionStorage), nav, footer, starburst, bag, toast. */
(function () {
  const KEY = "sole_user", BAG = "sole_bag";
  const App = (window.App = {});

  App.user = () => { try { const u = JSON.parse(sessionStorage.getItem(KEY)); if (!u) return null; if (window.DB) { const f = DB.user(u.id); if (!f || !f.active) { sessionStorage.removeItem(KEY); return null; } return { id: f.id, email: f.email, name: f.name, role: f.role, store_id: f.store_id }; } return u; } catch (e) { return null; } };
  App.login = (u) => sessionStorage.setItem(KEY, JSON.stringify({ id: u.id, email: u.email, name: u.name, role: u.role }));
  App.logout = () => { sessionStorage.removeItem(KEY); sessionStorage.removeItem(BAG); location.href = "index.html"; };
  App.homeFor = (role) => ({ owner: "owner.html", manager: "manager.html" }[role] || "home.html");
  /* Route guard: no session → login; wrong role → that role's own home. */
  App.guard = (role) => {
    const u = App.user();
    if (!u) { location.replace("index.html"); return false; }
    if (role && u.role !== role) { location.replace(App.homeFor(u.role)); return false; }
    return true;
  };
  App.bag = () => { try { return JSON.parse(sessionStorage.getItem(BAG)) || []; } catch (e) { return []; } };
  App.setBag = (b) => { sessionStorage.setItem(BAG, JSON.stringify(b)); App.paintBag(); };
  App.addToBag = (item) => App.setBag(App.bag().concat([item]));
  App.paintBag = () => document.querySelectorAll(".bag-count").forEach((el) => { const n = App.bag().length; el.textContent = n; el.style.display = n ? "grid" : "none"; });
  App.scope = () => sessionStorage.getItem("sole_store") || "all";
  App.setScope = (v) => sessionStorage.setItem("sole_store", v);
  App.scopeLabel = () => (App.scope() === "all" ? "all stores" : DB.store(App.scope()).name);
  App.brand = (slug) => DB.brand(slug);
  App.pad = (n) => String(n).padStart(2, "0");
  App.money = (n) => "$" + n.toFixed(2);
  App.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  App.arrow = '<svg viewBox="0 0 26 10" fill="none" stroke="currentColor" stroke-width="1"><path d="M0 5h25M21 1l4 4-4 4"/></svg>';

  /* spiky black starburst (matches the reference) */
  App.starburst = (n = 22) => {
    let p = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, w = 0.07, r = i % 2 ? 0.8 : 1;
      const pt = (ang, rad) => (50 + Math.cos(ang) * rad * 50).toFixed(2) + "," + (50 + Math.sin(ang) * rad * 50).toFixed(2);
      p += `<polygon points="${pt(a - w, 0.08)} ${pt(a, r)} ${pt(a + w, 0.08)}"/>`;
    }
    return `<svg class="starburst" viewBox="0 0 100 100" fill="#0a0a0a" aria-hidden="true">${p}</svg>`;
  };

  App.toast = (msg) => {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(App._t); App._t = setTimeout(() => t.classList.remove("on"), 2200);
  };

  App.nav = (active) => `
  <header class="nav"><div class="wrap nav__in">
    <a class="logo" href="home.html">S<i>O</i>LE</a>
    <nav class="nav__links" aria-label="Main">
      <a href="home.html" class="${active === "home" ? "on" : ""}">All Brands</a>
      <a href="home.html#brands">Featured</a><a href="home.html#sale">Sale</a><a href="home.html#explore">Explore</a>
    </nav>
    <div class="nav__tools">
      <label class="search" id="navSearch" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span class="sr">Search brands</span><input id="q" type="search" placeholder="Search brands" autocomplete="off"></label>
      <label class="storepick" title="Choose which store's stock you see"><span class="sr">Store</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18"/></svg><select id="storeSel">${["all"].concat(DB.t().stores.map((x) => x.id)).map((v) => `<option value="${v}" ${String(v) === App.scope() ? "selected" : ""}>${v === "all" ? "All stores" : DB.store(v).name}</option>`).join("")}</select></label>
      <a class="who" href="orders.html">Hi, ${App.esc(App.user().name)}</a>
      <button class="icon-btn" id="bagBtn" aria-label="Bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span class="bag-count" style="display:none">0</span></button>
      <button class="logout" id="logout">Log out</button>
    </div></div></header>`;

  App.footer = () => `
  <footer class="footer"><div class="wrap">
    <div class="footer__brand"><span class="logo">S<i>O</i>LE</span></div>
    <div class="footer__cols">
      <div><h4>Chat With Us</h4><ul><li><a href="#">About Us</a></li><li><a href="#">Contact Us</a></li><li><a href="#">Order</a></li></ul></div>
      <div><div class="social" aria-label="Social">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8V6.5c0-.7.3-1 1-1h2V2h-3c-3 0-4.2 1.8-4.2 4.2V8H7.5v3.6H9.8V22H14V11.6h2.8L17.3 8H14Z"/></svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor"/></svg>
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 5.9c-.7.3-1.5.5-2.4.7.9-.5 1.5-1.3 1.8-2.3-.8.5-1.7.8-2.6 1A4.1 4.1 0 0 0 11.8 9C8.4 8.9 5.4 7.3 3.4 4.8c-1 1.8-.5 4.2 1.3 5.4-.7 0-1.3-.2-1.9-.5 0 2 1.4 3.7 3.3 4.1-.6.2-1.2.2-1.9.1.5 1.700 2.100 2.900 3.900 2.900A8.300 8.300 0 0 1 2 18.100 11.700 11.700 0 0 0 8.300 20c7.600 0 11.900-6.400 11.600-12.200.8-.6 1.500-1.300 2.100-1.900Z"/></svg></div>
        <h4>Contact Us</h4>
        <form id="newsletter"><label class="sr" for="nl">Email</label><input id="nl" type="email" placeholder="Enter email here" required><button class="btn-black" type="submit">Send Email</button></form></div>
      <div><h4>Help</h4><ul><li><a href="#">Order Tracking</a></li><li><a href="#">Shopping Security</a></li><li><a href="#">Returns</a></li></ul></div>
    </div>
    <small>Demo store — a static portfolio project. Brand names belong to their owners.<br>Sneaker artwork is illustrated for this demo.</small>
  </div></footer>`;

  /* live refresh: pages register a renderer; it runs when stock changes (this or another tab) or the store changes */
  App._r = [];
  App.onRefresh = (f) => App._r.push(f);
  App.refresh = () => App._r.forEach((f) => f());
  if (window.DB) DB.onChange(() => App.refresh());

  App.adminMount = (title, sub) => {
    const u = App.user();
    document.body.insertAdjacentHTML("afterbegin", `
    <header class="nav nav--admin"><div class="wrap nav__in">
      <a class="logo" href="${App.homeFor(u.role)}">S<i>O</i>LE</a><span class="role-badge">${App.esc(title)}</span>
      <span class="nav__sub">${sub || ""}</span>
      <div class="nav__tools"><span class="who">${App.esc(u.name)}</span><button class="logout" id="resetDb" title="Restore the original dummy data">Reset demo data</button><button class="logout" id="logout">Log out</button></div>
    </div></header>`);
    document.getElementById("logout").onclick = App.logout;
    document.getElementById("resetDb").onclick = () => { if (confirm("Reset all demo data (users, stock, orders) to the original seed?")) { DB.reset(); location.reload(); } };
  };

  App.mount = (active) => {
    document.body.insertAdjacentHTML("afterbegin", App.nav(active));
    document.body.insertAdjacentHTML("beforeend", App.footer());
    document.getElementById("logout").onclick = App.logout;
    document.getElementById("bagBtn").onclick = () => (location.href = "bag.html");
    document.getElementById("storeSel").onchange = (e) => { App.setScope(e.target.value); App.refresh(); };
    document.getElementById("newsletter").onsubmit = (e) => { e.preventDefault(); e.target.reset(); App.toast("Thanks — we'll be in touch."); };
    App.paintBag();
  };
})();
