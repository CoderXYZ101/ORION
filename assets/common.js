/* Shared: header (nav + Display menu), footer, aurora, orb, toast. Settings storage lives in prefs.js */
(function(){
  const root = document.documentElement, store = window.orionStore;
  const THEMES={hud:['HUD','#020a12','#3fd8ff'],aurora:['Aurora','#070a16','#c49bff'],ember:['Ember','#0c0605','#ffb547'],light:['Light','#f4f2fb','#1f7fd1']};
  const page = document.body.dataset.page || '';
  const ic = n => window.icon ? window.icon(n) : '';
  const L = (href,label,key,icn)=>`<a href="${href}" class="${key===page?'on':''}" ${key===page?'aria-current="page"':''}>${ic(icn)}<span>${label}</span></a>`;
  const groupA = L('index.html','Home','home','home')+L('download.html','Download','download','download');
  const groupB = L('chat.html','ORION Web','chat','chat')+L('byok.html','Your key','byok','key')+L('faq.html','FAQ','faq','help');

  // Aurora + grain
  const a = document.createElement('div'); a.className='aurora'; a.innerHTML='<span></span><span></span><span></span><span></span>';
  const g = document.createElement('div'); g.className='grain';
  document.body.prepend(g); document.body.prepend(a);

  // Header
  const h = document.createElement('header'); h.className='top';
  h.innerHTML = `<div class="wrap nav">
    <a class="brand" href="index.html" aria-label="ORION home"><i></i><span>ORION</span><em class="brand-st"><b class="dot"></b>ONLINE</em></a>
    <nav class="links-main" aria-label="Main"><div class="grp">${groupA}</div><span class="sep"></span><div class="grp">${groupB}</div></nav>
    <div class="nav-r">
      ${page==='download'?'':`<a class="btn primary nav-cta" href="download.html">${ic('download')}<span>Get ORION</span></a>`}
      <div class="disp">
        <button class="chip disp-btn" aria-haspopup="true" aria-expanded="false" title="Display settings">${ic('settings')}<span class="lbl">Display</span></button>
        <div class="disp-menu" role="dialog" aria-label="Display settings" hidden>
          <div class="tag">// Theme</div>
          <div class="sw-row">${Object.entries(THEMES).map(([k,[n,bg,ac]])=>`<button class="sw" data-theme-pick="${k}" aria-pressed="false"><i style="background:radial-gradient(circle at 50% 55%,${ac} 0 22%,${bg} 60%);border-color:${ac}"></i><span>${n}</span></button>`).join('')}</div>
          <div class="tgl"><span>${ic('gauge')} Low graphics<small>Fewer effects, smoother on slow PCs</small></span><button role="switch" class="sw-t" id="tLow" aria-checked="false" aria-label="Low graphics"></button></div>
          <div class="tgl"><span>${ic('mic')} Interface sounds<small>Small clicks and blips</small></span><button role="switch" class="sw-t" id="tSnd" aria-checked="false" aria-label="Interface sounds"></button></div>
          <div class="readout" style="margin-top:8px">Saved on this device</div>
        </div>
      </div>
      <button class="chip menu-btn" aria-expanded="false" aria-controls="mnav" aria-label="Open menu"><span class="burger"><i></i><i></i><i></i></span></button>
    </div></div>
    <div class="mnav" id="mnav" hidden><nav aria-label="Mobile">${groupA}${groupB}</nav>
      <div class="mnav-foot"><a href="faq.html#contact">Contact</a><a href="claim.html">Claim key</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="refunds.html">Refunds</a></div></div>`;
  document.body.prepend(h);

  const db=h.querySelector('.disp-btn'), dm=h.querySelector('.disp-menu'), mbtn=h.querySelector('.menu-btn'), mnav=h.querySelector('.mnav');
  function setOpen(btn,panel,open){ panel.hidden=!open; btn.setAttribute('aria-expanded',open); h.classList.toggle(panel===mnav?'m-open':'d-open',open); }
  db.onclick=e=>{ e.stopPropagation(); setOpen(mbtn,mnav,false); setOpen(db,dm,dm.hidden); };
  mbtn.onclick=e=>{ e.stopPropagation(); setOpen(db,dm,false); setOpen(mbtn,mnav,mnav.hidden); };
  dm.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',()=>{ setOpen(db,dm,false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ setOpen(db,dm,false); setOpen(mbtn,mnav,false); } });
  addEventListener('scroll',()=>h.classList.toggle('scrolled',scrollY>10),{passive:true});
  // carry settings across pages in the link itself (works with storage blocked)
  document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('a[href]'); if(!a||a.target==='_blank') return;
    const raw=a.getAttribute('href'); if(!raw||raw[0]==='#'||/^[a-z]+:/i.test(raw)) return; a.href=orionCarry(raw); },true);

  const paint = ()=>{
    h.querySelectorAll('[data-theme-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.themePick===root.dataset.ot));
    h.querySelector('#tLow').setAttribute('aria-checked',root.dataset.om==='low');
    h.querySelector('#tSnd').setAttribute('aria-checked',store.get('orion-sound','off')==='on');
  };
  window.orionSetTheme = v=>{ if(!THEMES[v]) return; root.dataset.ot=v; store.set('orion-theme',v); paint(); window.dispatchEvent(new Event('orion:theme')); };
  window.orionSetMotion = low=>{ root.dataset.om = low?'low':'full'; store.set('orion-motion',root.dataset.om); paint(); window.dispatchEvent(new Event('orion:motion')); };
  window.orionSetSound = on=>{ store.set('orion-sound',on?'on':'off'); paint(); window.dispatchEvent(new Event('orion:sound')); };
  h.querySelectorAll('[data-theme-pick]').forEach(b=>b.onclick=()=>orionSetTheme(b.dataset.themePick));
  h.querySelector('#tLow').onclick=()=>orionSetMotion(root.dataset.om!=='low');
  h.querySelector('#tSnd').onclick=()=>orionSetSound(store.get('orion-sound','off')!=='on');
  window.addEventListener('orion:theme',paint); window.addEventListener('orion:sound',paint);
  paint();

  // Footer
  const f = document.createElement('footer');
  f.innerHTML = `<div class="wrap"><div><b>ORION</b> · <i>One Reliable Intelligence, Operating Nonstop</i><br>A private assistant that runs on your own PC.<br><span style="font-size:.8rem">Asks before it acts · Undo for file changes · No account needed offline</span></div>
    <div class="links"><a href="download.html">Download</a><a href="faq.html">FAQ</a><a href="faq.html#contact">Contact</a><a href="claim.html">Claim key</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="refunds.html">Refunds</a></div>
    <div>© ${new Date().getFullYear()} ORION</div></div>`;
  // HUD ring decoration for page headers
  document.querySelectorAll('.page-head').forEach(ph=>{ ph.insertAdjacentHTML('afterbegin',`<svg class="ph-ring" viewBox="0 0 200 200" fill="none" aria-hidden="true">
    <g class="rot"><circle cx="100" cy="100" r="96" style="stroke:var(--accent)" stroke-opacity=".35" stroke-dasharray="40 8 6 8"/></g>
    <g class="rot rev"><circle cx="100" cy="100" r="80" style="stroke:var(--accent)" stroke-width="5" stroke-opacity=".25" stroke-dasharray="1 3"/></g>
    <circle cx="100" cy="100" r="62" style="stroke:var(--accent)" stroke-opacity=".5"/><circle cx="100" cy="100" r="58" style="stroke:var(--warn)" stroke-dasharray="20 344" stroke-width="2"/>
    <circle cx="100" cy="100" r="22" style="fill:var(--accent)" fill-opacity=".18"/><circle cx="100" cy="100" r="8" style="fill:var(--accent)" fill-opacity=".6"/></svg>`); });
  document.body.append(f);

  // Toast
  const t = document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); document.body.append(t);
  let tt; window.orionToast = (msg)=>{ t.textContent=msg; t.classList.add('show'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('show'),3200); };

  window.orionLowMotion = ()=> root.dataset.om==='low';
})();

/* Living orb: a glass sphere with drifting light currents inside. Original drawing, canvas only. */
window.mountOrb = function(canvas, opts={}){
  const ctx = canvas.getContext('2d');
  let W=0,H=0,dpr=1, t=Math.random()*100, mx=0, my=0, energy=0, raf=0;
  const blobs = Array.from({length:7},(_,i)=>({a:Math.random()*6.28, s:.15+Math.random()*.35, r:.25+Math.random()*.35, d:.15+Math.random()*.45, hue:[200,265,170,300,210,250,185][i]}));
  const motes = Array.from({length:60},()=>({a:Math.random()*6.28, r:1.05+Math.random()*.25, s:(.05+Math.random()*.2)*(Math.random()<.5?-1:1), z:Math.random()}));
  function size(){ dpr=Math.min(2,window.devicePixelRatio||1); W=canvas.clientWidth; H=canvas.clientHeight; canvas.width=W*dpr; canvas.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }
  function draw(){
    const light = document.documentElement.dataset.ot==='light';
    ctx.clearRect(0,0,W,H);
    const cx=W/2, cy=H/2, R=Math.min(W,H)*0.3*(1+Math.sin(t*.8)*.015+energy*.04);
    // halo
    let g=ctx.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.6);
    g.addColorStop(0,light?'rgba(120,110,255,.35)':'rgba(110,170,255,.35)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R*1.6,0,7); ctx.fill();
    // motes orbiting outside
    for(const m of motes){ const a=m.a+t*m.s; const x=cx+Math.cos(a)*R*m.r*1.25, y=cy+Math.sin(a)*R*m.r*.55*(1+m.z*.6);
      ctx.fillStyle=`rgba(${light?'110,90,220':'190,220,255'},${.25+.5*m.z})`; ctx.beginPath(); ctx.arc(x,y,1+m.z*1.6,0,7); ctx.fill(); }
    // sphere body
    ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.clip();
    g=ctx.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);
    g.addColorStop(0,light?'#e9e4ff':'#1c2f6b'); g.addColorStop(1,light?'#8d7bf0':'#070b22');
    ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,R*2,R*2);
    ctx.globalCompositeOperation='lighter';
    for(const b of blobs){ const a=b.a+t*b.s; const x=cx+Math.cos(a)*R*b.d+mx*R*.15, y=cy+Math.sin(a*1.3)*R*b.d+my*R*.15;
      const rr=R*(b.r+Math.sin(t*1.7+b.a)*.05+energy*.1);
      const gg=ctx.createRadialGradient(x,y,0,x,y,rr);
      gg.addColorStop(0,`hsla(${b.hue+Math.sin(t*.3)*15},95%,${light?62:65}%,.55)`); gg.addColorStop(1,'hsla(0,0%,0%,0)');
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(x,y,rr,0,7); ctx.fill(); }
    // inner current ribbons
    ctx.lineWidth=1.2;
    for(let k=0;k<3;k++){ ctx.strokeStyle=`hsla(${190+k*40},100%,80%,.18)`; ctx.beginPath();
      for(let i=0;i<=60;i++){ const u=i/60*6.28; const rr=R*(.55+.25*Math.sin(u*3+t*(.6+k*.2)+k)); const x=cx+Math.cos(u)*rr, y=cy+Math.sin(u)*rr*.6+Math.sin(t+k)*R*.1; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); }
    ctx.globalCompositeOperation='source-over';
    // glass highlight
    g=ctx.createRadialGradient(cx-R*.35+mx*R*.1,cy-R*.45+my*R*.1,0,cx-R*.35,cy-R*.45,R*.55);
    g.addColorStop(0,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,R*2,R*2);
    ctx.restore();
    // rim
    ctx.strokeStyle=light?'rgba(90,70,200,.35)':'rgba(170,210,255,.35)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();
  }
  function loop(){ t+=0.012; energy*=.95; draw(); if(!window.orionLowMotion()) raf=requestAnimationFrame(loop); }
  function restart(){ cancelAnimationFrame(raf); size(); window.orionLowMotion()? draw() : loop(); }
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect(); mx=(e.clientX-r.left)/r.width-.5; my=(e.clientY-r.top)/r.height-.5; if(window.orionLowMotion()) draw();});
  canvas.addEventListener('pointerdown',()=>{energy=1; if(window.orionLowMotion()) draw();});
  window.addEventListener('resize',restart); window.addEventListener('orion:motion',restart); window.addEventListener('orion:theme',()=>draw());
  restart();
  return { pulse(){energy=1;} };
};

/* Send a form: Formspree (forms.formspreeId) > own endpoint > demo (kept in this browser).
   Returns "sent" or "demo"; throws if a real send fails. */
window.orionSend=async function(kind,data,endpoint){
  const C=window.ORION_CONFIG||{}, id=(C.forms&&C.forms.formspreeId||'').trim();
  const body=Object.assign({form:kind,_subject:'ORION '+kind+' form'},data);
  let url=id? 'https://formspree.io/f/'+encodeURIComponent(id) : (endpoint||'');
  if(!url){ const k='orion-'+kind, l=JSON.parse(orionStore.get(k,'[]')); l.push(data); orionStore.set(k,JSON.stringify(l.slice(-50))); return 'demo'; }
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)});
  if(!r.ok) throw new Error('Server said '+r.status);
  return 'sent';
};

