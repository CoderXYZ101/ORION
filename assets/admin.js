/* ORION - owner order panel. The real lock is firestore.rules: only the admin emails listed there can read orders.
   Order text comes from the public, so everything is shown with textContent (never as HTML). */
(function(){
  const C = ORION_CONFIG, S = C.sales||{}, $ = s=>document.querySelector(s);
  const admins = (S.adminEmails||[]).map(e=>e.toLowerCase()).filter(e=>!e.startsWith('your-admin'));
  const STATUS = [['new','New'],['awaiting','Waiting for payment'],['paid','Paid'],['sent','Key sent'],['cancelled','Cancelled']];
  const say = (html)=>{ const s=$('#setup'); s.hidden=!html; s.innerHTML=html||''; };
  const el = (tag, props={}, kids=[])=>{ const e=document.createElement(tag); for(const k in props){ if(k==='text') e.textContent=props[k]; else if(k==='cls') e.className=props[k]; else if(k.startsWith('on')) e[k]=props[k]; else e.setAttribute(k,props[k]); } kids.forEach(k=>k&&e.append(k)); return e; };
  const priceOf = id => id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
  const nameOf = id => id==='bundle3' ? (C.bundle3.label||'Any 3 editions') : ((C.editions.find(e=>e.id===id)||{}).name||id);
  const R = C.release||{}, pageUrl = (C.siteUrl ? C.siteUrl.replace(/\/$/,'') : location.origin) + '/download.html';
  const dlFor = o => { const sl = R.editionUrl && (R.editionSlug||{})[o.edition]; return sl ? R.editionUrl.replace(/\/?$/,'/') + sl : (R.baseUrl ? R.baseUrl + (R.asset||'ORION-Setup.exe') : pageUrl); };
  const payLinkFor = o => o.payLink || (S.paymentLinks||{})[o.edition] || (S.paymentLinks||{}).any || '';

  if(!orionFireOn()){
    say('<h3>Finish setup first</h3><p>Paste your Firebase web config into <code>assets/config.js</code> (the <code>firebase</code> section) and your Google email into <code>sales.adminEmails</code> and <code>firestore.rules</code>. Steps are in <code>SALES.md</code>.</p>');
    $('#signIn').disabled = true; return;
  }
  let F, orders=[], tab='new', me=null;

  $('#signIn').onclick = async ()=>{
    try{ F = F || await orionFire(); await F.authMod.signInWithPopup(F.auth, new F.authMod.GoogleAuthProvider()); }
    catch(e){ if(e && /popup-blocked|popup_blocked/.test(e.code||e.message)) { await F.authMod.signInWithRedirect(F.auth, new F.authMod.GoogleAuthProvider()); } else if(!(e&&/popup-closed|cancelled-popup/.test(e.code||''))) say('<p>Sign-in failed: '+String(e.code||e.message).replace(/</g,'')+'</p>'); }
  };
  $('#signOut').onclick = ()=>F.authMod.signOut(F.auth);
  $('#refresh').onclick = load;
  $('#search').oninput = render;

  orionFire().then(f=>{ F=f; F.authMod.onAuthStateChanged(F.auth, u=>{
    me = u; const ok = u && admins.includes((u.email||'').toLowerCase());
    $('#signIn').hidden = !!u; $('#signOut').hidden = !u; $('#refresh').hidden = !ok; $('#panel').hidden = !ok;
    $('#who').textContent = u ? 'Signed in as '+u.email : 'Sign in with your admin Google account.';
    if(u && !ok){ say('<h3>Not an admin account</h3><p>This Google account is not in the admin list. Sign out and use your admin account.</p>'); return; }
    say(''); if(ok) load();
  }); }).catch(()=>say('<p>Could not load Firebase. Check your internet connection and the firebase section in config.js.</p>'));

  async function load(){
    $('#list').textContent = 'Loading orders…';
    try{
      const q = F.fs.query(F.fs.collection(F.db,'orders'), F.fs.orderBy('createdAt','desc'), F.fs.limit(300));
      const snap = await F.fs.getDocs(q); orders = snap.docs.map(d=>({id:d.id, ...d.data()}));
      render();
    }catch(e){ $('#list').textContent=''; say('<h3>Could not read orders</h3><p>'+(/permission/i.test(e.code||e.message)?'The database said no. Make sure this email is in <code>firestore.rules</code> and you ran <code>firebase deploy --only firestore:rules</code>.':String(e.message).replace(/</g,''))+'</p>'); }
  }

  function render(){
    const tabs=$('#tabs'); tabs.innerHTML='';
    [['all','All'],...STATUS].forEach(([k,l])=>{ const n=k==='all'?orders.length:orders.filter(o=>(o.status||'new')===k).length;
      tabs.append(el('button',{type:'button',cls:'chip','aria-pressed':String(tab===k),text:l+' ('+n+')',onclick:()=>{tab=k;render();}})); });
    const term=$('#search').value.trim().toLowerCase();
    const list=$('#list'); list.innerHTML='';
    const shown = orders.filter(o=>(tab==='all'||(o.status||'new')===tab) && (!term || [o.name,o.email,orionOrderNo(o.id),o.id].join(' ').toLowerCase().includes(term)));
    if(!shown.length){ list.append(el('p',{cls:'muted',text: orders.length?'No orders here.':'No orders yet. They appear here when someone clicks Buy.'})); return; }
    shown.forEach(o=>list.append(card(o)));
  }

  function fill(t, o){ const v={ name:o.name||'', edition:nameOf(o.edition)+(o.picks?' ('+o.picks.split('-').map(nameOf).join(', ')+')':''), price:C.symbol+priceOf(o.edition), order:orionOrderNo(o.id),
      payLink:payLinkFor(o)||'[payment link]', payNote:S.paymentNote||'', downloadUrl:dlFor(o), key:o.key||'[licence key]', support:S.supportEmail||'' };
    return t.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m); }
  function gmail(o, tpl){ const u=new URL('https://mail.google.com/mail/'); u.searchParams.set('view','cm'); u.searchParams.set('fs','1'); u.searchParams.set('to',o.email);
    u.searchParams.set('su',fill(tpl.subject,o)); u.searchParams.set('body',fill(tpl.body,o)); if(me&&me.email) u.searchParams.set('authuser',me.email); return u.href; }
  function mailto(o,tpl){ return 'mailto:'+encodeURIComponent(o.email)+'?subject='+encodeURIComponent(fill(tpl.subject,o))+'&body='+encodeURIComponent(fill(tpl.body,o)); }

  async function save(o, patch, note){
    try{ await F.fs.updateDoc(F.fs.doc(F.db,'orders',o.id), {...patch, updatedAt:F.fs.serverTimestamp()}); Object.assign(o,patch); orionToast(note||'Saved'); render(); }
    catch(e){ orionToast('Could not save: '+(e.code||e.message)); }
  }

  function card(o){
    const when = o.createdAt && o.createdAt.toDate ? o.createdAt.toDate().toLocaleString() : '';
    const st = el('select',{'aria-label':'Status'}); STATUS.forEach(([k,l])=>{ const op=el('option',{value:k,text:l}); if((o.status||'new')===k) op.selected=true; st.append(op); });
    const pay = el('input',{type:'url',placeholder:'Payment link',value:payLinkFor(o)});
    const key = el('input',{type:'text',placeholder:'Paste licence key (ORION-…)',value:o.key||'',spellcheck:'false'});
    const memo = el('textarea',{placeholder:'Private note (only you see this)',maxlength:'2000'}); memo.value=o.adminNote||'';
    const cmd = 'python tools\\make_licence.py --edition '+(o.edition==='core'?'core':'pro')+' --serial '+orionSerial(o.id)+' --note "'+orionOrderNo(o.id)+' '+String(o.email).replace(/["\\]/g,'')+'"';
    const fields = ()=>({ status:st.value, payLink:pay.value.trim(), key:key.value.trim(), adminNote:memo.value.trim() });
    const openMail = (tpl, status, need)=>{ const f=fields(); if(need==='pay'&&!f.payLink){ orionToast('Add a payment link first.'); return; } if(need==='key'&&!/^ORION-/.test(f.key)){ orionToast('Paste the licence key first.'); return; }
      Object.assign(o,f); window.open(gmail(o,tpl),'_blank','noopener'); save(o,{...f,status, ['mail_'+status]:new Date().toISOString()}, 'Gmail opened. Status set to: '+STATUS.find(s=>s[0]===status)[1]); };
    return el('article',{cls:'card adm-card'},[
      el('div',{cls:'adm-top'},[ el('b',{text:orionOrderNo(o.id)}), el('span',{cls:'pill',text:(STATUS.find(s=>s[0]===(o.status||'new'))||STATUS[0])[1]}), el('span',{cls:'muted',text:when}) ]),
      el('div',{cls:'adm-grid'},[
        el('div',{},[ el('div',{cls:'adm-l',text:'Buyer'}), el('div',{text:o.name||''}), el('a',{href:'mailto:'+encodeURIComponent(o.email||''),text:o.email||''}) ]),
        el('div',{},[ el('div',{cls:'adm-l',text:'Edition'}), el('div',{text:nameOf(o.edition)+' · '+C.symbol+priceOf(o.edition)}), o.picks?el('div',{cls:'muted',text:'Picked: '+o.picks.split('-').map(nameOf).join(', ')}):null ]),
        el('div',{cls:'adm-wide'},[ el('div',{cls:'adm-l',text:'Their note'}), el('div',{cls:'adm-note',text:o.note||'(none)'}) ])
      ]),
      el('div',{cls:'adm-form'},[
        el('label',{},[el('span',{cls:'adm-l',text:'Status'}),st]),
        el('label',{},[el('span',{cls:'adm-l',text:'Payment link'}),pay]),
        el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:'Licence key'}),key]),
        el('div',{cls:'adm-wide adm-cmd'},[ el('span',{cls:'adm-l',text:'Make the key on your PC (in the orion_v1 folder)'}), el('code',{text:cmd}),
          el('button',{type:'button',cls:'btn ghost',text:'Copy command',onclick:()=>navigator.clipboard.writeText(cmd).then(()=>orionToast('Command copied'),()=>orionToast('Copy failed: select it by hand'))}) ]),
        el('label',{cls:'adm-wide'},[el('span',{cls:'adm-l',text:'Private note'}),memo])
      ]),
      el('div',{cls:'adm-actions'},[
        el('button',{type:'button',cls:'btn ghost',text:'1 · Email payment link',onclick:()=>openMail(S.payEmail,'awaiting','pay')}),
        el('button',{type:'button',cls:'btn ghost',text:'Mark paid',onclick:()=>save(o,{...fields(),status:'paid'},'Marked paid')}),
        el('button',{type:'button',cls:'btn primary',text:'2 · Email download + key',onclick:()=>openMail(S.deliveryEmail,'sent','key')}),
        el('button',{type:'button',cls:'btn ghost',text:'Save',onclick:()=>save(o,fields())}),
        el('a',{cls:'muted adm-alt',href:mailto(o,(o.status==='paid'||o.status==='sent')?S.deliveryEmail:S.payEmail),text:'Use my mail app instead'})
      ])
    ]);
  }
})();
