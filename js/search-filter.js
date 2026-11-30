// search-filter.js : products page (search, categories, filters, sorting)
const params = new URLSearchParams(location.search);
const state = { q: (params.get("q") || "").trim(), cat: params.get("cat") || "All" };
if (state.cat !== "All" && !CATEGORIES.includes(state.cat)) state.cat = "All";

const catBar = document.getElementById("catBar");
const brandList = document.getElementById("brandList");
const grid = document.getElementById("grid");

function renderChips() {
  catBar.innerHTML = ["All"].concat(CATEGORIES).map(c =>
    '<button class="chip ' + (c === state.cat ? "active" : "") + '" data-cat="' + c + '">' + c + '</button>').join("");
}
brandList.innerHTML = BRANDS.map(b => '<label><input type="checkbox" value="' + b + '"> ' + b + '</label>').join("");

function applyFilters() {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const min = parseFloat(document.getElementById("minPrice").value) || 0;
  const max = parseFloat(document.getElementById("maxPrice").value) || Infinity;
  const minRating = parseFloat(document.getElementById("ratingSel").value) || 0;
  const brands = Array.from(brandList.querySelectorAll("input:checked")).map(i => i.value);
  const sort = document.getElementById("sortSel").value;

  let list = PRODUCTS.filter(p => {
    const hay = (p.name + " " + p.brand + " " + p.category + " " + p.desc).toLowerCase();
    if (state.cat !== "All" && p.category !== state.cat) return false;
    if (!words.every(w => hay.includes(w))) return false;
    if (p.price < min || p.price > max) return false;
    if (brands.length && !brands.includes(p.brand)) return false;
    return p.rating >= minRating;
  });
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  else if (sort === "high") list.sort((a, b) => b.price - a.price);
  else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  else if (sort === "discount") list.sort((a, b) => discountPercent(b) - discountPercent(a));

  document.getElementById("resultInfo").textContent =
    list.length + " product" + (list.length === 1 ? "" : "s") + (state.q ? ' for "' + state.q + '"' : "") +
    (state.cat !== "All" ? " in " + state.cat : "");
  grid.innerHTML = list.length ? list.map(productCardHTML).join("") :
    '<div class="empty-msg" style="grid-column:1/-1">No products found. Try a different search or clear the filters.</div>';
}

catBar.addEventListener("click", e => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  state.cat = b.dataset.cat;
  renderChips();
  applyFilters();
});
document.querySelector(".filters").addEventListener("input", applyFilters);
document.getElementById("sortSel").addEventListener("change", applyFilters);
document.getElementById("clearBtn").addEventListener("click", () => {
  state.q = ""; state.cat = "All";
  document.getElementById("minPrice").value = "";
  document.getElementById("maxPrice").value = "";
  document.getElementById("ratingSel").value = "0";
  document.getElementById("searchBox").value = "";
  brandList.querySelectorAll("input").forEach(i => { i.checked = false; });
  renderChips();
  applyFilters();
});
renderChips();
applyFilters();
