// layout.js : header, footer and product card shared by all pages
function imgHTML(p) { return p.img ? '<img src="' + p.img + '" alt="' + p.name + '">' : p.emoji; }

function productCardHTML(p) {
  return '<div class="product-card">' +
    '<a href="product.html?id=' + p.id + '"><div class="product-img" style="background:' + p.color + '">' + imgHTML(p) +
    '<span class="discount-tag">' + discountPercent(p) + '% off</span></div></a>' +
    '<div class="product-body"><div class="product-brand">' + p.brand + '</div>' +
    '<a class="product-name" href="product.html?id=' + p.id + '">' + p.name + '</a>' +
    '<div class="rating">' + starText(p.rating) + ' <small>(' + p.reviews.toLocaleString("en-IN") + ')</small></div>' +
    '<div><span class="price">' + formatINR(p.price) + '</span><span class="old-price">' + formatINR(p.mrp) + '</span></div>' +
    '<div class="card-actions"><button class="btn btn-primary btn-sm" data-add="' + p.id + '">Add to Cart</button>' +
    '<a class="btn btn-outline btn-sm" href="product.html?id=' + p.id + '">View</a></div></div></div>';
}

function buildLayout() {
  if (!guard()) return;
  const sess = getSession(), owner = sess.role === "owner";
  const page = document.body.dataset.page || "";
  const act = n => (page === n ? "active" : "");
  const h = document.getElementById("site-header");
  const nav = owner
    ? '<a href="owner.html" class="' + act("owner") + '">Dashboard</a><a href="predictor.html" class="' + act("predictor") + '">Predictor</a><span class="muted" style="color:#b8c0d8">Owner</span><a href="#" data-logout>Logout</a>'
    : '<a href="index.html" class="' + act("home") + '">Home</a><a href="products.html" class="' + act("products") + '">Products</a><a href="my-orders.html" class="' + act("orders") + '">My Orders</a>' +
      '<a class="cart-link" href="cart.html">🛒 Cart <span class="cart-badge">0</span></a><span style="color:#b8c0d8">Hi, ' + esc(sess.name) + '</span><a href="#" data-analytics>Share activity: ' + (sharesActivity() ? 'On' : 'Off') + '</a><a href="#" data-logout>Logout</a>';
  if (h) {
    h.innerHTML = '<header class="site-header"><div class="header-inner"><a class="logo" href="' + (owner ? "owner.html" : "index.html") + '">Shop<span>Sense</span></a>' +
      (owner ? '<div style="flex:1"></div>' : '<form class="search-form" action="products.html" method="get"><input type="search" name="q" id="searchBox" placeholder="Search for products, brands and categories" aria-label="Search"><button type="submit">Search</button></form>') +
      '<nav class="nav-links">' + nav + '</nav></div></header>';
    const q = new URLSearchParams(location.search).get("q");
    if (q && document.getElementById("searchBox")) document.getElementById("searchBox").value = q;
  }
  const f = document.getElementById("site-footer");
  if (f) {
    f.innerHTML = '<footer class="site-footer"><div class="container">' +
      '<p>ShopSense is a demo project for Online Shoppers Purchase Intention Prediction. No real payments are made.</p>' +
      '<p>Built by Kishore Reddy Gayam &nbsp;|&nbsp; ' +
      '<a href="https://github.com/kishorereddycse860-hub" target="_blank" rel="noopener">GitHub</a>' +
      '<a href="https://www.linkedin.com/in/kishore-reddy-gayam-867254316" target="_blank" rel="noopener">LinkedIn</a>' +
      '<a href="mailto:kishorereddycse860@gmail.com">Email</a></p></div></footer>';
  }
  updateBadge();
  trackVisit();
}

document.addEventListener("click", function (e) {
  if (e.target.closest("[data-logout]")) { e.preventDefault(); doLogout(); }
  const toggle = e.target.closest("[data-analytics]");
  if (toggle) {
    e.preventDefault();
    const enabled = !sharesActivity();
    if (enabled && !confirm("Share your page activity, time on site and cart value with the owner for this ML demo?")) return;
    sessionStorage.setItem("shopAnalyticsConsent", enabled ? "yes" : "no");
    toggle.textContent = "Share activity: " + (enabled ? "On" : "Off");
    pulsePresence();
    if (enabled) touchVisitor();
  }
});
document.addEventListener("click", function (e) {
  const b = e.target.closest("[data-add]");
  if (!b) return;
  const id = Number(b.dataset.add);
  addToCart(id, 1);
  touchVisitor();
  showToast("Added to cart: " + getProduct(id).name);
});

buildLayout();
