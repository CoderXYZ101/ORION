/* ORION - tiny Firebase loader (orders, order chat, admin). Loads the official Firebase SDK from Google only when needed. */
(function(){
  const F = (window.ORION_CONFIG||{}).firebase || {};
  const base = 'https://www.gstatic.com/firebasejs/' + (F.sdk||'13.4.0') + '/';
  let ready = null;
  window.orionFireOn = () => !!(F.apiKey && F.projectId);
  window.orionFire = function(){
    if(!orionFireOn()) return Promise.reject(new Error('Firebase is not set up in config.js'));
    return ready || (ready = (async()=>{
      const [app, fs, auth] = await Promise.all([import(base+'firebase-app.js'), import(base+'firebase-firestore.js'), import(base+'firebase-auth.js')]);
      const a = app.initializeApp({ apiKey:F.apiKey, authDomain:F.authDomain||(F.projectId+'.firebaseapp.com'), projectId:F.projectId, appId:F.appId });
      return { app:a, db:fs.getFirestore(a), auth:auth.getAuth(a), fs, authMod:auth };
    })().catch(e=>{ ready=null; throw e; }));
  };
  const fnv = s => { let h=0x811c9dc5; for(const c of String(s)){ h^=c.charCodeAt(0); h=Math.imul(h,0x01000193)>>>0; } return h>>>0; };
  // Short order number and licence serial, both made from the order's id. They reveal nothing about the id itself,
  // so the order number is safe to show or say out loud. The id (in the private link) is the real secret.
  window.orionOrderNo = id => 'OR-' + (fnv('no:'+id) % 2176782336).toString(36).toUpperCase().padStart(6,'0');
  window.orionSerial = id => 1000000000 + (fnv(id) % 2000000000);

  // Private order links: order.html#<id>. The part after # never leaves the browser (not sent to the server or in referrers).
  window.orionOrderLink = id => new URL('order.html#' + id, location.href).href;
  // Orders made in this browser, so the buyer can find them again here (the link is still the only way in elsewhere).
  const KEY = 'orion-my-orders';
  window.orionMyOrders = () => { try{ const l = JSON.parse(orionStore.get(KEY,'[]')); return Array.isArray(l) ? l.filter(x=>x && /^[A-Za-z0-9]{20,40}$/.test(x.id)) : []; }catch(e){ return []; } };
  window.orionRememberOrder = (id, kind, label) => { const l = orionMyOrders().filter(x=>x.id!==id); l.unshift({id, kind, label:String(label||'').slice(0,80), at:Date.now()}); orionStore.set(KEY, JSON.stringify(l.slice(0,30))); };
  window.orionForgetOrder = id => orionStore.set(KEY, JSON.stringify(orionMyOrders().filter(x=>x.id!==id)));

  // Start a conversation: kind = 'order' | 'custom' | 'contact'. Returns its id. The first message is optional.
  window.orionStartTicket = async function(kind, d, text){
    const X = await orionFire(), fs = X.fs;
    const ref = fs.doc(fs.collection(X.db, 'orders'));            // random 20-character id
    const b = fs.writeBatch(X.db);
    const data = { kind, name:String(d.name||'').trim().slice(0,80), email:String(d.email||'').trim().slice(0,120),
      edition: kind==='order' ? d.edition : '', status:'new', createdAt:fs.serverTimestamp(), lastBuyerAt:fs.serverTimestamp() };
    if(kind==='order') data.picks = String(d.picks||'').slice(0,80);
    if(/^[A-Z]{2}$/.test(d.country||'')) data.country = d.country;
    if(kind==='order' && orionPcCode(d.pc)) data.pcCode = orionPcCode(d.pc);
    b.set(ref, data);
    const t = String(text||'').trim().slice(0,3000);
    if(t) b.set(fs.doc(fs.collection(X.db,'orders',ref.id,'msgs')), { from:'buyer', text:t, at:fs.serverTimestamp() });
    await b.commit();
    orionRememberOrder(ref.id, kind, d.label || '');
    return ref.id;
  };
})();

/* Shows the private link after a custom request or contact message is sent (same warning as the Buy popup). */
window.orionShowTicketLink = function(el, id, what){
  const link = orionOrderLink(id), box = document.createElement('div'); box.className = 'link-box';
  const p = (cls, html)=>{ const e=document.createElement('p'); if(cls) e.className=cls; e.innerHTML=html; return e; };
  const b = document.createElement('b'); b.textContent = '✓ Sent. Save your private link';
  const row = document.createElement('div'); row.className = 'link-row';
  const inp = document.createElement('input'); inp.readOnly = true; inp.value = link; inp.setAttribute('aria-label','Your private link');
  const cp = document.createElement('button'); cp.type='button'; cp.className='btn ghost'; cp.textContent='Copy link';
  cp.onclick = ()=>{ inp.select(); (navigator.clipboard?navigator.clipboard.writeText(link):Promise.reject()).then(()=>orionToast('Link copied. Keep it somewhere safe.'),()=>orionToast('Select the link and copy it by hand.')); };
  const go = document.createElement('a'); go.className='btn primary'; go.href=link; go.textContent='Open it';
  row.append(inp, cp, go);
  box.append(b, p('', 'My reply to your ' + what + ' appears on this page, and you can write back there.'),
    p('warn-t', '<b>This link is the only way back in.</b> If you lose it, you lose access to this conversation. Keep it private.'), row);
  el.innerHTML = ''; el.append(box);
};

/* Country, price and payment method helpers (shared by the Buy popup, order page and admin page). */
(function(){
  const C = window.ORION_CONFIG||{}, S = C.sales||{};
  const CODES = 'AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW XK'.split(' ');
  let dn = null; try{ dn = new Intl.DisplayNames(['en'], {type:'region'}); }catch(e){}
  window.orionCountryName = c => { try{ return (dn && dn.of(c)) || c; }catch(e){ return c; } };
  window.orionCountries = () => CODES.map(c=>[c, orionCountryName(c)]).sort((a,b)=>a[1].localeCompare(b[1]));
  window.orionGuessCountry = () => {
    try{ if(/Asia\/(Kolkata|Calcutta)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) return 'IN'; }catch(e){}
    const m = String(navigator.language||'').match(/-([A-Z]{2})$/i); return m && CODES.includes(m[1].toUpperCase()) ? m[1].toUpperCase() : '';
  };
  // PC code from ORION's Settings › Licence (COPY PC CODE): PC-XXXX-XXXX-XXXX-XXXX. Returns '' if it doesn't fit.
  window.orionPcCode = v => { const t = String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,''); return /^PC[A-Z0-9]{16}$/.test(t) ? 'PC-'+t.slice(2).match(/.{4}/g).join('-') : ''; };
  window.orionPayMethod = c => { const P = S.payMethods||{}; return (c && P[c]) || P.other || {name:'', note:''}; };
  window.orionPriceLabel = (id, c) => {
    if(id==='core' && c==='IN' && C.core && C.core.priceINR) return '₹' + Number(C.core.priceINR).toLocaleString('en-IN');
    const n = id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
    return (C.symbol||'$') + n;
  };
})();
