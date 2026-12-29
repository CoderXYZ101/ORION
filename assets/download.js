(function(){
  const C = ORION_CONFIG, $ = s=>document.querySelector(s), money = n=>n===0?'Free':C.symbol+n;
  const fmtSize = mb => mb>=1024 ? (mb/1024).toFixed(1)+' GB' : mb+' MB';
  let pc = null;

  // ---- plan strip ----
  const eds = C.editions.filter(e=>e.tier==='edition'), prices = eds.map(e=>e.price);
  const plans = [
    {t:'Free', p:'$0', d:'ORION with 4 starter plugins. Yours to keep.', b:'Download Free', act:'dl:free'},
    {t:'Pro editions', p:`${C.symbol}${Math.min(...prices)}–${Math.max(...prices)}`, d:`One-time price per edition. ${C.bundle3.label} for ${C.symbol}${C.bundle3.price}.`, b:"Build a bundle", act:"scroll:bundle"},
    {t:'ORION Core', p: C.core.saleOn?`${C.symbol}${C.core.salePrice} <s style="font-size:1rem" class="muted">${C.symbol}${C.core.price}</s>`:`${C.symbol}${C.core.price}`, d:'Every edition and plugin, plus personalizing by code.'+(C.core.priceINR?' In India: ₹'+Number(C.core.priceINR).toLocaleString('en-IN')+'.':''), b:'Buy Core', act:'buy:core', hot:true},
    {t:'Custom order', p:'Quoted', d:'Tell us your needs. We reply with price and days, or decline.', b:'Personalize', act:'scroll:personalize'}
  ];
  $('#plans').innerHTML = plans.map(p=>`<div class="card" style="${p.hot?'border-color:var(--accent2)':''}">
    ${p.hot&&C.core.saleOn?'<span class="pill">Launch sale</span>':''}
    <h3 style="margin-top:8px">${p.t}</h3><div class="price">${p.p}</div><p class="muted">${p.d}</p>
    <button class="btn ${p.hot?'primary':'ghost'}" data-act="${p.act}">${p.b}</button>${p.act.startsWith('scroll:personalize')?'':`<div class="win-tag">${icon('monitor')} Windows only</div>`}</div>`).join('');

  // ---- app cards ----
  function fits(e){ if(!pc) return null; return pc.ram>=e.ram && pc.disk>=e.diskGB; }
  function card(e){
    const f = fits(e);
    const price = e.tier==='core' && C.core.saleOn ? `<s>${C.symbol}${C.core.price}</s>${C.symbol}${C.core.salePrice}` : money(e.price);
    const gpuNote = pc && e.vram>pc.vram ? ' (will use CPU, slower)' : '';
    return `<article class="card app-card" style="--c:${e.color}" data-tier="${e.tier}">
      <div class="glow"></div>
      <div style="display:flex;gap:12px;align-items:center"><div class="mini-orb"></div>
        <div><h3>${e.name}</h3><span class="pill">${e.tag}</span></div></div>
      <p class="muted" style="margin:0">${e.blurb}</p>
      <div class="price">${price}${e.price?'<span class="muted" style="font-size:.8rem;font-weight:500"> one time</span>':''}</div>
      <div class="specs">
        <div><span class="muted">Download</span><b>${fmtSize(C.release.baseUrl&&C.release.sizeMB||e.sizeMB)}</b></div>
        <div><span class="muted">RAM</span><b>${e.ram} GB+</b></div>
        <div><span class="muted">VRAM</span><b>${e.vram?e.vram+' GB+':'Not needed'}</b></div>
        <div><span class="muted">Disk</span><b>${e.diskGB} GB</b></div>
      </div>
      <div style="font-size:.85rem"><span class="muted">Model pack:</span> ${e.pack}</div>
      ${f===null?'':`<div class="fit ${f?'yes':'no'}">${f?'✓ Fits your PC'+gpuNote:'✕ Needs more RAM or disk'}</div>`}
      <div class="actions">
        <button class="btn primary" data-act="dl:${e.id}">Download</button>
        ${e.price?`<button class="btn ghost" data-act="buy:${e.id}">Buy</button>`:''}
      </div>
      <div class="win-tag">${icon('monitor')} Windows only</div></article>`;
  }
  let filter='all';
  function renderApps(){ $('#apps').innerHTML = C.editions.filter(e=>filter==='all'||e.tier===filter).map(card).join(''); }
  document.querySelectorAll('.tabs .chip').forEach(b=>b.onclick=()=>{ filter=b.dataset.f; document.querySelectorAll('.tabs .chip').forEach(x=>x.setAttribute('aria-pressed',x===b)); renderApps(); });
  renderApps();

  // ---- check my PC ----
  if(navigator.deviceMemory) $('#pcHint').textContent = `Your browser hints at about ${navigator.deviceMemory} GB or more of RAM (browsers cap this number, so check Task Manager).`;
  $('#pcCheck').onclick = ()=>{
    pc = {ram:+$('#pcRam').value||0, vram:+$('#pcVram').value||0, disk:+$('#pcDisk').value||0};
    const ok = C.editions.filter(fits);
    const speed = pc.vram>=4?'fast (3B models on GPU)':pc.vram>=2?'good (small models on GPU)':'okay (runs on CPU)';
    $('#pcResult').innerHTML = `<div class="card" style="padding:16px"><b>${ok.length} of ${C.editions.length}</b> apps fit your PC. Expected speed: <b>${speed}</b>.
      ${pc.ram<8?'<br><span style="color:var(--danger)">ORION needs at least 8 GB RAM.</span>':''}</div>`;
    renderApps();
  };

  // ---- personalize ----
  $('#depositNote').textContent = C.orders.depositNote;
  $('#orderBase').innerHTML = C.editions.map(e=>`<option>${e.name}</option>`).join('') + '<option>Not sure</option>';
  if(!orionFireOn() && !((C.forms||{}).formspreeId)){ $('#orderStatus').textContent = 'Custom requests open soon.'; $('#orderForm').querySelector('[type=submit]').disabled = true; }
  let lastReq = 0;
  $('#orderForm').onsubmit = async ev=>{
    ev.preventDefault();
    const data = Object.fromEntries(new FormData(ev.target)), st = $('#orderStatus');
    if(Date.now()-lastReq < 60000){ st.textContent = 'You just sent a request. Please wait a minute.'; return; }
    if(data.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)){ st.textContent = 'That email doesn\'t look right. You can also leave it empty.'; return; }
    st.textContent = 'Sending…';
    try{
      if(orionFireOn()){
        const text = ['Custom request', 'Start from: '+(data.base||'-'), data.budget?'Budget: $'+data.budget:'', data.deadline?'Needed by: '+data.deadline:'', data.pc?'PC: '+data.pc:'', '', data.needs||''].filter((x,i)=>x!==''||i===5).join('\n');
        const id = await orionStartTicket('custom', {name:data.name, email:data.email, label:'Custom request'}, text);
        lastReq = Date.now(); ev.target.reset(); orionShowTicketLink(st, id, 'request');
      } else {
        data.sentAt = new Date().toISOString(); await orionSend('order',data,C.orders.endpoint);
        lastReq = Date.now(); st.textContent = 'Sent! You will get a reply by email.'; ev.target.reset();
      }
    }catch(e){ st.textContent='Could not send right now. Please try again later.'; }
  };

  // ---- actions ----
  document.addEventListener('click',e=>{
    const b = e.target.closest('[data-act]'); if(!b) return;
    const [k,v] = b.dataset.act.split(':');
    if(k==='scroll') document.getElementById(v).scrollIntoView({behavior:orionLowMotion()?'auto':'smooth'});
    if(k==='buy') goCheckout(v);
    if(k==='dl') openWait(C.editions.find(x=>x.id===v));
  });

  // ---- checkout ----
  window.goCheckout=function(id, extra){
    let url=(C.checkout.links||{})[id];
    if(!url){ if(window.orionBuy) return orionBuy(id, extra); orionToast('Checkout is coming soon. Payments are not set up yet.'); return; }
    try{ const u=new URL(url); if(extra){ if(C.checkout.provider==='lemonsqueezy') u.searchParams.set('checkout[custom][editions]',extra); else if(C.checkout.provider==='stripe') u.searchParams.set('client_reference_id',extra.replace(/[^a-z0-9_-]/gi,'-')); } url=u.href; }catch(e){ orionToast('That checkout link looks wrong. Check config.js.'); return; }
    const w=window.open(url,'_blank','noopener'); if(!w) location.href=url;
  };

  // ---- waiting room ----
  const modal=$('#waitRoom'); let timer=null, current='spark';
  function openWait(ed){
    const R=C.release, asset=R.asset||'ORION-Setup.exe', slug=R.editionUrl&&(R.editionSlug||{})[ed.id], file=slug?`ORION-Setup-${slug}.exe`:asset, live=!!R.baseUrl;
    const edName=ed.id==='core'?'':ed.name.replace(/^ORION /,'').replace(/^Free$/,'General');
    modal.classList.add('open'); document.body.style.overflow='hidden';
    $('#wrTitle').textContent = `Preparing ${ed.name} ${R.version}`;
    $('#wrInfo').textContent = `${fmtSize(C.release.baseUrl&&C.release.sizeMB||ed.sizeMB)} installer · model pack ${ed.pack} (downloaded inside the app). Play a game while you wait.`;
    const ready=$('#wrReady'); ready.hidden=true; ready.innerHTML='';
    const stages=['CHECK','PACKAGE','VERIFY','READY'], msgs=['Checking which build fits your PC','Packaging the installer','Verifying the file signature','Ready'];
    $('#wrStatus').insertAdjacentHTML('afterend',''); let st=document.getElementById('wrStages');
    if(!st){ st=document.createElement('div'); st.id='wrStages'; st.className='stages'; $('#wrStatus').before(st); }
    let p=0; const total=C.preparingSeconds*1000, start=performance.now();
    clearInterval(timer);
    const step=()=>{ p=Math.min(1,(performance.now()-start)/total); $('#wrBar').style.width=(p*100)+'%';
      const k=Math.min(stages.length-1,Math.floor(p*(stages.length-1)+ (p>=1?1:0)));
      st.innerHTML=stages.map((n,i)=>`<span class="${i<k?'done':i===k?'on':''}">${i<k?'✓ ':''}${n}</span>`).join('');
      $('#wrStatus').textContent = p<1 ? `${msgs[k]}… ${Math.round(p*100)}%` : 'Ready.';
      if(p>=1){ clearInterval(timer); showReady(); } };
    function showReady(){
      const sha=typeof R.sha256==='string'?R.sha256:(R.sha256||{})[ed.id], size=R.sizeMB||ed.sizeMB, url=slug?R.editionUrl.replace(/\/?$/,'/')+slug:R.baseUrl+asset, canPick=typeof window.showSaveFilePicker==='function' && (!live || !!slug || (()=>{ try{ return new URL(url,location.href).origin===location.origin; }catch(e){ return false; } })());
      ready.innerHTML = `<div class="tag">// ${live?'Your download is ready':'Preview: installers not published yet'}</div>
        <div class="file" style="margin:6px 0">${file} · <span class="sz">${fmtSize(size)}</span>${R.testBuild?' · <span class="warn-t">TEST BUILD '+R.version+'</span>':''}</div>
        ${sha?`<div class="sha">SHA-256 ${sha} <button type="button" class="chip" id="shaHow" style="margin-left:6px">How to check</button></div><div class="sha" id="shaTip" hidden>In PowerShell: <code>Get-FileHash .\\${file}</code>. The Hash must match the line above.</div>`:''}
        <div class="save-steps">
          <div class="save-step"><span class="n">1</span><div><b>Choose where to save it</b>
            ${canPick?`<div class="muted">Pick any folder, for example on your <b>G:</b> drive if <b>C:</b> is full.</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px"><button type="button" class="btn ghost" id="pickLoc">${icon('folder')} Choose location…</button><span class="readout" id="pickInfo">Not chosen yet</span></div>`
            :`<div class="muted">Your browser saves to its Downloads folder unless you turn on asking:
              <b>Chrome</b> Settings › Downloads › "Ask where to save each file" · <b>Edge</b> Settings › Downloads › "Ask me what to do with each download" · <b>Firefox</b> Settings › General › "Always ask you where to save files".</div>`}</div></div>
          <div class="save-step"><span class="n">2</span><div><b>Download</b>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              ${live?`<button type="button" class="btn primary" id="dlGo">${icon('download')} Download installer</button>`:`<button class="btn primary" disabled>${icon('download')} Download installer</button>`}
              </div>
            <div class="progress" id="dlProg" hidden style="margin-top:8px"><i></i></div><div class="readout" id="dlInfo"></div></div></div>
        </div>
        <ol><li>Run <b>${file}</b>. Windows may ask "Do you want to allow…": choose Yes. If it asks where to install, you can pick another drive.</li>${edName?`<li>In setup, check that <b>Job edition</b> says <b>${edName}</b>${slug?' (it is picked for you)':''}.</li>`:'<li>Core is unlocked by your licence key, so any Job edition works in setup.</li>'}<li>ORION opens in the tray. Press <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>O</kbd>, then go to Settings to download the model pack.</li>
          <li>On the first-run key page, press <b>SKIP</b> if you have no key.</li>
          <li>For offline use without Ollama yet: in ORION, open <b>Settings › AI MODEL</b> and click <b>GET OLLAMA</b>. It downloads the official installer (about 1.9 GB), checks it, and saves it to the folder you choose. Or get it yourself from <a href="https://ollama.com/download/windows" target="_blank" rel="noopener">ollama.com</a>. Using a cloud key (Gemini, Groq and others) in Settings instead? Then you don't need Ollama.</li>
          <li>Short on space on C:? AI models are stored by Ollama: open Ollama's settings and change the model location to a folder on another drive (or set the <code>OLLAMA_MODELS</code> environment variable).</li></ol>
        ${live?'':'<p class="readout" style="margin:8px 0 0">The download button turns on once the owner adds the file link in config.js.</p>'}`;
      ready.hidden=false;
      let handle=null; const info=$('#dlInfo');
      const sh=$('#shaHow'); if(sh) sh.onclick=()=>{ $('#shaTip').hidden=!$('#shaTip').hidden; };
      const pick=$('#pickLoc');
      if(pick) pick.onclick=async()=>{ try{ handle=await window.showSaveFilePicker({suggestedName:file, startIn:'downloads', types:[{description:'Windows installer',accept:{'application/vnd.microsoft.portable-executable':['.exe']}}]});
          $('#pickInfo').textContent='Saving as '+handle.name+' in the folder you chose'; }
        catch(e){ if(e&&e.name!=='AbortError') $('#pickInfo').textContent='Could not open the picker. The browser will ask instead.'; } };
      const plain=()=>{ const a=document.createElement('a'); a.href=url; a.download=file; a.rel='noopener'; document.body.append(a); a.click(); a.remove(); };
      const go=$('#dlGo');
      if(go) go.onclick=async()=>{
        if(!handle){ if(pick && !go.dataset.warned){ go.dataset.warned='1'; info.textContent='No folder chosen yet. Click "Choose location…" first, or click Download again to use your browser\'s Downloads folder.'; return; }
          plain(); info.textContent='Download started. Check your browser\'s downloads.'; return; }
        go.disabled=true; const bar=$('#dlProg'), fill=bar.querySelector('i'); bar.hidden=false; info.textContent='Downloading…';
        let w=null;
        try{ const r=await fetch(url); if(!r.ok||!r.body) throw new Error('HTTP '+r.status);
          const total=+r.headers.get('content-length')||size*1048576; let got=0; w=await handle.createWritable();
          const rd=r.body.getReader(); for(;;){ const {done,value}=await rd.read(); if(done) break; await w.write(value); got+=value.length;
            fill.style.width=Math.min(100,got/total*100)+'%'; info.textContent=`Downloading… ${(got/1048576).toFixed(0)} of ${(total/1048576).toFixed(0)} MB`; }
          await w.close(); fill.style.width='100%'; info.textContent='Saved to the folder you chose. Now run '+file+'.';
        }catch(e){ try{ if(w) await w.abort(); }catch(_){}
          bar.hidden=true; info.textContent='The site could not save it straight to that folder, so your browser will download it instead.'; plain(); }
        go.disabled=false; };
    }
    step(); timer=setInterval(step,250);
    OrionGames.start(current, $('#gameArea'), $('#gameHud'));
  }
  function closeWait(){ modal.classList.remove('open'); document.body.style.overflow=''; clearInterval(timer); OrionGames.stop(); }
  $('#wrClose').onclick=closeWait;
  modal.addEventListener('click',e=>{ if(e.target===modal) closeWait(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&modal.classList.contains('open')) closeWait(); });
  document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>{ current=b.dataset.game;
    document.querySelectorAll('[data-game]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    OrionGames.start(current,$('#gameArea'),$('#gameHud')); });
})();

/* ---- pick-any-3 bundle ---- */
(function(){
  const C=ORION_CONFIG, $=s=>document.querySelector(s), eds=C.editions.filter(e=>e.tier==='edition');
  let picked=[];
  $('#bPrice').textContent=C.symbol+C.bundle3.price;
  function paint(){
    $('#pickGrid').innerHTML=eds.map(e=>`<button class="pick" data-id="${e.id}" aria-pressed="${picked.includes(e.id)}"><b>${e.name.replace('ORION ','')}</b><span>${e.tag} · ${C.symbol}${e.price}</span></button>`).join('');
    $('#slots').innerHTML=[0,1,2].map(i=>{ const e=eds.find(x=>x.id===picked[i]); return `<div class="slot ${e?'full':''}">${e?e.name.replace('ORION ',''):'SLOT '+(i+1)}</div>`; }).join('');
    const sep=picked.reduce((a,id)=>a+eds.find(e=>e.id===id).price,0);
    $('#bSep').textContent=C.symbol+sep; $('#bSave').textContent=picked.length===3?C.symbol+Math.max(0,sep-C.bundle3.price):'pick 3';
    $('#bBuy').disabled=picked.length!==3;
  }
  $('#pickGrid').addEventListener('click',e=>{ const b=e.target.closest('.pick'); if(!b) return; const id=b.dataset.id;
    if(picked.includes(id)) picked=picked.filter(x=>x!==id); else if(picked.length<3) picked.push(id); else orionToast('You can pick 3. Tap one to remove it first.'); paint(); });
  $('#bClear').onclick=()=>{ picked=[]; paint(); };
  $('#bBuy').onclick=()=>goCheckout('bundle3', picked.join('-'));
  paint();
})();
