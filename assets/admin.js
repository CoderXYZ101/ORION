/* ORION - owner inbox: orders, custom requests and contact messages, with replies.
   The real lock is firestore.rules: only accounts listed in the admins collection (set up in the Firebase console)
   can list or change conversations. Text from the public is shown with textContent only (never as HTML). */
(function(){
  const C = ORION_CONFIG, S = C.sales||{}, $ = s=>document.querySelector(s);
  const KIND = { order:'Order', custom:'Custom request', contact:'Message' };
  const STATUS = { order:[['new','New'],['awaiting','Waiting for payment'],['paid','Paid'],['sent','Key sent'],['closed','Closed']],
                   custom:[['new','New'],['replied','Answered'],['awaiting','Waiting for payment'],['paid','Paid'],['closed','Closed']],
                   contact:[['new','New'],['replied','Answered'],['closed','Closed']] };
  const stName = (k, s) => ((STATUS[k]||STATUS.order).find(x=>x[0]===s)||[s,s])[1];
  const say = (html)=>{ const s=$('#setup'); s.hidden=!html; s.innerHTML=html||''; };
  const el = (tag, props={}, kids=[])=>{ const e=document.createElement(tag); for(const k in props){ const v=props[k]; if(v==null) continue; if(k==='text') e.textContent=v; else if(k==='cls') e.className=v; else if(k.startsWith('on')) e[k]=v; else if(k==='value') e.value=v; else e.setAttribute(k,v); } kids.forEach(k=>k&&e.append(k)); return e; };
  const priceOf = id => id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
  const nameOf = id => id==='bundle3' ? (C.bundle3.label||'Any 3 editions') : ((C.editions.find(e=>e.id===id)||{}).name||id);
  const R = C.release||{}, pageUrl = (C.siteUrl ? C.siteUrl.replace(/\/$/,'') : location.origin) + '/download.html';
  const dlFor = o => { const sl = R.editionUrl && (R.editionSlug||{})[o.edition]; return sl ? R.editionUrl.replace(/\/?$/,'/') + sl : (R.baseUrl ? R.baseUrl + (R.asset||'ORION-Setup.exe') : pageUrl); };
  const ms = ts => ts && ts.toMillis ? ts.toMillis() : 0;
  const fmt = ts => ts && ts.toDate ? ts.toDate().toLocaleString([], {dateStyle:'medium', timeStyle:'short'}) : '';
  const unread = o => ms(o.lastBuyerAt) > ms(o.ownerSeenAt);
  const copy = (t, ok)=> (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>orionToast(ok),()=>orionToast('Copy failed: select it by hand'));

  if(!orionFireOn()){
    say('<h3>Finish setup first</h3><p>Paste your Firebase web config into <code>assets/config.js</code> (the <code>firebase</code> section), then deploy. Steps are in <code>SALES.md</code>.</p>');
    $('#signIn').disabled = true; return;
  }
  let F, orders=[], tab='todo', me=null, stopList=null, stopMsgs=null, openId=null;

  $('#signIn').onclick = async ()=>{
    try{ F = F || await orionFire(); await F.authMod.signInWithPopup(F.auth, new F.authMod.GoogleAuthProvider()); }
    catch(e){ if(e && /popup-blocked|popup_blocked/.test(e.code||e.message)) { await F.authMod.signInWithRedirect(F.auth, new F.authMod.GoogleAuthProvider()); } else if(!(e&&/popup-closed|cancelled-popup/.test(e.code||''))) say('<p>Sign-in failed: '+String(e.code||e.message).replace(/</g,'')+'</p>'); }
  };
  $('#signOut').onclick = ()=>F.authMod.signOut(F.auth);
  $('#search').oninput = renderList;
  $('#back').onclick = ()=>{ location.hash=''; };
  window.addEventListener('hashchange', route);

  orionFire().then(f=>{ F=f; F.authMod.onAuthStateChanged(F.auth, async u=>{
    me = u; if(stopList){ stopList(); stopList=null; }
    $('#signIn').hidden = !!u; $('#signOut').hidden = !u; $('#panel').hidden = true; $('#detail').hidden = true;
    $('#who').textContent = u ? 'Signed in as '+(u.email||'(no email)') : 'Sign in with your Google account.';
    if(!u){ say(''); return; }
    let ok = false;
    try{ ok = (await F.fs.getDoc(F.fs.doc(F.db,'admins',u.uid))).exists(); }catch(e){ ok = false; }
    if(!ok){ notAdmin(u); return; }
    say(''); listen();
  }); }).catch(()=>say('<p>Could not load Firebase. Check your internet connection and the firebase section in config.js.</p>'));

  function notAdmin(u){
    const s = $('#setup'); s.hidden = false; s.innerHTML = '';
    const uid = el('code',{text:u.uid,cls:'adm-uid'});
    s.append(el('h3',{text:'This account is not an owner yet'}),
      el('p',{text:'To make it the owner, add it once in the Firebase console. Nothing about you goes into the website files.'}),
      el('ol',{cls:'steps'},[
        el('li',{text:'Copy your user ID: '},[uid, el('button',{type:'button',cls:'btn ghost',text:'Copy ID',style:'margin-left:8px;padding:4px 10px',onclick:()=>copy(u.uid,'ID copied')})]),
        el('li',{text:'Firebase console › Firestore Database › Data › Start collection. Collection ID: admins'}),
        el('li',{text:'Document ID: paste your user ID. Add one field: role (string) = owner. Save.'}),
        el('li',{text:'Come back here and reload the page.'})
      ]));
  }

  function listen(){
    const q = F.fs.query(F.fs.collection(F.db,'orders'), F.fs.orderBy('createdAt','desc'), F.fs.limit(300));
    stopList = F.fs.onSnapshot(q, snap=>{
      orders = snap.docs.map(d=>({id:d.id, ...d.data({serverTimestamps:'estimate'})}));
      const n = orders.filter(unread).length; document.title = (n?'('+n+') ':'') + 'ORION · Inbox';
      route();
    }, e=>say('<h3>Could not read the inbox</h3><p>'+(/permission/i.test(e.code||e.message)?'The database said no. Check the admins entry for this account and that the rules are deployed (see SALES.md).':String(e.message).replace(/</g,''))+'</p>'));
  }

  function route(){
    const id = location.hash.slice(1), o = orders.find(x=>x.id===id);
    if(o){ $('#panel').hidden = true; $('#detail').hidden = false; if(openId!==id) openDetail(o); else refreshHead(o); }
    else { if(stopMsgs){ stopMsgs(); stopMsgs=null; } openId=null; $('#detail').hidden = true; $('#panel').hidden = false; renderList(); }
  }

  const TABS = [['todo','Needs reply',o=>unread(o)&&o.status!=='closed'],['order','Orders',o=>o.kind==='order'&&o.status!=='closed'],['custom','Requests',o=>o.kind==='custom'&&o.status!=='closed'],
    ['contact','Messages',o=>o.kind==='contact'&&o.status!=='closed'],['closed','Closed',o=>o.status==='closed'],['all','All',()=>true]];
  function renderList(){
    const tabs=$('#tabs'); tabs.innerHTML='';
    TABS.forEach(([k,l,fn])=>tabs.append(el('button',{type:'button',cls:'chip','aria-pressed':String(tab===k),text:l+' ('+orders.filter(fn).length+')',onclick:()=>{tab=k;renderList();}})));
    const fn = TABS.find(t=>t[0]===tab)[2], term=$('#search').value.trim().toLowerCase();
    const shown = orders.filter(o=>fn(o) && (!term || [o.name,o.email,orionOrderNo(o.id),nameOf(o.edition)].join(' ').toLowerCase().includes(term)))
      .sort((a,b)=>Math.max(ms(b.lastBuyerAt),ms(b.lastOwnerAt))-Math.max(ms(a.lastBuyerAt),ms(a.lastOwnerAt)));
    const list=$('#list'); list.innerHTML='';
    if(!shown.length){ list.append(el('p',{cls:'muted',text: orders.length?'Nothing here.':'Nothing yet. Orders, requests and contact messages appear here.'})); return; }
    shown.forEach(o=>list.append(el('a',{cls:'card adm-row'+(unread(o)?' unread':''),href:'#'+o.id},[
      el('span',{cls:'adm-dot','aria-label':unread(o)?'New message':null}),
      el('div',{cls:'adm-row-main'},[ el('b',{text:(o.name||'?')}), el('span',{cls:'muted',text:' · '+KIND[o.kind]+(o.kind==='order'?' · '+nameOf(o.edition):'')}) ]),
      el('span',{cls:'pill',text:stName(o.kind,o.status||'new')}),
      el('span',{cls:'muted adm-when',text:orionOrderNo(o.id)+' · '+fmt(o.lastBuyerAt||o.createdAt)})
    ])));
  }

  function fill(t, o){ const v={ name:o.name||'', edition:nameOf(o.edition)+(o.picks?' ('+o.picks.split('-').map(nameOf).join(', ')+')':''), price:o.amount||orionPriceLabel(o.edition,o.country), order:orionOrderNo(o.id), seller:o.sellerName||S.sellerName||'' };
    return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m); }

  async function send(o, text, patch){
    const fs=F.fs, b=fs.writeBatch(F.db);
    if(text) b.set(fs.doc(fs.collection(F.db,'orders',o.id,'msgs')), {from:'owner', text:text.slice(0,3000), at:fs.serverTimestamp()});
    b.update(fs.doc(F.db,'orders',o.id), {...(patch||{}), ...(text?{lastOwnerAt:fs.serverTimestamp()}:{}), ownerSeenAt:fs.serverTimestamp(), updatedAt:fs.serverTimestamp()});
    await b.commit();
  }

  function refreshHead(o){ const h=$('#dHead'); if(!h) return; h.innerHTML=''; h.append(...headKids(o)); }
  function headKids(o){
    return [ el('div',{cls:'adm-top'},[ el('b',{text:orionOrderNo(o.id)}), el('span',{cls:'pill',text:KIND[o.kind]}), el('span',{cls:'pill',text:stName(o.kind,o.status||'new')}), el('span',{cls:'muted',text:fmt(o.createdAt)}) ]),
      el('div',{cls:'adm-grid'},[
        el('div',{},[ el('div',{cls:'adm-l',text:'From'}), el('div',{text:o.name||''}), o.email?el('a',{href:'mailto:'+encodeURIComponent(o.email),text:o.email}):el('span',{cls:'muted',text:'No email given'}) ]),
        o.pcCode?el('div',{},[ el('div',{cls:'adm-l',text:'PC code'}), el('code',{text:o.pcCode}) ]):null,
        o.country?el('div',{},[ el('div',{cls:'adm-l',text:'Country'}), el('div',{text:orionCountryName(o.country)}), el('div',{cls:'muted',text:'Pays by '+orionPayMethod(o.country).name}) ]):null,
        o.kind==='order'?el('div',{},[ el('div',{cls:'adm-l',text:'Edition'}), el('div',{text:nameOf(o.edition)+' · '+orionPriceLabel(o.edition,o.country)}), o.picks?el('div',{cls:'muted',text:'Picked: '+o.picks.split('-').map(nameOf).join(', ')}):null ]):null
      ]) ];
  }

  function openDetail(o){
    openId = o.id; if(stopMsgs){ stopMsgs(); stopMsgs=null; }
    const d=$('#dBody'); d.innerHTML=''; window.scrollTo(0,0);
    if(unread(o)) send(o,'',{}).catch(()=>{});                    // mark as seen
    const head = el('div',{cls:'card adm-card',id:'dHead'}, headKids(o));
    const link = orionOrderLink(o.id);
    const linkRow = el('div',{cls:'adm-actions',style:'margin-top:8px'},[ el('button',{type:'button',cls:'btn ghost',text:'Copy their private link',onclick:()=>copy(link,'Link copied. Only send it to this person.')}) ]);
    head.append(linkRow);

    // messages
    const box = el('div',{cls:'o-msgs adm-msgs'}), txt = el('textarea',{maxlength:'3000',placeholder:'Write a reply…','aria-label':'Reply'});
    const status = el('span',{cls:'muted',style:'font-size:.9rem'});
    stopMsgs = F.fs.onSnapshot(F.fs.query(F.fs.collection(F.db,'orders',o.id,'msgs'), F.fs.orderBy('at','asc'), F.fs.limit(500)), snap=>{
      box.innerHTML=''; if(snap.empty) box.append(el('p',{cls:'muted',text:'No messages yet.'}));
      snap.docs.forEach(x=>{ const m=x.data({serverTimestamps:'estimate'}), mine=m.from==='owner';
        box.append(el('div',{cls:'o-msg '+(mine?'me':'them')},[ el('div',{cls:'o-who',text:(mine?'You':o.name||'Buyer')+(m.at?' · '+fmt(m.at):'')}), el('div',{cls:'o-text',text:m.text||''}) ])); });
      box.scrollTop = box.scrollHeight;
      const cur = orders.find(x=>x.id===o.id); if(cur && unread(cur)) send(cur,'',{}).catch(()=>{});
    });
    const sendBtn = el('button',{type:'button',cls:'btn primary',text:'Send reply',onclick:async()=>{
      const t=txt.value.trim(); if(!t) return; sendBtn.disabled=true;
      const cur = orders.find(x=>x.id===o.id)||o, patch = (cur.kind!=='order' && (cur.status||'new')==='new') ? {status:'replied'} : {};
      try{ await send(cur,t,patch); txt.value=''; status.textContent='Sent'; }catch(e){ status.textContent='Could not send: '+(e.code||e.message); } finally{ sendBtn.disabled=false; } }});
    const chat = el('div',{cls:'card adm-card'},[ el('div',{cls:'adm-l',text:'Messages'}), box, el('div',{cls:'o-reply'},[ txt, el('div',{cls:'adm-actions'},[sendBtn,status]) ]) ]);

    // owner fields
    const cur = () => orders.find(x=>x.id===o.id)||o;
    const st = el('select',{'aria-label':'Status'}); (STATUS[o.kind]||STATUS.order).forEach(([k,l])=>{ const op=el('option',{value:k,text:l}); if((o.status||'new')===k) op.selected=true; st.append(op); });
    const amount = el('input',{type:'text',placeholder:'e.g. ₹4,000 or $49',value:o.amount||(o.kind==='order'?orionPriceLabel(o.edition,o.country):'')});
    const seller = el('input',{type:'text',placeholder:'Name the buyer will see when paying',value:o.sellerName||S.sellerName||''});
    const payNote = el('textarea',{placeholder:'e.g. Pay by UPI to: yourname@bank (India) or by PayPal to: you@example.com',maxlength:'1000'}); payNote.value = o.payNote || fill(orionPayMethod(o.country).note||'', o);
    const payLink = el('input',{type:'url',placeholder:'Payment link (optional, https://…)',value:o.payLink||''});
    const key = el('input',{type:'text',placeholder:'Paste licence key (ORION-…)',value:o.key||'',spellcheck:'false'});
    const dl = el('input',{type:'url',value:o.downloadUrl||dlFor(o)});
    const memo = el('textarea',{placeholder:'Private note (only you see this)',maxlength:'2000'});
    F.fs.getDoc(F.fs.doc(F.db,'orders',o.id,'private','admin')).then(s=>{ if(s.exists()) memo.value=s.data().note||''; }).catch(()=>{});
    const fields = () => { const f = { status:st.value, amount:amount.value.trim().slice(0,40), sellerName:seller.value.trim().slice(0,80), payNote:payNote.value.trim().slice(0,1000), payLink:payLink.value.trim().slice(0,500) };
      if(o.kind!=='contact'){ f.key=key.value.trim().slice(0,400); f.downloadUrl=dl.value.trim().slice(0,500); }
      if(o.kind==='order'){ const c=orionPcCode(pc.value); if(pc.value.trim() && !c) throw new Error('The PC code should look like PC-ABCD-EFGH-IJKL-MNOP'); f.pcCode=c; }
      if(f.payLink && !/^https:\/\//.test(f.payLink)) throw new Error('The payment link must start with https://');
      return f; };
    const saveAll = async (extra, text, note) => { try{ const f={...fields(),...(extra||{})}; await send(cur(), text||'', f);
        await F.fs.setDoc(F.fs.doc(F.db,'orders',o.id,'private','admin'), {note:memo.value.trim().slice(0,2000)});
        if(extra&&extra.status) st.value=extra.status; orionToast(note||'Saved'); }catch(e){ orionToast('Could not save: '+(e.code||e.message)); } };
    const pc = el('input',{type:'text',placeholder:'PC-ABCD-EFGH-IJKL-MNOP',value:o.pcCode||'',spellcheck:'false',style:'font-family:var(--mono)'});
    const serial = String(orionSerial(o.id)), keyType = o.edition==='core'?'Core':'Pro';
    const kids = [ el('label',{},[el('span',{cls:'adm-l',text:'Status'}),st]) ];
    if(o.kind!=='contact') kids.push(
      el('label',{},[el('span',{cls:'adm-l',text:'Price shown to buyer'}),amount]),
      el('label',{},[el('span',{cls:'adm-l',text:'Seller name (shown before paying)'}),seller]),
      el('label',{},[el('span',{cls:'adm-l',text:'Payment link (optional)'}),payLink]),
      el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:'How to pay (UPI ID or PayPal), shown to buyer'}),payNote]),
      el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:'Licence key (buyer sees it as soon as you save)'}),key]),
      o.kind!=='order'?null:el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:"Buyer's PC code (the key only works on this PC)"}), el('div',{cls:'link-row'},[pc, el('button',{type:'button',cls:'btn ghost',text:'Copy PC code',onclick:()=>{ const c=orionPcCode(pc.value); c?copy(c,'PC code copied'):orionToast('No valid PC code yet. Ask the buyer for it in the chat.'); }})])]),
      el('div',{cls:'adm-wide adm-cmd'},[ el('span',{cls:'adm-l',text:'Make the key in Key Maker on your PC'}), el('code',{text:'Edition: '+keyType+'   Serial: '+serial+'   Note: '+orionOrderNo(o.id)}), el('button',{type:'button',cls:'btn ghost',text:'Copy serial',onclick:()=>copy(serial,'Serial copied')}) ]),
      el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:'Download link'}),dl]));
    kids.push(el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:'Private note'}),memo]));
    const actions = [];
    if(o.kind!=='contact'){
      actions.push(el('button',{type:'button',cls:'btn ghost',text:'1 · Send payment details',onclick:()=>{ if(!payNote.value.trim()&&!payLink.value.trim()){ orionToast('Fill in "How to pay" first.'); return; } if(/\[type /i.test(payNote.value)){ orionToast('Replace the [type your …] part with your real UPI ID or PayPal address first.'); payNote.focus(); return; } saveAll({status:'awaiting'}, fill(S.payMessage,cur()), 'Payment details sent'); }}));
      actions.push(el('button',{type:'button',cls:'btn ghost',text:'Mark paid',onclick:()=>saveAll({status:'paid'},'', 'Marked paid')}));
      if(o.kind==='order') actions.push(el('button',{type:'button',cls:'btn primary',text:'2 · Send key',onclick:()=>{ if(!/^ORION-/.test(key.value.trim())){ orionToast('Paste the licence key first.'); return; } if(!orionPcCode(pc.value)){ orionToast('Add the buyer\'s PC code first. The key must be made for that PC.'); return; } saveAll({status:'sent'}, fill(S.keyMessage,cur()), 'Key sent'); }}));
    }
    actions.push(el('button',{type:'button',cls:'btn ghost',text:'Save',onclick:()=>saveAll(null,'')}));
    const form = el('div',{cls:'card adm-card'},[ el('div',{cls:'adm-form'},kids), el('div',{cls:'adm-actions'},actions) ]);
    d.append(head, chat, form);
  }
})();
