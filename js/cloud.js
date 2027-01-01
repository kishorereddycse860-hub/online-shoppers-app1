import { firebaseConfig } from './firebase-config.js?v=presence-20270101';

const base = 'https://www.gstatic.com/firebasejs/13.5.1/';
export async function connectCloud() {
  if (!firebaseConfig?.projectId) throw new Error('Firebase has not been configured yet. The store is not ready for orders.');
  const [appSdk, a, f] = await Promise.all([
    import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')
  ]);
  const app = appSdk.initializeApp(firebaseConfig);
  const auth = a.getAuth(app);
  const db = f.getFirestore(app);
  await a.setPersistence(auth, a.browserSessionPersistence);
  await auth.authStateReady();
  const uid = () => auth.currentUser?.uid;
  const admin = async () => {
    if (!uid()) return false;
    if (auth.currentUser.emailVerified && auth.currentUser.email === 'kishorereddycse860@gmail.com') return true;
    return (await f.getDocFromServer(f.doc(db, 'admins', uid()))).exists();
  };
  const identity = async () => {
    const user = auth.currentUser;
    if (!user) return null;
    if (!user.emailVerified) { await a.signOut(auth); throw new Error('Please sign in with a verified Google account.'); }
    return { uid: user.uid, name: user.displayName || 'Google customer', role: await admin() ? 'owner' : 'customer' };
  };
  return {
    identity,
    async login() {
      const provider = new a.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await a.signInWithPopup(auth, provider);
      return identity();
    },
    logout: () => a.signOut(auth),
    watchAuth: callback => a.onAuthStateChanged(auth, callback),
    async placeOrder(data) {
      if (!uid()) throw new Error('Sign in before placing an order.');
      const ref = f.doc(f.collection(db, 'orders'));
      await f.setDoc(ref, { ...data, customerUid: uid(), status: 'Pending', expected: null, placed: f.serverTimestamp() });
      return ref.id;
    },
    updateOrder(id, patch) { return f.updateDoc(f.doc(db, 'orders', id), patch); },
    watchOrders(role, success, error) {
      const col = f.collection(db, 'orders');
      const q = role === 'owner' ? col : f.query(col, f.where('customerUid', '==', uid()));
      return f.onSnapshot(q, { includeMetadataChanges: true }, snap => {
        if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
        success(snap.docs.map(d => { const x = d.data(); return { ...x, id: d.id, placed: x.placed?.toMillis() || 0 }; }).sort((x,y) => x.placed - y.placed));
      }, error);
    },
    watchPresence(success, error) {
      return f.onSnapshot(f.collection(db, 'presence'), { includeMetadataChanges: true }, snap => {
        if (snap.metadata.fromCache) return;
        success(Object.fromEntries(snap.docs.map(d => {
          const x = d.data();
          return [d.id, { uid: d.id, last: x.last?.toMillis() || 0, sharing: x.sharing === true }];
        })));
      }, error);
    },
    async recordPresence(sharing) {
      if (!uid()) return;
      await f.setDoc(f.doc(db, 'presence', uid()), { last: f.serverTimestamp(), sharing: sharing === true });
    },
    async clearPresence() {
      if (!uid()) return;
      await f.deleteDoc(f.doc(db, 'presence', uid()));
    },
    watchVisitors(success, error) {
      return f.onSnapshot(f.collection(db, 'visitors'), snap => {
        if (snap.metadata.fromCache) return;
        success(Object.fromEntries(snap.docs.map(d => { const x = d.data(); return [d.id, { ...x, uid: d.id, last: x.last?.toMillis() || 0 }]; })));
      }, error);
    },
    async recordVisit(data) {
      if (!uid()) return;
      const ref = f.doc(db, 'visitors', uid());
      const inc = n => f.increment(n);
      await f.setDoc(ref, {
        name: data.name.slice(0,120), visits: inc(data.newVisit ? 1 : 0),
        pages: { product: inc(data.page === 'product' ? 1 : 0), admin: inc(data.page === 'admin' ? 1 : 0), info: inc(data.page === 'info' ? 1 : 0) },
        dur: { product: inc(data.cat === 'product' ? data.seconds : 0), admin: inc(data.cat === 'admin' ? data.seconds : 0), info: inc(data.cat === 'info' ? data.seconds : 0) },
        cartValue: Math.min(10000000, Number(data.cartValue) || 0),
        last: f.serverTimestamp(), left: false
      }, { merge: true });
    }
  };
}
