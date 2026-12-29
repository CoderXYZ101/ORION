// Firestore rules test. Run from a folder with @firebase/rules-unit-testing, firebase and firebase-tools installed,
// with firestore.rules copied next to it:  npx firebase emulators:exec --only firestore --project demo-orion "node firestore-rules.test.mjs"
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import { doc, collection, collectionGroup, serverTimestamp, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, query, Timestamp } from 'firebase/firestore';
const env = await initializeTestEnvironment({ projectId:'demo-orion', firestore:{ rules:readFileSync('firestore.rules','utf8'), host:'127.0.0.1', port:8085 } });
await env.withSecurityRulesDisabled(async c=>{ await setDoc(doc(c.firestore(),'admins','bossUid'),{note:'me'}); });
const pub = env.unauthenticatedContext().firestore();
const boss = env.authenticatedContext('bossUid',{email:'x@y.z',email_verified:true}).firestore();
const evil = env.authenticatedContext('evilUid',{email:'evil@y.z',email_verified:true}).firestore();
let pass=0, fail=0;
const t = async (n,p)=>{ try{ await p; console.log('PASS',n); pass++; }catch(e){ console.log('FAIL',n,String(e.message).slice(0,140)); fail++; } };
const ord = (o={})=>({ kind:'order', name:'Ann', email:'', edition:'dev', picks:'', country:'IN', pcCode:'PC-ABCD-EFGH-IJKL-MNOP', status:'new', createdAt:serverTimestamp(), lastBuyerAt:serverTimestamp(), ...o });
const newId = db => doc(collection(db,'orders')).id;
async function create(db, data, text){ const id=newId(db); const b=writeBatch(db); b.set(doc(db,'orders',id),data); if(text) b.set(doc(collection(db,'orders',id,'msgs')),{from:'buyer',text,at:serverTimestamp()}); await b.commit(); return id; }
const wait = ms=>new Promise(r=>setTimeout(r,ms));
async function buyerSay(db,id,text,from='buyer'){ const b=writeBatch(db); b.update(doc(db,'orders',id),{lastBuyerAt:serverTimestamp()}); b.set(doc(collection(db,'orders',id,'msgs')),{from,text,at:serverTimestamp()}); await b.commit(); }

let id; await t('create order + first message', assertSucceeds(create(pub, ord(), 'hello').then(x=>id=x)));
await t('create order no email, no message', assertSucceeds(create(pub, ord({email:''}))));
await t('create contact', assertSucceeds(create(pub, (({pcCode,...r})=>r)(ord({kind:'contact',edition:''})), 'question')));
await t('create custom with email', assertSucceeds(create(pub, (({pcCode,...r})=>r)(ord({kind:'custom',edition:'',email:'a@b.co'})), 'need')));
await t('order without country rejected', assertFails(create(pub, (({country,...r})=>r)(ord()))));
await t('bad country rejected', assertFails(create(pub, ord({country:'india'}))));
await t('contact without country ok', assertSucceeds(create(pub, (({country,pcCode,...r})=>r)(ord({kind:'contact',edition:''})))));
await t('order without PC code rejected', assertFails(create(pub, (({pcCode,...r})=>r)(ord()))));
await t('bad PC code rejected', assertFails(create(pub, ord({pcCode:'PC-abcd-1234'}))));
await t('contact with PC code rejected', assertFails(create(pub, (({country,...r})=>r)(ord({kind:'contact',edition:''})))));
await t('contact with edition rejected', assertFails(create(pub, ord({kind:'contact',edition:'core'}))));
await t('short guessable id rejected', assertFails(setDoc(doc(pub,'orders','abc123'), ord())));
await t('status paid on create rejected', assertFails(create(pub, ord({status:'paid'}))));
await t('key on create rejected', assertFails(create(pub, ord({key:'ORION-FAKE'}))));
await t('payLink on create rejected', assertFails(create(pub, ord({payLink:'https://evil'}))));
await t('bad email rejected', assertFails(create(pub, ord({email:'nope'}))));
await t('free edition rejected', assertFails(create(pub, ord({edition:'free'}))));
await t('fake time rejected', assertFails(create(pub, ord({createdAt:Timestamp.fromMillis(0)}))));
await t('first message as owner rejected', assertFails((async()=>{ const i=newId(pub); const b=writeBatch(pub); b.set(doc(pub,'orders',i),ord()); b.set(doc(collection(pub,'orders',i,'msgs')),{from:'owner',text:'pay me here',at:serverTimestamp()}); await b.commit(); })()));
await t('long message rejected', assertFails(create(pub, ord(), 'x'.repeat(3001))));

await t('link holder reads order', assertSucceeds(getDoc(doc(pub,'orders',id))));
await t('link holder reads messages', assertSucceeds(getDocs(collection(pub,'orders',id,'msgs'))));
await t('public cannot list orders', assertFails(getDocs(collection(pub,'orders'))));
await t('signed-in stranger cannot list orders', assertFails(getDocs(collection(evil,'orders'))));
await t('nobody can list all messages (collection group)', assertFails(getDocs(query(collectionGroup(pub,'msgs')))));
await t('stranger cannot list admins', assertFails(getDocs(collection(evil,'admins'))));
await t('stranger cannot make self admin', assertFails(setDoc(doc(evil,'admins','evilUid'),{a:1})));
await t('stranger reads own (missing) admin doc', assertSucceeds(getDoc(doc(evil,'admins','evilUid'))));
await t('stranger cannot read boss admin doc', assertFails(getDoc(doc(evil,'admins','bossUid'))));

await t('buyer cannot set status', assertFails(updateDoc(doc(pub,'orders',id),{status:'sent'})));
await t('buyer cannot set key', assertFails(updateDoc(doc(pub,'orders',id),{key:'ORION-X'})));
await t('buyer cannot change price/payLink', assertFails(updateDoc(doc(pub,'orders',id),{amount:'$1',payLink:'https://x'})));
await t('buyer cannot change name/edition', assertFails(updateDoc(doc(pub,'orders',id),{edition:'core'})));
await t('buyer reply too soon rejected (5 s limit)', assertFails(buyerSay(pub,id,'again')));
await wait(5500);
await t('buyer reply after 5 s', assertSucceeds(buyerSay(pub,id,'second')));
await wait(5500);
await t('buyer cannot write as owner', assertFails(buyerSay(pub,id,'I am the owner','owner')));
await t('message without lastBuyerAt bump rejected', assertFails(setDoc(doc(collection(pub,'orders',id,'msgs')),{from:'buyer',text:'sneak',at:serverTimestamp()})));
await t('message on missing order rejected', assertFails(setDoc(doc(collection(pub,'orders','x'.repeat(20),'msgs')),{from:'buyer',text:'x',at:serverTimestamp()})));
let msgs=[]; await env.withSecurityRulesDisabled(async c=>{ msgs=(await getDocs(collection(c.firestore(),'orders',id,'msgs'))).docs.map(d=>d.id); });
await t('buyer cannot edit a message', assertFails(updateDoc(doc(pub,'orders',id,'msgs',msgs[0]),{text:'changed'})));
await t('buyer cannot delete a message', assertFails(deleteDoc(doc(pub,'orders',id,'msgs',msgs[0]))));
await t('buyer cannot delete order', assertFails(deleteDoc(doc(pub,'orders',id))));
await t('public cannot read private notes', assertFails(getDoc(doc(pub,'orders',id,'private','admin'))));
await t('stranger cannot write owner message', assertFails(setDoc(doc(collection(evil,'orders',id,'msgs')),{from:'owner',text:'x',at:serverTimestamp()})));
await t('stranger cannot set key', assertFails(updateDoc(doc(evil,'orders',id),{key:'ORION-X'})));

await t('admin lists orders', assertSucceeds(getDocs(collection(boss,'orders'))));
await t('admin sets payment + key + status', assertSucceeds(updateDoc(doc(boss,'orders',id),{status:'sent',amount:'$49',payLink:'https://pay',key:'ORION-ABC',lastOwnerAt:serverTimestamp(),ownerSeenAt:serverTimestamp()})));
await t('admin owner message', assertSucceeds(setDoc(doc(collection(boss,'orders',id,'msgs')),{from:'owner',text:'Thanks!',at:serverTimestamp()})));
await t('admin private note', assertSucceeds(setDoc(doc(boss,'orders',id,'private','admin'),{note:'ok'})));
await t('buyer sees key after admin sets it', assertSucceeds(getDoc(doc(pub,'orders',id)).then(s=>{ if(s.data().key!=='ORION-ABC') throw new Error('no key'); })));
await updateDoc(doc(boss,'orders',id),{status:'closed'});
await wait(5500);
await t('buyer cannot reply on closed order', assertFails(buyerSay(pub,id,'hi')));
await t('other collection closed', assertFails(setDoc(doc(pub,'x','y'),{a:1})));
console.log(`\n${pass} passed, ${fail} failed`);
await env.cleanup(); process.exit(0);
