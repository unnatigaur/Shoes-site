(function () {
  if (!App.guard("customer")) return;
  App.mount(); document.getElementById("navSearch").hidden = true;
  const os = DB.ordersOf(App.user().id).slice().reverse();
  document.getElementById("page").innerHTML = `<h1>My orders</h1>` + (os.length ? os.map((o) => `<div class="panel"><h2>Order #${o.id} <small>${new Date(o.at).toLocaleString()} · ${App.money(o.total)}</small></h2>${DB.t().order_items.filter((i) => i.order_id === o.id).map((i) => `<div class="line" style="grid-template-columns:70px 1fr auto"><img src="${DB.shoe(i.shoe_id).img}" alt=""><div><b>${App.esc(DB.shoe(i.shoe_id).name)}</b><span>UK ${i.size} · ${App.esc(DB.store(i.store_id).name)}</span></div><b>${App.money(i.price)}</b></div>`).join("")}</div>`).join("") : `<div class="empty">No orders yet.</div>`);
})();
