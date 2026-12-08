(function () {
  if (!App.guard("customer")) return;
  App.mount(); document.getElementById("navSearch").hidden = true;
  const $ = (s) => document.querySelector(s), esc = App.esc;
  let msg = "", done = null;
  function render() {
    const bag = App.bag(), me = App.user();
    if (done) { $("#page").innerHTML = `<h1>Thank you.</h1><p class="admin__lede">Order #${done.id} is confirmed — ${App.money(done.total)}. Stock has been reduced at the pickup stores.</p><a class="btn btn--solid" href="home.html">Keep browsing</a> <a class="btn" href="orders.html">View my orders</a>`; return; }
    // flag lines that are no longer available (stock may have changed live)
    const need = {}; bag.forEach((i) => { const k = i.shoe_id + "|" + i.size + "|" + i.store_id; need[k] = (need[k] || 0) + 1; });
    const short = (i) => need[i.shoe_id + "|" + i.size + "|" + i.store_id] > DB.qty(i.shoe_id, i.size, i.store_id);
    const total = bag.reduce((n, i) => n + DB.shoe(i.shoe_id).price, 0), bad = bag.some(short);
    $("#page").innerHTML = `<h1>Your bag</h1>` + (bag.length ? `
      ${bag.map((i, idx) => { const s = DB.shoe(i.shoe_id); return `<div class="line"><img src="${s.img}" alt=""><div><b>${esc(s.name)}</b><span>UK ${i.size} · pickup at ${esc(DB.store(i.store_id).name)}${short(i) ? ' · <b style="color:#c0141c">no longer available</b>' : ""}</span></div><b>${App.money(s.price)}</b><button class="btn rm" data-rm="${idx}">Remove</button></div>`; }).join("")}
      <div class="totalrow"><span>Total</span><b>${App.money(total)}</b></div>
      <div class="msg bad" id="bmsg" role="alert">${esc(msg)}</div>
      <button class="btn btn--solid" id="place" ${bad ? "disabled" : ""}>Place order</button> <a class="btn" href="home.html">Keep shopping</a>` : `<div class="empty">Your bag is empty.</div><a class="btn btn--solid" href="home.html">Browse brands</a>`);
  }
  document.addEventListener("click", (e) => {
    if (e.target.dataset.rm !== undefined) { const b = App.bag(); b.splice(+e.target.dataset.rm, 1); App.setBag(b); msg = ""; render(); }
    if (e.target.id === "place") {
      try { done = DB.placeOrder(App.user().id, App.bag()); App.setBag([]); msg = ""; } catch (er) { msg = er.userMessage || er.message; }
      render();
    }
  });
  App.onRefresh(render);
  render();
})();
