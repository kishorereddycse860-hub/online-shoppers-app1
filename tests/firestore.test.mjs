import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, getDoc, collection, query, where, getDocs, serverTimestamp, onSnapshot, deleteDoc } from 'firebase/firestore';
const env = await initializeTestEnvironment({projectId:'demo-shopsense', firestore:{rules:readFileSync('firestore.rules','utf8')}});
try {
  const claims = {email:'customer@example.com',email_verified:true, firebase:{sign_in_provider:'google.com'}};
  const c = env.authenticatedContext('customer-A',claims).firestore();
  const b = env.authenticatedContext('customer-B',claims).firestore();
  const o = env.authenticatedContext('owner-A',{...claims,email:'kishorereddycse860@gmail.com'}).firestore();
  const guest = env.unauthenticatedContext().firestore();
  // The verified owner Google address grants owner access without a first-login bootstrap.
  const order = {customerUid:'customer-A',customer:'Customer A',name:'Demo Person',phone:'9876543210',address:'Fictional delivery address',payment:'Cash on Delivery',total:499,status:'Pending',expected:null,placed:serverTimestamp(),items:[{id:5,name:'Demo shirt',qty:1,price:499,emoji:'👕'}]};
  const path = db => doc(db,'orders','order-A');
  await assertFails(getDoc(path(guest)));
  await assertFails(setDoc(doc(c,'admins','customer-A'),{role:'owner'}));
  await assertFails(setDoc(path(b),order));
  await assertFails(setDoc(path(c),{...order,items:[null]}));
  await assertSucceeds(setDoc(path(c),order));
  await assertSucceeds(getDoc(path(c)));
  await assertFails(getDoc(path(b)));
  await assertFails(getDocs(collection(c,'orders')));
  await assertSucceeds(getDocs(query(collection(c,'orders'),where('customerUid','==','customer-A'))));
  await assertSucceeds(getDocs(collection(o,'orders')));
  await assertFails(updateDoc(path(c),{status:'Accepted'}));
  await assertFails(updateDoc(path(o),{customerUid:'customer-B'}));
  const updated = new Promise((resolve,reject) => {
    const timeout=setTimeout(()=>{stop();reject(new Error('No cross-session update'));},8000);
    const stop=onSnapshot(path(c),s=>{if(s.data()?.status==='Accepted'){clearTimeout(timeout);stop();resolve();}},reject);
  });
  await assertSucceeds(updateDoc(path(o),{status:'Accepted',expected:'2027-01-10'}));
  await updated;
  await assertSucceeds(getDoc(path(c)));
  const presencePath = db => doc(db,'presence','customer-A');
  const signal = new Promise((resolve,reject) => {
    const timeout = setTimeout(() => { stopPresence(); reject(new Error('No presence update')); },8000);
    const stopPresence = onSnapshot(collection(o,'presence'), s => {
      if (s.docs.some(d => d.id === 'customer-A' && d.data().sharing === false)) {
        clearTimeout(timeout); stopPresence(); resolve();
      }
    }, reject);
  });
  await assertFails(setDoc(presencePath(b), {last:serverTimestamp(),sharing:false}));
  await assertFails(setDoc(presencePath(guest), {last:serverTimestamp(),sharing:false}));
  await assertSucceeds(setDoc(presencePath(c), {last:serverTimestamp(),sharing:false}));
  await signal;
  await assertFails(getDoc(presencePath(b)));
  await assertFails(getDocs(collection(c,'presence')));
  await assertFails(setDoc(presencePath(c), {last:serverTimestamp(),sharing:false,name:'Private name'}));
  await assertSucceeds(setDoc(presencePath(c), {last:serverTimestamp(),sharing:true}));
  await assertFails(deleteDoc(presencePath(b)));
  await assertSucceeds(deleteDoc(presencePath(c)));
  console.log('PASS: presence visible to owner with analytics disabled, private for customers, no extra fields, own logout cleanup.');
  console.log('PASS: shared order, owner update, customer realtime subscription, admin escalation blocked, unrelated customer blocked.');
} finally { await env.cleanup(); }
