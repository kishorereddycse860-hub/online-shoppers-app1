// cart.js : cart logic (saved in the browser with localStorage)
const CART_KEY = "shopCart_" + (function () { try { return (JSON.parse(sessionStorage.getItem("shopSession")).name || "guest").trim().toLowerCase(); } catch (e) { return "guest"; } })();

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
}
function saveCart(c) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {}
  updateBadge();
}
function addToCart(id, qty) {
  qty = qty || 1;
  const c = getCart();
  const item = c.find(x => x.id === id);
  if (item) item.qty = Math.min(item.qty + qty, 10); else c.push({ id: id, qty: qty });
  saveCart(c);
}
function setQty(id, q) {
  const c = getCart();
  const item = c.find(x => x.id === id);
  if (item) item.qty = Math.max(1, Math.min(q, 10));
  saveCart(c);
}
function removeFromCart(id) { saveCart(getCart().filter(x => x.id !== id)); }
function clearCart() { saveCart([]); }
function cartCount() { return getCart().reduce((s, x) => s + x.qty, 0); }
function cartItems() {
  return getCart().map(x => ({ p: getProduct(x.id), qty: x.qty })).filter(x => x.p);
}
function subtotalOf(items) { return items.reduce((s, x) => s + x.p.price * x.qty, 0); }
function deliveryFee(sub) { return sub === 0 || sub >= 499 ? 0 : 40; }
function updateBadge() {
  document.querySelectorAll(".cart-badge").forEach(b => { b.textContent = cartCount(); });
}
function buyNow(id, qty) {
  try { sessionStorage.setItem("buyNow", JSON.stringify({ id: id, qty: qty || 1 })); } catch (e) {}
  location.href = "payment.html?mode=buy";
}
function showToast(msg) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}
