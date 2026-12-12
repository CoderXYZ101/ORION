/* ORION - Buy popup. Saves the order (Firebase, or the forms setting, or demo) and tells the buyer an email is coming. */
(function(){
  const C = ORION_CONFIG, S = C.sales||{}, $ = s=>document.querySelector(s);
  const modal = $('#buyModal'); if(!modal) return;
  const f = $('#buyForm'), msg = $('#buyMsg');
  const price = id => id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
  const nameOf = id => id==='bundle3' ? (C.bundle3.label||'Any 3 editions') : ((C.editions.find(e=>e.id===id)||{}).name||id);
  const sel = $('#buyEdition');
  sel.innerHTML = C.editions.filter(e=>e.price).map(e=>`<option value="${e.id}">${e.name} · ${C.symbol}${price(e.id)}</option>`).join('') + `<option value="bundle3">${nameOf('bundle3')} · ${C.symbol}${C.bundle3.price}</option>`;
  let picks = '';
  const close = ()=>{ modal.classList.remove('open'); document.body.style.overflow=''; };
  window.orionBuy = function(id, extra){
    picks = extra||''; sel.value = id; f.elements.note.value=''; f.elements.website.value=''; f.hidden=false; $('#buyDone').hidden=true; msg.textContent=''; msg.className='muted';
    $('#buyPicks').textContent = picks ? 'Your 3 editions: '+picks.split('-').map(nameOf).join(', ') : '';
    modal.classList.add('open'); document.body.style.overflow='hidden'; setTimeout(()=>f.elements.name.focus(),50);
  };
  sel.onchange = ()=>{ if(sel.value!=='bundle3') { picks=''; $('#buyPicks').textContent=''; } };
  $('#buyClose').onclick = close; $('#buyOk').onclick = close;
  modal.addEventListener('click', e=>{ if(e.target===modal) close(); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape' && modal.classList.contains('open')) close(); });
  if(S.supportEmail){ $('#buySupport').innerHTML = 'Questions? <a href="mailto:'+encodeURI(S.supportEmail)+'">'+S.supportEmail.replace(/</g,'')+'</a>'; }

  f.onsubmit = async e=>{
    e.preventDefault();
    const d = { name:f.elements.name.value.trim().slice(0,80), email:f.elements.email.value.trim().slice(0,120), edition:sel.value, picks:picks.slice(0,80), note:f.elements.note.value.trim().slice(0,1000) };
    if(!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)){ msg.textContent='Please enter your name and a valid email.'; msg.className='bad'; return; }
    if(f.elements.website.value){ return done('OR-THANKS', 'sent'); }           // honeypot: bots fill hidden fields
    const last = +orionStore.get('orion-last-order','0');
    if(Date.now()-last < 60000){ msg.textContent='You just sent an order. Please wait a minute before sending another.'; msg.className='bad'; return; }
    const btn = $('#buySend'); btn.disabled = true; msg.textContent='Sending…'; msg.className='muted';
    try{
      let ref, how;
      if(orionFireOn()){
        const F = await orionFire();
        const r = await F.fs.addDoc(F.fs.collection(F.db,'orders'), { ...d, status:'new', createdAt:F.fs.serverTimestamp() });
        ref = orionOrderNo(r.id); how='sent';
      } else {
        how = await orionSend('order', {...d, edition:nameOf(d.edition), price:C.symbol+price(d.edition)}, (C.orders||{}).endpoint);
        ref = 'OR-' + Date.now().toString(36).slice(-6).toUpperCase();
      }
      orionStore.set('orion-last-order', String(Date.now()));
      done(ref, how, d);
    }catch(err){
      msg.textContent = 'Sorry, the order could not be sent. Check your internet and try again' + (S.supportEmail?', or email '+S.supportEmail:'') + '.'; msg.className='bad';
    }finally{ btn.disabled=false; }
  };
  function done(ref, how, d){
    f.hidden = true; $('#buyDone').hidden = false; $('#buyRef').textContent = ref;
    $('#buyEmailTo').textContent = d ? d.email : 'you';
    $('#buyDemo').hidden = how!=='demo';
  }
})();
