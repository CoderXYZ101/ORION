/* ORION - Buy popup. Creates the order in Firebase and gives the buyer a private order page (order.html#<id>),
   where the owner replies with how to pay and, later, the licence key. No email needed. */
(function(){
  const C = ORION_CONFIG, $ = s=>document.querySelector(s);
  const modal = $('#buyModal'); if(!modal) return;
  const f = $('#buyForm'), msg = $('#buyMsg'), open = orionFireOn();
  const price = id => id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
  const nameOf = id => id==='bundle3' ? (C.bundle3.label||'Any 3 editions') : ((C.editions.find(e=>e.id===id)||{}).name||id);
  const sel = $('#buyEdition');
  sel.innerHTML = C.editions.filter(e=>e.price).map(e=>`<option value="${e.id}">${e.name} · ${C.symbol}${price(e.id)}</option>`).join('') + `<option value="bundle3">${nameOf('bundle3')} · ${C.symbol}${C.bundle3.price}</option>`;
  let picks = '';
  const close = ()=>{ modal.classList.remove('open'); document.body.style.overflow=''; };
  window.orionBuy = function(id, extra){
    picks = extra||''; sel.value = id; f.elements.note.value=''; f.elements.website.value=''; $('#buyDone').hidden=true; msg.textContent=''; msg.className='muted';
    // Until Firebase is set up, nobody would receive the order, so say ordering isn't open (and show no order number).
    $('#buyClosed').hidden = open; f.hidden = !open;
    $('#buyPicks').textContent = picks ? 'Your 3 editions: '+picks.split('-').map(nameOf).join(', ') : '';
    modal.classList.add('open'); document.body.style.overflow='hidden'; if(open) setTimeout(()=>f.elements.name.focus(),50);
  };
  sel.onchange = ()=>{ if(sel.value!=='bundle3') { picks=''; $('#buyPicks').textContent=''; } };
  $('#buyClose').onclick = close; $('#buyOk').onclick = close;
  modal.addEventListener('click', e=>{ if(e.target===modal) close(); });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape' && modal.classList.contains('open')) close(); });
  $('#buyCopy').onclick = ()=>{ const i=$('#buyLink'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(()=>orionToast('Link copied. Keep it somewhere safe.'), ()=>{ try{ document.execCommand('copy'); orionToast('Link copied.'); }catch(e){ orionToast('Select the link and copy it by hand.'); } }); };

  f.onsubmit = async e=>{
    e.preventDefault();
    if(!open) return;
    const d = { name:f.elements.name.value.trim().slice(0,80), email:f.elements.email.value.trim().slice(0,120), edition:sel.value, picks:picks.slice(0,80) };
    const note = f.elements.note.value.trim().slice(0,1000);
    if(!d.name){ msg.textContent='Please enter your name.'; msg.className='bad'; return; }
    if(d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)){ msg.textContent='That email doesn\'t look right. You can also leave it empty.'; msg.className='bad'; return; }
    if(f.elements.website.value){ close(); return; }           // honeypot: bots fill hidden fields
    const last = +orionStore.get('orion-last-order','0');
    if(Date.now()-last < 60000){ msg.textContent='You just sent an order. Please wait a minute before sending another.'; msg.className='bad'; return; }
    const btn = $('#buySend'); btn.disabled = true; msg.textContent='Sending…'; msg.className='muted';
    try{
      const id = await orionStartTicket('order', {...d, label:nameOf(d.edition)}, note);
      orionStore.set('orion-last-order', String(Date.now()));
      f.hidden = true; $('#buyDone').hidden = false; $('#buyRef').textContent = orionOrderNo(id);
      const link = orionOrderLink(id); $('#buyLink').value = link; $('#buyOpen').href = link;
    }catch(err){
      msg.textContent = 'Sorry, the order could not be sent. Check your internet and try again.'; msg.className='bad';
    }finally{ btn.disabled=false; }
  };
})();
