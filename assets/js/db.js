/* SOLE "database": dummy relational tables persisted in localStorage.
 * Everything below really reads/writes these tables — no mocks.
 * Tables: users, stores, brands, categories, shoes, sizes, owner_brand_access,
 *         manager_brand_access, inventory, orders, order_items, audit_log.
 * NOTE: passwords are stored in plain text — fine for a demo, never for production. */
(function () {
  const KEY = "sole_db_v1", SIZES = [6, 7, 8, 9, 10, 11, 12], LOW = 4;
  const DB = (window.DB = { SIZES, LOW, KEY });
  let cache = null; const listeners = [];

  /* ---------- seed ---------- */
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const OWNERS = [
    ["Alex Rivera", "owner1@sole.com", ["nike", "jordan", "converse", "under-armour"]],
    ["Priya Shah", "owner2@sole.com", ["adidas", "puma", "reebok", "fila"]],
    ["Marco Rossi", "owner3@sole.com", ["new-balance", "saucony", "asics"]],
    ["Hana Kim", "owner4@sole.com", ["vans", "skechers", "crocs"]],
    ["Tom Baker", "owner5@sole.com", ["timberland", "dr-martens", "clarks"]],
    ["Lena Fischer", "owner6@sole.com", ["hoka", "on", "salomon"]],
  ];
  const MANAGERS = [
    ["Sam Ortega", "manager1@sole.com", 1, ["nike", "jordan", "adidas"]],
    ["Ria Patel", "manager2@sole.com", 2, ["new-balance", "vans", "puma"]],
    ["Jon Weber", "manager3@sole.com", 3, ["hoka", "on", "salomon", "crocs"]],
  ];
  function seed() {
    const t = { users: [], stores: [], brands: [], categories: [], shoes: [], sizes: SIZES.slice(), owner_brand_access: [], manager_brand_access: [], inventory: [], orders: [], order_items: [], audit_log: [], seq: { user: 1, order: 1, log: 1 } };
    t.stores = [{ id: 1, name: "Downtown", city: "New York" }, { id: 2, name: "Mall", city: "Chicago" }, { id: 3, name: "Airport", city: "Dallas" }];
    const cats = new Set();
    BRANDS.forEach((b) => {
      t.brands.push({ slug: b.slug, name: b.name, est: b.est, tagline: b.tagline, cover: b.cover });
      b.shoes.forEach((s) => { cats.add(s.category); t.shoes.push({ id: s.id, brand: b.slug, name: s.name, category: s.category, price: s.price, old: s.old, colors: s.colors, desc: s.desc, img: s.img }); });
    });
    t.categories = [...cats].sort();
    const addUser = (name, email, password, role, store_id) => { const u = { id: t.seq.user++, name, email, password, role, store_id: store_id || null, active: true }; t.users.push(u); return u; };
    addUser("Demo Customer", "demo@sole.com", "sole123", "customer");
    OWNERS.forEach(([n, e, brands]) => { const u = addUser(n, e, "owner123", "owner"); brands.forEach((b) => t.owner_brand_access.push({ owner_id: u.id, brand: b })); });
    const ownerOf = (brand) => t.owner_brand_access.find((a) => a.brand === brand).owner_id;
    MANAGERS.forEach(([n, e, store, brands]) => { const u = addUser(n, e, "manager123", "manager", store); brands.forEach((b) => t.manager_brand_access.push({ manager_id: u.id, brand: b, granted_by: ownerOf(b) })); });
    t.shoes.forEach((s) => t.stores.forEach((st) => SIZES.forEach((sz) => {
      const h = hash(s.id + "|" + st.id + "|" + sz), r = h % 100;
      const qty = r < 14 ? 0 : r < 34 ? 1 + (h >>> 8) % LOW : 5 + (h >>> 8) % 21;
      t.inventory.push({ shoe_id: s.id, size: sz, store_id: st.id, qty });
    })));
    return t;
  }

  /* ---------- persistence ---------- */
  function load() {
    if (cache) return cache;
    try { cache = JSON.parse(localStorage.getItem(KEY)); } catch (e) { cache = null; }
    if (!cache || !cache.users) { cache = seed(); persist(false); }
    return cache;
  }
  function persist(notify = true) {
    localStorage.setItem(KEY, JSON.stringify(cache));
    if (notify) listeners.forEach((f) => f());
  }
  /* other tabs: storage event; same tab: persist() calls listeners */
  window.addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; listeners.forEach((f) => f()); } });
  DB.onChange = (f) => listeners.push(f);
  DB.reset = () => { cache = seed(); persist(); };
  DB.t = () => load();

  /* ---------- helpers ---------- */
  const err = (m) => { const e = new Error(m); e.userMessage = m; throw e; };
  const byId = (id) => load().users.find((u) => u.id === id);
  DB.user = byId;
  DB.userByEmail = (email) => load().users.find((u) => u.email.toLowerCase() === String(email).toLowerCase().trim());
  DB.store = (id) => load().stores.find((s) => s.id === Number(id));
  DB.brand = (slug) => load().brands.find((b) => b.slug === slug);
  DB.shoe = (id) => load().shoes.find((s) => s.id === id);
  DB.shoesOf = (brand) => load().shoes.filter((s) => s.brand === brand);
  DB.ownerBrands = (ownerId) => load().owner_brand_access.filter((a) => a.owner_id === ownerId).map((a) => a.brand);
  DB.managerBrands = (mid) => load().manager_brand_access.filter((a) => a.manager_id === mid).map((a) => a.brand);
  DB.ownerOfBrand = (brand) => { const a = load().owner_brand_access.find((x) => x.brand === brand); return a ? byId(a.owner_id) : null; };

  /* ---------- auth ---------- */
  const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  DB.authenticate = (email, password) => {
    email = String(email).trim();
    if (!validEmail(email)) err("That email doesn't look right.");
    let u = DB.userByEmail(email);
    if (u) {
      if (u.password !== password) err("Wrong email or password.");
      if (!u.active) err("This account has been deactivated. Contact your brand owner.");
      return u;
    }
    if (password.length < 6) err("Password must be at least 6 characters.");
    const t = load(); u = { id: t.seq.user++, name: email.split("@")[0], email, password, role: "customer", store_id: null, active: true };
    t.users.push(u); persist(); return u; // unknown valid email → new customer account
  };

  /* ---------- stock queries ---------- */
  DB.qty = (shoeId, size, storeId) => { const r = load().inventory.find((i) => i.shoe_id === shoeId && i.size === size && i.store_id === Number(storeId)); return r ? r.qty : 0; };
  /* scope: "all" or a store id */
  DB.stock = (shoeId, scope) => {
    const rows = load().inventory.filter((i) => i.shoe_id === shoeId && (scope === "all" || i.store_id === Number(scope)));
    const bySize = {}; SIZES.forEach((s) => (bySize[s] = 0)); rows.forEach((r) => (bySize[r.size] += r.qty));
    const total = Object.values(bySize).reduce((a, b) => a + b, 0);
    const byStore = {}; load().inventory.filter((i) => i.shoe_id === shoeId).forEach((r) => (byStore[r.store_id] = (byStore[r.store_id] || 0) + r.qty));
    return { total, bySize, byStore, status: total === 0 ? "out" : total <= LOW * 3 ? "low" : "in" };
  };
  DB.brandUnits = (brand, scope) => DB.shoesOf(brand).reduce((n, s) => n + DB.stock(s.id, scope).total, 0);
  DB.bestStoreFor = (shoeId, size) => { let best = null; load().stores.forEach((st) => { const q = DB.qty(shoeId, size, st.id); if (q > 0 && (!best || q > best.qty)) best = { store_id: st.id, qty: q }; }); return best; };

  /* ---------- manager: save inventory ---------- */
  /* changes: [{shoe_id,size,qty}] for the manager's own store; enforces store + brand access. */
  DB.saveInventory = (managerId, changes) => {
    const m = byId(managerId); if (!m || m.role !== "manager" || !m.active) err("Only an active store manager can edit stock.");
    const t = load(), allowed = DB.managerBrands(m.id); let n = 0;
    const pending = [];
    for (const c of changes) {
      const shoe = DB.shoe(c.shoe_id); if (!shoe) err("Unknown shoe: " + c.shoe_id);
      if (!allowed.includes(shoe.brand)) err("You don't have access to " + DB.brand(shoe.brand).name + ".");
      if (!Number.isInteger(c.qty) || c.qty < 0 || c.qty > 999) err("Quantities must be whole numbers from 0 to 999.");
      const row = t.inventory.find((i) => i.shoe_id === c.shoe_id && i.size === c.size && i.store_id === m.store_id);
      if (!row) err("No such stock row.");
      if (row.qty !== c.qty) pending.push([row, c.qty]);
    }
    const now = new Date().toISOString();
    pending.forEach(([row, qty]) => { t.audit_log.unshift({ id: t.seq.log++, at: now, user_id: m.id, user: m.name, store_id: m.store_id, shoe_id: row.shoe_id, size: row.size, from: row.qty, to: qty }); row.qty = qty; n++; });
    if (t.audit_log.length > 500) t.audit_log.length = 500;
    if (n) persist(); return n;
  };

  /* ---------- owner: managers ---------- */
  DB.managersForOwner = (ownerId) => {
    const brands = DB.ownerBrands(ownerId), t = load();
    const ids = [...new Set(t.manager_brand_access.filter((a) => brands.includes(a.brand)).map((a) => a.manager_id))];
    return t.users.filter((u) => u.role === "manager" && (ids.includes(u.id) || false));
  };
  /* Onboard: existing email (manager) → add brand access; new email → create manager. */
  DB.onboardManager = (ownerId, { name, email, password, store_id, brands }) => {
    const o = byId(ownerId); if (!o || o.role !== "owner") err("Only brand owners can onboard managers.");
    email = String(email || "").trim(); name = String(name || "").trim();
    if (!brands || !brands.length) err("Select at least one brand.");
    const mine = DB.ownerBrands(o.id); if (brands.some((b) => !mine.includes(b))) err("You can only grant brands you own.");
    if (!validEmail(email)) err("Enter a valid manager email.");
    const t = load(); let u = DB.userByEmail(email), created = false;
    if (u) {
      if (u.role !== "manager") err("That email belongs to a " + u.role + " account and can't be a manager.");
      if (!u.active) err("That manager is deactivated. Reactivate them first.");
    } else {
      if (!name) err("Enter the manager's name.");
      if (!password || password.length < 6) err("Temporary password must be at least 6 characters.");
      if (!DB.store(store_id)) err("Select a store.");
      u = { id: t.seq.user++, name, email, password, role: "manager", store_id: Number(store_id), active: true }; t.users.push(u); created = true;
    }
    let added = 0;
    brands.forEach((b) => { if (!t.manager_brand_access.some((a) => a.manager_id === u.id && a.brand === b)) { t.manager_brand_access.push({ manager_id: u.id, brand: b, granted_by: o.id }); added++; } });
    persist(); return { user: u, created, added };
  };
  DB.revokeBrand = (ownerId, managerId, brand) => {
    if (!DB.ownerBrands(ownerId).includes(brand)) err("You don't own that brand.");
    const t = load(), n = t.manager_brand_access.length;
    t.manager_brand_access = t.manager_brand_access.filter((a) => !(a.manager_id === managerId && a.brand === brand));
    if (t.manager_brand_access.length !== n) persist();
  };
  /* A manager is "exclusive" to an owner if every brand they hold belongs to that owner. */
  DB.exclusiveTo = (ownerId, managerId) => { const mine = DB.ownerBrands(ownerId); return DB.managerBrands(managerId).every((b) => mine.includes(b)); };
  DB.setManagerActive = (ownerId, managerId, active) => {
    if (!DB.exclusiveTo(ownerId, managerId)) err("This manager also works for another owner's brands, so only revoking your brands is possible.");
    byId(managerId).active = !!active; persist();
  };
  DB.reassignStore = (ownerId, managerId, storeId) => {
    if (!DB.exclusiveTo(ownerId, managerId)) err("This manager also works for another owner's brands, so their store can't be changed by you.");
    if (!DB.store(storeId)) err("Unknown store."); byId(managerId).store_id = Number(storeId); persist();
  };

  /* ---------- checkout ---------- */
  /* items: [{shoe_id,size,store_id}] one pair each. All-or-nothing. */
  DB.placeOrder = (customerId, items) => {
    const u = byId(customerId); if (!u || u.role !== "customer") err("Sign in as a customer to check out.");
    if (!items.length) err("Your bag is empty.");
    const t = load(), need = {};
    items.forEach((i) => { const k = i.shoe_id + "|" + i.size + "|" + i.store_id; need[k] = (need[k] || 0) + 1; });
    const problems = [];
    Object.keys(need).forEach((k) => { const [sid, sz, st] = k.split("|"), row = t.inventory.find((r) => r.shoe_id === sid && r.size === +sz && r.store_id === +st); if (!row || row.qty < need[k]) problems.push(`${DB.shoe(sid).name} (UK ${sz}) is no longer available at ${DB.store(st).name}.`); });
    if (problems.length) err(problems.join(" "));
    Object.keys(need).forEach((k) => { const [sid, sz, st] = k.split("|"); t.inventory.find((r) => r.shoe_id === sid && r.size === +sz && r.store_id === +st).qty -= need[k]; });
    const order = { id: t.seq.order++, user_id: u.id, at: new Date().toISOString(), total: 0 };
    items.forEach((i) => { const s = DB.shoe(i.shoe_id); order.total += s.price; t.order_items.push({ order_id: order.id, shoe_id: i.shoe_id, size: i.size, store_id: i.store_id, price: s.price }); });
    order.total = Math.round(order.total * 100) / 100; t.orders.push(order); persist(); return order;
  };
  DB.ordersOf = (userId) => load().orders.filter((o) => o.user_id === userId);

  load();
})();
