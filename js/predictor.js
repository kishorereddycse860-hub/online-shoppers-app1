// predictor.js : runs the Logistic Regression model (model/model.json) in the browser
let M = null;
const MONTHS = ["Feb", "Mar", "May", "June", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const VISITORS = ["New_Visitor", "Returning_Visitor", "Other"];
const NUM_FIELDS = [
  ["Administrative", "Account / admin pages viewed"], ["Administrative_Duration", "Time on admin pages (sec)"],
  ["Informational", "Info pages viewed"], ["Informational_Duration", "Time on info pages (sec)"],
  ["ProductRelated", "Product pages viewed"], ["ProductRelated_Duration", "Time on product pages (sec)"],
  ["BounceRates", "Bounce rate (0 to 1)"], ["ExitRates", "Exit rate (0 to 1)"], ["PageValues", "Page value"],
  ["SpecialDay", "Closeness to special day (0 to 1)"], ["OperatingSystems", "Operating system code"],
  ["Browser", "Browser code"], ["Region", "Region code"], ["TrafficType", "Traffic type code"]
];
const form = document.getElementById("predForm");

function field(id, label, control) {
  return '<div class="form-group"><label for="' + id + '">' + label + '</label>' + control + '</div>';
}
function buildForm() {
  const r = M.feature_ranges;
  let html = NUM_FIELDS.map(f => {
    const k = f[0], step = (r[k].max <= 1 ? "0.001" : "any");
    return field(k, f[1], '<input type="number" id="' + k + '" min="' + r[k].min + '" max="' + r[k].max + '" step="' + step + '" value="' + r[k].min + '">');
  }).join("");
  html += field("Month", "Month of visit", '<select id="Month">' + MONTHS.map(m => '<option>' + m + '</option>').join("") + '</select>');
  html += field("VisitorType", "Visitor type", '<select id="VisitorType">' + VISITORS.map(v => '<option value="' + v + '">' + v.replace("_", " ") + '</option>').join("") + '</select>');
  html += field("Weekend", "Weekend visit?", '<select id="Weekend"><option value="0">No</option><option value="1">Yes</option></select>');
  form.innerHTML = html;
}
function readValues() {
  const v = {};
  NUM_FIELDS.forEach(f => { v[f[0]] = parseFloat(document.getElementById(f[0]).value); });
  v.Month = document.getElementById("Month").value;
  v.VisitorType = document.getElementById("VisitorType").value;
  v.Weekend = Number(document.getElementById("Weekend").value);
  return v;
}
function fillFromPreset(vals) {
  NUM_FIELDS.forEach(f => { document.getElementById(f[0]).value = vals[f[0]]; });
  document.getElementById("Weekend").value = String(Math.round(vals.Weekend));
  const m = M.columns.find(c => c.startsWith("Month_") && vals[c] === 1);
  document.getElementById("Month").value = m ? m.slice(6) : "Aug";
  const vt = M.columns.find(c => c.startsWith("VisitorType_") && vals[c] === 1);
  document.getElementById("VisitorType").value = vt ? vt.slice(12) : "New_Visitor";
}
function labelOf(c) {
  if (c.startsWith("Month_")) return "Month: " + c.slice(6);
  if (c.startsWith("VisitorType_")) return "Visitor: " + c.slice(12).replace("_", " ");
  const f = NUM_FIELDS.find(x => x[0] === c);
  return f ? f[1] : c;
}
function predict(v) {
  const x = M.columns.map(c => {
    if (c.startsWith("Month_")) return v.Month === c.slice(6) ? 1 : 0;
    if (c.startsWith("VisitorType_")) return v.VisitorType === c.slice(12) ? 1 : 0;
    return Number(v[c]);
  });
  let logit = M.intercept;
  const contrib = x.map((xi, i) => {
    const c = M.coef[i] * ((xi - M.mean[i]) / (M.scale[i] || 1));
    logit += c;
    return { name: M.columns[i], c: c };
  });
  return { p: 1 / (1 + Math.exp(-logit)), contrib: contrib };
}
function showResult() {
  const v = readValues();
  for (const f of NUM_FIELDS) {
    const el = document.getElementById(f[0]), n = v[f[0]];
    if (isNaN(n) || n < Number(el.min) || n > Number(el.max)) {
      showToast(f[1] + " must be between " + el.min + " and " + el.max);
      el.focus();
      return;
    }
  }
  const out = predict(v), pct = out.p * 100, buy = out.p >= M.threshold;
  const up = out.contrib.filter(x => x.c > 0.05).sort((a, b) => b.c - a.c).slice(0, 3);
  const down = out.contrib.filter(x => x.c < -0.05).sort((a, b) => a.c - b.c).slice(0, 3);
  const list = (arr, cls, sign) => arr.length ? '<ul class="factor-list">' + arr.map(x => '<li class="' + cls + '">' + sign + " " + labelOf(x.name) + "</li>").join("") + "</ul>" : '<p class="muted">None</p>';
  document.getElementById("result").innerHTML =
    '<div class="result-box ' + (buy ? "result-buy" : "result-nobuy") + '"><h2>' + (buy ? "✅ Customer WILL buy" : "❌ Customer will NOT buy") + '</h2>' +
    '<p>Purchase probability: <b>' + pct.toFixed(1) + '%</b></p><div class="meter"><div style="width:' + pct.toFixed(1) + '%"></div></div>' +
    '<small>Decision threshold: ' + (M.threshold * 100) + '%</small></div>' +
    '<div class="info-grid" style="margin-top:14px"><div class="card"><b>Pushing towards BUY</b>' + list(up, "up", "▲") + '</div>' +
    '<div class="card"><b>Pushing towards NOT BUY</b>' + list(down, "down", "▼") + '</div></div>';
}
function showMetrics() {
  const m = M.metrics, cm = m.confusion_matrix, pc = x => (x * 100).toFixed(1) + "%";
  document.getElementById("metrics").innerHTML =
    '<div class="stat-grid"><div class="stat"><b>' + pc(m.accuracy) + '</b>Accuracy</div><div class="stat"><b>' + pc(m.precision_buy) + '</b>Buyer precision</div>' +
    '<div class="stat"><b>' + pc(m.recall_buy) + '</b>Buyer recall</div><div class="stat"><b>' + m.roc_auc.toFixed(3) + '</b>ROC-AUC</div>' +
    '<div class="stat"><b>' + m.total_records.toLocaleString("en-IN") + '</b>Sessions used</div></div>' +
    '<table class="cm-table"><tr><th></th><th>Predicted: No</th><th>Predicted: Yes</th></tr>' +
    '<tr><th>Actual: No</th><td>' + cm[0][0] + '</td><td>' + cm[0][1] + '</td></tr><tr><th>Actual: Yes</th><td>' + cm[1][0] + '</td><td>' + cm[1][1] + '</td></tr></table>';
}
function init(model) {
  M = model;
  buildForm();
  const sel = document.getElementById("presetSel");
  sel.innerHTML = M.presets.map((p, i) => '<option value="' + i + '">' + p.name + '</option>').join("");
  sel.addEventListener("change", () => { if (sel.value !== "live" && M.presets[sel.value]) { fillFromPreset(M.presets[sel.value].values); showResult(); } });
  document.getElementById("predictBtn").addEventListener("click", showResult);
  fillFromPreset(M.presets[0].values);
  try {
    const pf = JSON.parse(sessionStorage.getItem("predictFor"));
    if (pf) {
      sessionStorage.removeItem("predictFor");
      NUM_FIELDS.forEach(f => { const r = M.feature_ranges[f[0]]; document.getElementById(f[0]).value = Math.min(Math.max(pf.values[f[0]], r.min), r.max); });
      document.getElementById("Month").value = MONTHS.includes(pf.values.Month) ? pf.values.Month : "Aug";
      document.getElementById("VisitorType").value = pf.values.VisitorType;
      document.getElementById("Weekend").value = String(pf.values.Weekend);
      sel.insertAdjacentHTML("afterbegin", '<option value="live" selected>Live customer: ' + esc(pf.name) + "</option>");
    }
  } catch (e) {}
  showMetrics();
  showResult();
}
fetch("model/model.json").then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(init).catch(() => {
  document.getElementById("result").innerHTML = '<div class="card">Could not load <b>model/model.json</b>. Make sure the file is in the model folder, and open the site through GitHub Pages (or a local server), not by double clicking the HTML file.</div>';
});
