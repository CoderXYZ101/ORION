/* ORION - Buy popup. Creates the order in Firebase and gives the buyer a private order page (order.html#<id>),
   where the owner replies with how to pay and, later, the licence key. No email needed. */
(function(){
  const C = ORION_CONFIG, $ = s=>document.querySelector(s);
  const modal = $('#buyModal'); if(!modal) return;
  const f = $('#buyForm'), msg = $('#buyMsg'), open = orionFireOn();
  const price = id => id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
  const nameOf = id => id==='bundle3' ? (C.bundle3.label||'Any 3 editions') : ((C.editions.find(e=>e.id===id)||{}).name||id);
  const sel = $('#buyEdition'), ctry = $('#buyCountry');
  orionCountries().forEach(([c,n])=>{ const o=document.createElement('option'); o.value=c; o.textContent=n; ctry.append(o); });
  ctry.value = orionGuessCountry();
  function labels(){ const c = ctry.value, v = sel.value;
    sel.innerHTML = [...C.editions.filter(e=>e.price).map(e=>[e.id,e.name]), ['bundle3',nameOf('bundle3')]].map(([id,n])=>`<option value="${id}">${n} · ${orionPriceLabel(id,c)}</option>`).join('');
    if(v) sel.value = v;
    const m = orionPayMethod(c); $('#buyPayHint').textContent = c ? 'You pay by ' + m.name + '. Payment details appear on your private order page after you order.' : 'Choose your country to see how you pay.'; }
  labels(); ctry.onchange = labels;
  $('#buyPc').addEventListener('change', e=>{ const c = orionPcCode(e.target.value); if(c) e.target.value = c; });
  let picks = '';
  const close = ()=>{ modal.classList.remove('open'); document.body.style.overflow=''; };
  window.orionBuy = function(id, extra){
    picks = extra||''; labels(); sel.value = id; $('#buyAgree').checked = false; f.elements.note.value=''; f.elements.website.value=''; $('#buyDone').hidden=true; msg.textContent=''; msg.className='muted';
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
    const d = { name:f.elements.name.value.trim().slice(0,80), email:f.elements.email.value.trim().slice(0,120), edition:sel.value, picks:picks.slice(0,80), country:ctry.value, pc:f.elements.pc.value };
    const note = f.elements.note.value.trim().slice(0,1000);
    if(!d.name){ msg.textContent='Please enter your name.'; msg.className='bad'; return; }
    if(!/^[A-Z]{2}$/.test(d.country)){ msg.textContent='Please choose your country.'; msg.className='bad'; return; }
    if(!orionPcCode(d.pc)){ msg.textContent='Please paste your PC code from ORION (Settings › Licence › COPY PC CODE). It looks like PC-ABCD-EFGH-IJKL-MNOP.'; msg.className='bad'; return; }
    if(!$('#buyAgree').checked){ msg.textContent='Please tick the box to agree to the Terms and Refund Policy.'; msg.className='bad'; return; }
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
