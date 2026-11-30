// store.js : login, shared orders/visitors (browser localStorage), live tracking and prediction helper
const OKEY = "shop_orders", VKEY = "shop_visitors";
const STEPS = ["Pending", "Accepted", "Shipped", "Out for Delivery", "Delivered"];
function ls(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function getSession() { try { return JSON.parse(sessionStorage.getItem("shopSession")); } catch (e) { return null; } }
function getOrders() { return ls(OKEY, []); }
function saveOrders(o) { lsSet(OKEY, o); }
function getVisitors() { return ls(VKEY, {}); }
const vkey = n => String(n).trim().toLowerCase();
function fmtDate(d) { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }

function doLogin(user, pass) {
  user = user.trim();
  if (user === "owner" && pass === "owner") { sessionStorage.setItem("shopSession", JSON.stringify({ role: "owner", name: "Owner" })); return "owner.html"; }
  if (user && user.toLowerCase() !== "owner" && pass === "user@1") {
    sessionStorage.setItem("shopSession", JSON.stringify({ role: "customer", name: user }));
    const v = getVisitors(), k = vkey(user);
    const r = v[k] || { name: user, visits: 0, first: Date.now(), pages: { product: 0, admin: 0, info: 0 }, dur: { product: 0, admin: 0, info: 0 }, cartValue: 0 };
    r.visits++; r.left = false; r.last = Date.now(); v[k] = r; lsSet(VKEY, v);
    return "index.html";
  }
  return null;
}
function doLogout() {
  const s = getSession();
  if (s && s.role === "customer") { const v = getVisitors(), k = vkey(s.name); if (v[k]) { v[k].left = true; lsSet(VKEY, v); } }
  sessionStorage.removeItem("shopSession"); location.href = "login.html";
}
function guard() {
  const s = getSession(), need = document.body.dataset.role || "customer";
  if (!s) { location.replace("login.html"); return false; }
  if (s.role !== need) { location.replace(s.role === "owner" ? "owner.html" : "index.html"); return false; }
  return true;
}

// ----- live tracking of a customer (updates the shared visitor record) -----
function touchVisitor(cat, seconds) {
  const s = getSession(); if (!s || s.role !== "customer") return;
  const v = getVisitors(), r = v[vkey(s.name)]; if (!r) return;
  if (cat && seconds === 0) r.pages[cat]++; else if (cat) r.dur[cat] += seconds;
  try { r.cartValue = subtotalOf(cartItems()); } catch (e) {}
  r.last = Date.now(); r.left = false; v[vkey(s.name)] = r; lsSet(VKEY, v);
}
function trackVisit() {
  const s = getSession(); if (!s || s.role !== "customer") return;
  const page = location.pathname.split("/").pop() || "index.html";
  const cat = /^product/.test(page) ? "product" : /cart|payment/.test(page) ? "admin" : "info";
  touchVisitor(cat, 0);
  setInterval(() => { if (document.visibilityState === "visible") touchVisitor(cat, 5); }, 5000);
}
const isOnline = r => !r.left && Date.now() - r.last < 12000;

// ----- model input from a visitor record (some values are estimates) -----
function visitorValues(r) {
  const d = new Date(), months = ["Jan", "Feb", "Mar", "Apr", "May", "June", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const tp = r.pages.product + r.pages.admin + r.pages.info;
  return { Administrative: r.pages.admin, Administrative_Duration: r.dur.admin, Informational: r.pages.info, Informational_Duration: r.dur.info,
    ProductRelated: r.pages.product, ProductRelated_Duration: r.dur.product, BounceRates: tp <= 1 ? 0.2 : 0.02,
    ExitRates: Math.min(0.2, +(0.5 / Math.max(tp, 1)).toFixed(4)), PageValues: Math.min(+(r.cartValue / 100).toFixed(2), 360), SpecialDay: 0,
    OperatingSystems: 2, Browser: 2, Region: 1, TrafficType: 2, Month: months[d.getMonth()],
    VisitorType: r.visits > 1 ? "Returning_Visitor" : "New_Visitor", Weekend: d.getDay() === 0 || d.getDay() === 6 ? 1 : 0 };
}
function calcProb(M, v) {
  let z = M.intercept;
  M.columns.forEach((c, i) => {
    let x;
    if (c.startsWith("Month_")) x = v.Month === c.slice(6) ? 1 : 0;
    else if (c.startsWith("VisitorType_")) x = v.VisitorType === c.slice(12) ? 1 : 0;
    else { const g = M.feature_ranges[c]; x = Math.min(Math.max(Number(v[c]), g.min), g.max); }
    z += M.coef[i] * ((x - M.mean[i]) / (M.scale[i] || 1));
  });
  return 1 / (1 + Math.exp(-z));
}
