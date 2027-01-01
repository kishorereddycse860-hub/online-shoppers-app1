import { connectCloud } from './cloud.js?v=presence-20270101';
const loading = document.getElementById('shop-loading');
const login = document.body.dataset.page === 'login';
const route = s => s.role === 'owner' ? 'owner.html' : 'index.html';
const fail = e => {
  loading.setAttribute('role','alert');
  loading.textContent = e?.message || 'Could not connect to ShopSense. Please try again.';
  const retry = document.createElement('button');
  retry.className = 'btn btn-outline'; retry.textContent = 'Retry'; retry.onclick = () => location.reload();
  loading.append(document.createElement('br'), retry);
};
const show = () => { loading.remove(); document.body.removeAttribute('data-shop-loading'); };
async function loadScripts() {
  for (const placeholder of document.querySelectorAll('script[type="application/x-shopsense"]')) {
    const script = document.createElement('script');
    if (placeholder.dataset.src) {
      await new Promise((resolve,reject) => {
        script.onload = resolve; script.onerror = () => reject(new Error('Could not load store code.'));
        script.src = placeholder.dataset.src; placeholder.after(script);
      });
    } else { script.textContent = placeholder.textContent; placeholder.after(script); }
  }
}
try {
  const cloud = await connectCloud();
  let session = await cloud.identity();
  if (login) {
    if (session) { location.replace(route(session)); }
    else {
      show();
      const btn = document.getElementById('googleBtn'), error = document.getElementById('err');
      btn.onclick = async () => {
        btn.disabled = true; error.hidden = true;
        try {
          const s = await cloud.login();
          sessionStorage.setItem('shopAnalyticsConsent', document.getElementById('analyticsConsent').checked ? 'yes' : 'no');
          location.replace(route(s));
        } catch(e) { error.textContent = e.message || 'Google sign-in failed.'; error.hidden = false; btn.disabled = false; }
      };
    }
  } else if (!session) { location.replace('login.html'); }
  else {
    const needs = document.body.dataset.role || 'customer';
    if (session.role !== needs) location.replace(route(session));
    else {
      window.ShopCloud = cloud; window.ShopSession = Object.freeze(session);
      window.ShopData = { orders: [], visitors: {}, presence: {}, ordersReady: false, presenceReady: false, presenceError: '', error: '' };
      const changed = () => window.dispatchEvent(new Event('shopdata'));
      const err = e => { window.ShopData.error = e.message || 'Cannot load cloud data.'; changed(); };
      if (needs === 'owner' || document.body.dataset.page === 'orders') {
        cloud.watchOrders(needs, data => { window.ShopData.orders = data; window.ShopData.ordersReady = true; changed(); }, err);
      }
      if (needs === 'owner') {
        cloud.watchPresence(data => { window.ShopData.presence = data; window.ShopData.presenceReady = true; window.ShopData.presenceError = ''; changed(); },
          e => { window.ShopData.presenceError = e.message || 'Unable to connect to live visitors.'; changed(); });
        cloud.watchVisitors(data => { window.ShopData.visitors = data; changed(); }, e => console.warn('Analytics unavailable', e));
      }
      cloud.watchAuth(user => { if (!user || user.uid !== session.uid) location.replace('login.html'); });
      await loadScripts();
      show();
    }
  }
} catch(e) { fail(e); }
