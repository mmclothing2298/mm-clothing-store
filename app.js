(() => {
  const products = Array.isArray(window.MM_PRODUCTS) ? window.MM_PRODUCTS : [];
  const config = window.MM_CONFIG || {};
  const money = value => `${config.currencySymbol || "Rs."} ${Number(value).toLocaleString("en-PK")}`;
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("mmCart") || "[]"); } catch (_) { cart = []; }

  const grid = document.getElementById("productGrid");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");

  function saveCart() { try { localStorage.setItem("mmCart", JSON.stringify(cart)); } catch (_) {} }
  function renderProducts() {
    if (!products.length) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-symbol">MM</div><h3>Our first collection is being prepared.</h3><p>We are cataloguing each design and verifying its photographs, fabric details, availability and price. Please check back soon.</p></div>`;
      return;
    }
    grid.innerHTML = products.filter(p => p.available !== false).map(p => {
      const img = (p.images && p.images[0]) ? p.images[0] : "";
      return `<article class="product-card">
        ${img ? `<img class="product-image" src="${escapeAttr(img)}" alt="${escapeAttr(p.name)}" loading="lazy">` : `<div class="product-image"></div>`}
        <div class="product-info"><h3>${escapeHtml(p.name)}</h3>
        <p>${escapeHtml(p.details || p.fabric || "Unstitched three-piece suit")}</p>
        <div class="product-price">${money(p.price)}</div>
        <button class="add-button" data-add="${escapeAttr(p.id)}">Add to bag</button></div>
      </article>`;
    }).join("");
  }
  function escapeHtml(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function escapeAttr(v) { return escapeHtml(v); }
  function renderCart() {
    const count = cart.reduce((n, item) => n + item.qty, 0);
    cartCount.textContent = count;
    cartItems.innerHTML = cart.length ? cart.map(item => `<div class="cart-line"><div><strong>${escapeHtml(item.name)}</strong><br>${money(item.price)} × ${item.qty}</div><div><strong>${money(item.price * item.qty)}</strong><br><button data-remove="${escapeAttr(item.id)}">Remove one</button></div></div>`).join("") : `<p class="empty-cart">Your bag is currently empty.</p>`;
    cartTotal.textContent = money(cart.reduce((n, item) => n + item.price * item.qty, 0));
    saveCart();
  }
  function openCart() { cartOverlay.hidden = false; document.body.style.overflow = "hidden"; }
  function closeCart() { cartOverlay.hidden = true; document.body.style.overflow = ""; }

  grid.addEventListener("click", e => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const product = products.find(p => p.id === btn.dataset.add);
    if (!product || product.available === false) return;
    const existing = cart.find(i => i.id === product.id);
    if (existing) existing.qty += 1;
    else cart.push({id: product.id, name: product.name, price: Number(product.price), qty: 1});
    renderCart(); btn.textContent = "Added"; setTimeout(() => btn.textContent = "Add to bag", 900);
  });
  cartItems.addEventListener("click", e => {
    const btn = e.target.closest("[data-remove]");
    if (!btn) return;
    const item = cart.find(i => i.id === btn.dataset.remove);
    if (item) { item.qty -= 1; if (item.qty <= 0) cart = cart.filter(i => i.id !== item.id); }
    renderCart();
  });
  document.getElementById("openCart").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  document.getElementById("closeCartBackdrop").addEventListener("click", closeCart);
  document.getElementById("checkoutForm").addEventListener("submit", e => {
    e.preventDefault();
    if (!cart.length) { alert("Your bag is empty."); return; }
    const number = String(config.whatsappNumber || "").replace(/\D/g, "");
    if (!number) { document.getElementById("checkoutNotice").textContent = "Order messaging is not configured yet. Add the business WhatsApp number in config.js before launch."; return; }
    const data = new FormData(e.currentTarget);
    const lines = cart.map(i => `• ${i.name} (${i.id}) × ${i.qty} — ${money(i.price * i.qty)}`).join("\n");
    const total = cart.reduce((n, i) => n + i.price * i.qty, 0);
    const message = `MM CLOTHING — ORDER ENQUIRY\n\nName: ${data.get("name")}\nPhone: ${data.get("phone")}\nAddress: ${data.get("address")}\n\nItems:\n${lines}\n\nSubtotal: ${money(total)}\n\nPlease confirm stock, delivery charges and final order details.`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
  });
  const contactLink = document.getElementById("contactWhatsapp");
  const contactStatus = document.getElementById("contactStatus");
  const number = String(config.whatsappNumber || "").replace(/\D/g, "");
  if (number) { contactLink.href = `https://wa.me/${number}`; contactStatus.textContent = "Message us for product and order assistance."; }
  document.getElementById("year").textContent = new Date().getFullYear();
  const menuToggle = document.getElementById("menuToggle"), nav = document.getElementById("mainNav");
  menuToggle.addEventListener("click", () => { const open = nav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
  renderProducts(); renderCart();
})();
