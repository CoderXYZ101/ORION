/* ORION - private order page (order.html#<id>). Shows status, messages, payment details and the licence key.
   Everything typed by people is shown with textContent only (never as HTML). */
(function(){
  const C = ORION_CONFIG, $ = s=>document.querySelector(s);
  const nameOf = id => id==='bundle3' ? (C.bundle3.label||'Any 3 editions') : ((C.editions.find(e=>e.id===id)||{}).name||id);
  const priceOf = id => id==='bundle3' ? C.bundle3.price : id==='core' ? (C.core.saleOn?C.core.salePrice:C.core.price) : ((C.editions.find(e=>e.id===id)||{}).price||0);
  const KIND = { order:'Order', custom:'Custom request', contact:'Message' };
  const STATUS = { new:'Received', awaiting:'Waiting for payment', paid:'Paid', sent:'Key sent', replied:'Answered', closed:'Closed' };
  const safeUrl = u => { try{ const x = new URL(String(u||'')); return x.protocol==='https:' ? x.href : ''; }catch(e){ return ''; } };
  const fmt = ts => ts && ts.toDate ? ts.toDate().toLocaleString([], {dateStyle:'medium', timeStyle:'short'}) : '';
  const copy = (txt, ok)=> (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(()=>orionToast(ok), ()=>orionToast('Select it and copy it by hand.'));
  const el = (tag, cls, text)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(text!=null) e.textContent=text; return e; };

  const id = decodeURIComponent(location.hash.slice(1)).trim();
  window.addEventListener('hashchange', ()=>location.reload());

  if(!/^[A-Za-z0-9]{20,40}$/.test(id)) return showMine();
  if(!orionFireOn()){ $('#oSetup').hidden = false; return; }
  showOne();

  function showMine(){
    $('#mine').hidden = false;
    const box = $('#mineList'), l = orionMyOrders(); box.innerHTML = '';
    if(!l.length){ box.append(el('p','muted','Nothing saved in this browser yet. If you have your private link, paste it below.')); }
    l.forEach(o=>{ const a = el('a','o-row'); a.href = 'order.html#'+o.id;
      a.append(el('b','',orionOrderNo(o.id)), el('span','',(KIND[o.kind]||'Order') + (o.label?' · '+o.label:'')), el('span','muted',o.at?new Date(o.at).toLocaleDateString():''));
      box.append(a); });
    $('#pasteForm').onsubmit = e=>{ e.preventDefault(); const v = e.target.link.value.trim(), m = v.match(/#([A-Za-z0-9]{20,40})\s*$/) || v.match(/^([A-Za-z0-9]{20,40})$/);
      if(!m){ $('#pasteMsg').textContent = 'That doesn\'t look like an ORION order link.'; return; } location.hash = m[1]; };
  }

  function showOne(){
    $('#one').hidden = false; $('#oTitle').textContent = 'Loading…'; $('#oSub').textContent = '';
    const link = orionOrderLink(id); $('#oLink').value = link;
    $('#oLinkCopy').onclick = ()=>copy(link, 'Link copied. Keep it somewhere safe.');
    $('#oForget').onclick = ()=>{ orionForgetOrder(id); orionToast('Removed from this browser. The link still works.'); };
    $('#oKeyCopy').onclick = ()=>copy($('#oKeyText').value, 'Key copied');
    let order = null, F = null;

    orionFire().then(X=>{ F = X; const fs = F.fs;
      fs.onSnapshot(fs.doc(F.db,'orders',id), snap=>{
        if(!snap.exists()){ $('#one').hidden = true; $('#oTitle').textContent = 'Not found'; $('#oSub').textContent = 'We couldn\'t find this page. Check that you copied the whole link.'; return; }
        order = snap.data(); orionRememberOrder(id, order.kind, order.kind==='order' ? nameOf(order.edition) : KIND[order.kind]); render();
      }, ()=>{ $('#oTitle').textContent = 'Could not load'; $('#oSub').textContent = 'Check your internet connection and reload the page.'; });
      fs.onSnapshot(fs.query(fs.collection(F.db,'orders',id,'msgs'), fs.orderBy('at','asc'), fs.limit(500)), snap=>{
        const box = $('#oMsgs'); box.innerHTML = '';
        if(snap.empty) box.append(el('p','muted','No messages yet.'));
        snap.docs.forEach(d=>{ const m = d.data({serverTimestamps:'estimate'}), mine = m.from==='buyer';
          const b = el('div','o-msg '+(mine?'me':'them')); b.append(el('div','o-who',(mine?'You':'ORION') + (m.at?' · '+fmt(m.at):' · sending…')), el('div','o-text',m.text||''));
          box.append(b); });
        box.scrollTop = box.scrollHeight;
      });
    }).catch(()=>{ $('#oTitle').textContent = 'Could not load'; $('#oSub').textContent = 'Check your internet connection and reload the page.'; });

    function render(){
      const o = order, st = o.status||'new';
      $('#oTag').textContent = '// Private ' + (KIND[o.kind]||'order').toLowerCase();
      $('#oTitle').textContent = o.kind==='order' ? 'My order' : o.kind==='custom' ? 'My custom request' : 'My message';
      $('#oSub').textContent = 'Hi ' + (o.name||'there') + '. My replies appear on this page.';
      $('#oNo').textContent = orionOrderNo(id); $('#oStatus').textContent = STATUS[st]||st; $('#oWhen').textContent = fmt(o.createdAt);
      $('#oWhat').textContent = o.kind==='order' ? nameOf(o.edition) + (o.picks ? ' ('+o.picks.split('-').map(nameOf).join(', ')+')' : '') + ' · ' + (o.amount || orionPriceLabel(o.edition, o.country)) + ' · Windows only' + (o.pcCode ? ' · for PC ' + o.pcCode : '') : '';
      const steps = $('#oSteps'); steps.hidden = o.kind!=='order' || st==='closed'; steps.innerHTML = '';
      const order4 = ['new','awaiting','paid','sent'], at = order4.indexOf(st);
      order4.forEach((k,i)=>{ const li = el('li', i<at?'done':i===at?'now':'', STATUS[k]); steps.append(li); });
      // payment
      const pl = safeUrl(o.payLink), showPay = (o.payNote || pl) && (st==='awaiting' || (st==='new' && o.kind!=='contact'));
      $('#oPay').hidden = !showPay; $('#oAmount').textContent = o.amount || ''; $('#oMethod').textContent = o.country ? 'Pay by ' + orionPayMethod(o.country).name : ''; $('#oSeller').hidden = !o.sellerName; $('#oSellerName').textContent = o.sellerName || ''; $('#oPayNote').textContent = o.payNote || '';
      $('#oPayLink').hidden = !pl; if(pl) $('#oPayLink').href = pl;
      // key
      $('#oKey').hidden = !o.key; $('#oKeyText').value = o.key || '';
      const dl = safeUrl(o.downloadUrl); $('#oDl').hidden = !dl; if(dl) $('#oDl').href = dl;
      // replies
      const closed = st==='closed'; $('#oReply').hidden = closed; $('#oClosed').hidden = !closed;
    }

    $('#oReply').onsubmit = async e=>{
      e.preventDefault(); if(!F || !order) return;
      const t = $('#oText').value.trim().slice(0,3000), msg = $('#oMsg'); if(!t) return;
      const btn = $('#oSend'); btn.disabled = true; msg.textContent = 'Sending…';
      try{ const fs = F.fs, b = fs.writeBatch(F.db);
        b.update(fs.doc(F.db,'orders',id), { lastBuyerAt: fs.serverTimestamp() });
        b.set(fs.doc(fs.collection(F.db,'orders',id,'msgs')), { from:'buyer', text:t, at:fs.serverTimestamp() });
        await b.commit(); $('#oText').value = ''; msg.textContent = 'Sent.';
      }catch(err){ msg.textContent = /permission/i.test(err.code||err.message) ? 'Please wait a few seconds between messages, then try again.' : 'Could not send. Check your internet and try again.'; }
      finally{ btn.disabled = false; }
    };
  }
})();
