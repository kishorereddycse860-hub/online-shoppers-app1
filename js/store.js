// Authenticated cloud order/visitor cache and model helpers.
const STEPS = ["Pending", "Accepted", "Shipped", "Out for Delivery", "Delivered"];
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function getSession() { return window.ShopSession || null; }
function getOrders() { return window.ShopData.orders; }
function getVisitors() { return window.ShopData.visitors; }
function getPresence() { return window.ShopData.presence; }
const isPresent = r => !!r && r.last > 0 && Date.now() - r.last < 120000;
function activeVisitors() { return Object.values(getPresence()).filter(isPresent); }
function sharesActivity() { return sessionStorage.getItem('shopAnalyticsConsent') === 'yes'; }
async function pulsePresence() {
  if (getSession()?.role !== 'customer') return;
  try { await window.ShopCloud.recordPresence(sharesActivity()); }
  catch (e) { console.warn('Could not update online status', e); }
}
function fmtDate(d) { return d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Not set"; }
function guard() { return getSession()?.role === (document.body.dataset.role || "customer"); }
async function doLogout() {
  try {
    if (getSession()?.role === 'customer') {
      await Promise.race([window.ShopCloud.clearPresence().catch(() => {}), new Promise(resolve => setTimeout(resolve, 1200))]);
    }
    await window.ShopCloud.logout(); sessionStorage.removeItem("shopAnalyticsConsent"); location.replace("login.html"); }
  catch (e) { showToast("Sign-out failed. Please retry."); }
}
async function touchVisitor(cat, seconds) {
  const s = getSession();
  if (!s || s.role !== "customer" || sessionStorage.getItem("shopAnalyticsConsent") !== "yes") return;
  const key = "shopVisited_" + s.uid;
  const newVisit = !sessionStorage.getItem(key);
  sessionStorage.setItem(key, "yes");
  try {
    await window.ShopCloud.recordVisit({ name:s.name, newVisit, page: seconds === 0 ? cat : null, cat, seconds: seconds || 0, cartValue: subtotalOf(cartItems()) });
  } catch (e) { if (newVisit) sessionStorage.removeItem(key); console.warn("Could not update demo analytics", e); }
}
function trackVisit() {
  const s = getSession(); if (!s || s.role !== "customer") return;
  const page = location.pathname.split("/").pop() || "index.html";
  const cat = /^product/.test(page) ? "product" : /cart|payment/.test(page) ? "admin" : "info";
  pulsePresence();
  touchVisitor(cat, 0);
  setInterval(() => {
    pulsePresence();
    if (document.visibilityState === "visible") touchVisitor(cat, 30);
  }, 30000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pulsePresence(); });
}
const isOnline = r => !r.left && Date.now() - r.last < 70000;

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
