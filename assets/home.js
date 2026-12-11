(function(){
  const C = ORION_CONFIG, $ = s=>document.querySelector(s);
  // ---------- reactor: separate SVG layers, each rotated by CSS (GPU-cheap) ----------
  const R=$('#reactor'), NS='0 0 1000 1000', C0=500;
  const pt=(r,deg)=>{const a=(deg-90)*Math.PI/180; return [C0+Math.cos(a)*r, C0+Math.sin(a)*r];};
  const arc=(r,a1,a2)=>{const [x1,y1]=pt(r,a1),[x2,y2]=pt(r,a2); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${a2-a1>180?1:0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;};
  const A='style="stroke:var(--accent)"', W='style="stroke:var(--warn)"';
  const ZS=[0,24,44,64,96,140]; let li=0;
  function layer(inner,cls='',d){ const z=ZS[li++]||0; R.insertAdjacentHTML('beforeend',`<div class="lz" style="transform:translateZ(${z}px)"><svg class="ly ${cls}" viewBox="${NS}" style="${d?'--d:'+d+'s':''}" fill="none">${inner}</svg></div>`); }

  // 1. static scale: fine ticks + degree numbers
  let h=`<circle cx="500" cy="500" r="492" ${A} stroke-opacity=".14"/>`;
  for(let i=0;i<360;i+=2){ const big=i%30===0, mid=i%10===0; const [x1,y1]=pt(big?446:mid?452:456,i),[x2,y2]=pt(462,i);
    h+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${A} stroke-opacity="${big?.8:mid?.45:.22}" stroke-width="${big?1.6:1}"/>`;
    if(big){ const [tx,ty]=pt(430,i); h+=`<text x="${tx.toFixed(1)}" y="${(ty+4).toFixed(1)}" font-size="11" text-anchor="middle">${String(i).padStart(3,'0')}</text>`; } }
  // crosshair notches
  [0,90,180,270].forEach(d=>{ const [x1,y1]=pt(470,d),[x2,y2]=pt(500,d); h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${A} stroke-width="1.4" stroke-opacity=".7"/>`; });
  layer(h);

  // 2. slow ring of long arcs with amber markers
  h=''; [[4,74],[82,160],[168,250],[258,352]].forEach(([a,b])=>h+=`<path d="${arc(408,a,b)}" ${A} stroke-width="1.4" stroke-opacity=".75"/>`);
  [78,164,254].forEach(a=>h+=`<path d="${arc(408,a-1.5,a+1.5)}" ${W} stroke-width="5"/>`);
  h+=`<path d="${arc(420,200,300)}" ${A} stroke-opacity=".3"/>`;
  layer(h,'rot',140);

  // 3. segmented band (counter)
  layer(`<circle cx="500" cy="500" r="372" ${A} stroke-width="12" stroke-dasharray="2 6" stroke-opacity=".32"/>
         <path d="${arc(372,300,340)}" ${W} stroke-width="12" stroke-dasharray="2 6" stroke-opacity=".8"/>`,'rot rev',90);

  // 4. notched ring + radar sweep
  h=`<circle cx="500" cy="500" r="330" ${A} stroke-opacity=".5"/>`;
  for(let i=0;i<24;i++){ const [x1,y1]=pt(322,i*15),[x2,y2]=pt(338,i*15); h+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${A} stroke-width="${i%6?1:2.5}" stroke-opacity=".8"/>`; }
  h+=`<defs><linearGradient id="sw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--accent)" stop-opacity="0"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity=".22"/></linearGradient></defs>
      <path d="M500 500 L${pt(325,0).join(' ')} ${arc(325,0,36).replace(/^M[^A]+/,'')} Z" fill="url(#sw)"/>`;
  layer(h,'rot',48);

  // 5. coil segments (fine)
  h=''; for(let i=0;i<36;i++){ const a=i*10+1.2, b=i*10+8.8; const [p1,p2]=[pt(258,a),pt(258,b)], [p3,p4]=[pt(222,b-.6),pt(222,a+.6)];
    h+=`<path d="M${p1} A258 258 0 0 1 ${p2} L${p3} A222 222 0 0 0 ${p4}Z" style="stroke:var(--accent);fill:var(--accent)" fill-opacity="${i%9===0?.35:.05}" stroke-opacity=".55" stroke-width=".8"/>`; }
  h+=`<circle cx="500" cy="500" r="272" ${A} stroke-opacity=".35" stroke-dasharray="1 5"/><circle cx="500" cy="500" r="212" ${A} stroke-opacity=".4"/>`;
  layer(h,'rot rev',110);

  // 6. inner core (beats)
  layer(`<defs><radialGradient id="cg"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".9"/><stop offset=".6" style="stop-color:var(--accent)" stop-opacity=".8"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></radialGradient></defs>
    <circle cx="500" cy="500" r="182" ${A} stroke-width="1"/>
    <circle cx="500" cy="500" r="166" ${A} stroke-width="3" stroke-opacity=".9"/>
    <circle cx="500" cy="500" r="130" fill="url(#cg)" opacity=".55"/>
    <circle cx="500" cy="500" r="92" ${A} stroke-opacity=".6"/>
    <circle cx="500" cy="500" r="58" fill="url(#cg)"/>`,'beat');


  

  // themes
  const themes=[['hud','HUD','Holographic blue',['#020a12','#3fd8ff','#2a86ff']],['aurora','Aurora','Soft night colours',['#070a16','#8fd3ff','#c49bff']],['ember','Ember','Warm amber HUD',['#0c0605','#ffb547','#ff5a3c']],['light','Light','Bright and clean',['#f4f2fb','#1f7fd1','#7a44d8']]];
  const tp=$('#themePick');
  function paint(){ tp.innerHTML=themes.map(([k,n,d,c])=>`<button data-k="${k}" aria-pressed="${document.documentElement.dataset.ot===k}">
    <div class="sw" style="background:radial-gradient(circle at 50% 60%,${c[1]}55,${c[0]} 70%)"><svg width="54" height="54" viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" fill="none" stroke="${c[1]}" stroke-width="2" stroke-dasharray="20 6"/><circle cx="27" cy="27" r="10" fill="${c[2]}"/></svg></div>
    <div class="nm">${n}<span class="muted" style="font-weight:400;font-size:.8rem">${d}</span></div></button>`).join(''); }
  tp.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) orionSetTheme(b.dataset.k); });
  window.addEventListener('orion:theme',paint); paint();
  // editions
  $('#editionList').textContent = C.editions.filter(e=>e.tier==='edition').map(e=>e.name.replace('ORION ','')).join(' · ');
  $('#corePrice').innerHTML = C.core.saleOn ? `Launch price <b>${C.symbol}${C.core.salePrice}</b> <s class="muted">${C.symbol}${C.core.price}</s>` : `<b>${C.symbol}${C.core.price}</b>`;
})();
// gesture demo: highlight follows the hand swipe
(function(){ const tabs=[...document.querySelectorAll('.tabs-mock span')]; let i=1;
  setInterval(()=>{ if(orionLowMotion()) return; tabs[i].classList.remove('on'); i=(i+1)%tabs.length; tabs[i].classList.add('on'); },1800); })();

/* ================= Interactive HUD ================= */
(function(){
  const $=s=>document.querySelector(s), low=()=>orionLowMotion();
  const R=$('#reactor'); if(!R) return;

  // ---- sounds (off by default, tiny WebAudio blips, nothing downloaded) ----
  let snd = orionStore.get('orion-sound','off')==='on', ac=null;
  const sb=$('#sndBtn'); const paintS=()=>{ sb.textContent='Sound: '+(snd?'on':'off'); sb.setAttribute('aria-pressed',snd); }; paintS();
  sb.onclick=()=>{ orionSetSound(!snd); beep(880,.06); };
  window.addEventListener('orion:sound',()=>{ snd=orionStore.get('orion-sound','off')==='on'; paintS(); });
  function beep(f=660,len=.05,type='sine',vol=.04){ if(!snd) return; try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(), g=ac.createGain(); o.type=type; o.frequency.value=f; g.gain.value=vol; g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+len);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime+len); }catch(e){} }
  document.addEventListener('pointerenter',e=>{ if(e.target.matches&&e.target.matches('.btn,.chip,.node')) beep(1200,.025,'sine',.02); },true);

  // ---- 3D tilt: core follows the mouse ----
  let tx=0,ty=0;
  window.addEventListener('pointermove',e=>{ if(low()) return; tx=(e.clientX/innerWidth-.5); ty=(e.clientY/innerHeight-.5);
    R.style.transform=`translate(-50%,-50%) rotateY(${tx*22}deg) rotateX(${-ty*22}deg)`; },{passive:true});
  window.addEventListener('orion:motion',()=>{ R.style.transform=''; });

  // ---- click the core: ripple + pulse ----
  R.addEventListener('click',()=>{ const r=document.createElement('div'); r.className='ripple'; R.append(r); setTimeout(()=>r.remove(),1000);
    R.classList.add('boom'); setTimeout(()=>R.classList.remove('boom'),1100); beep(220,.25,'triangle',.06); say('Core online. Type <b>help</b> to see commands.'); });

  // ---- boot-up sequence (once per visit, skipped in low graphics) ----
  const boot=$('#boot'), log=$('#bootLog');
  const lines=['ORION CORE v1','> checking memory ............ OK','> loading local model (3B) ... OK','> network ................... OFFLINE','> safety layer .............. ARMED','> approval prompts .......... ON','> undo journal .............. READY','','ALL SYSTEMS NOMINAL'];
  function endBoot(){ boot.classList.add('done'); orionSession.set('orion-booted','1'); setTimeout(()=>boot.remove(),700); }
  let fromSite=false; try{ fromSite=!!document.referrer && new URL(document.referrer).origin===location.origin; }catch(e){}
  if(low() || fromSite || orionSession.get('orion-booted')) boot.remove();
  else { let i=0; const step=()=>{ if(!boot.isConnected) return; log.textContent+= (i?'\n':'')+lines[i]; beep(500+i*60,.03); i++; if(i<lines.length) setTimeout(step,170); else setTimeout(endBoot,600); };
    setTimeout(step,250); $('#bootSkip').onclick=endBoot; document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&boot.isConnected) endBoot(); }); }

  // ---- draggable panels (move by translate, stay in layout) ----
  document.querySelectorAll('[data-drag]').forEach(w=>{
    const h=w.querySelector('.w-head'); let sx,sy,dx=0,dy=0,bx=0,by=0;
    h.addEventListener('pointerdown',e=>{ h.setPointerCapture(e.pointerId); sx=e.clientX; sy=e.clientY; bx=dx; by=dy; w.classList.add('dragging'); beep(440,.03); });
    h.addEventListener('pointermove',e=>{ if(!w.classList.contains('dragging')) return; dx=bx+e.clientX-sx; dy=by+e.clientY-sy; w.style.transform=`translate(${dx}px,${dy}px)`; });
    h.addEventListener('pointerup',()=>w.classList.remove('dragging'));
    h.addEventListener('dblclick',()=>{ dx=dy=0; w.style.transform=''; });
  });

  // ---- clock ----
  let t0=+orionSession.get('orion-session-start',0); if(!t0){ t0=Date.now(); orionSession.set('orion-session-start',t0); }
  const pad=v=>String(Math.floor(v)).padStart(2,'0');
  function clock(){ const d=new Date(); $('#clock').textContent=pad(d.getHours())+':'+pad(d.getMinutes()); $('#sec').textContent=pad(d.getSeconds());
    $('#date').textContent=d.toLocaleDateString('en-GB',{weekday:'short',day:'2-digit',month:'short',year:'numeric'}).toUpperCase();
    const s=Math.floor((Date.now()-t0)/1000); $('#uptime').textContent=[s/3600,s/60%60,s%60].map(pad).join(':'); }
  clock(); setInterval(clock,1000);

  // ---- gauges, bars, sparkline (demo values) ----
  const G=[['CPU','cpu',22],['GPU','gpu',38],['RAM','ram',52]];
  const garc=(r,a1,a2)=>{ const p=a=>[50+Math.cos((a-90)*Math.PI/180)*r,50+Math.sin((a-90)*Math.PI/180)*r]; const [x1,y1]=p(a1),[x2,y2]=p(a2); return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${a2-a1>180?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`; };
  $('#gauges').innerHTML=G.map(([l,id])=>{ let t=''; for(let i=0;i<=20;i++){ const a=-135+i*13.5, r1=i%5?44:41, q=x=>(x-90)*Math.PI/180;
      t+=`<line x1="${(50+Math.cos(q(a))*r1).toFixed(1)}" y1="${(50+Math.sin(q(a))*r1).toFixed(1)}" x2="${(50+Math.cos(q(a))*47).toFixed(1)}" y2="${(50+Math.sin(q(a))*47).toFixed(1)}" style="stroke:var(--accent)" stroke-opacity="${i%5?.3:.7}" stroke-width=".8"/>`; }
    return `<div class="gauge"><svg viewBox="0 0 100 100">${t}<path d="${garc(36,-135,135)}" style="stroke:var(--accent)" stroke-opacity=".15" stroke-width="5" fill="none"/>
      <path id="g-${id}" d="" style="stroke:var(--accent)" stroke-width="5" fill="none"/><path id="gw-${id}" d="${garc(36,81,135)}" style="stroke:var(--warn)" stroke-opacity=".5" stroke-width="5" fill="none"/>
      <text x="50" y="54" text-anchor="middle" class="gv" id="gv-${id}">--</text><text x="50" y="68" text-anchor="middle" class="gl">${l} %</text></svg></div>`; }).join('');
  const vals={cpu:22,gpu:38,ram:52}, tok=[]; let vram=1.1, disk=61;
  function stats(){
    for(const k in vals){ vals[k]=Math.max(4,Math.min(96,vals[k]+(Math.random()-.5)*14)); const a=-135+vals[k]*2.7;
      $('#g-'+k).setAttribute('d',garc(36,-135,a)); $('#gv-'+k).textContent=Math.round(vals[k]); }
    vram=Math.max(.6,Math.min(1.9,vram+(Math.random()-.5)*.15)); $('#sbV').style.width=(vram/2*100)+'%'; $('#vV').textContent=vram.toFixed(1)+'/2.0G';
    disk=Math.min(99,disk+(Math.random()-.45)*.2); $('#sbD').style.width=disk+'%'; $('#vD').textContent=Math.round(disk)+'%';
    tok.push(12+Math.random()*9); if(tok.length>24) tok.shift(); $('#spark polyline').setAttribute('points',tok.map((v,i)=>`${(i/23*100).toFixed(1)},${(20-(v-10)/12*18).toFixed(1)}`).join(' ')); $('#vT').textContent=tok[tok.length-1].toFixed(1)+'/s';
  }
  stats(); setInterval(()=>{ if(!low()) stats(); },1400);

  // ---- event stream ----
  const LG=[['watcher','idle · 0 file changes'],['model','warm · qwen 3B q4 · ctx 4096'],['guard','policy check passed'],['memory','2 notes indexed'],['voice','wake-word listener idle'],['undo','journal ok · 14 entries'],['net','outbound blocked · offline mode'],['plugins','4 loaded · 0 errors'],['scheduler','next cleanup 18:00'],['guard','approval required: run_command']];
  const logEl=$('#log'); let li=0;
  function logLine(){ const d=new Date(), [m,t]=LG[li++%LG.length]; const row=document.createElement('div');
    row.innerHTML=`<span class="ts">${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}</span><span class="src${m==='guard'||m==='net'?' w':''}">${m}</span><span>${t}</span>`;
    logEl.append(row); while(logEl.children.length>7) logEl.firstChild.remove(); }
  for(let i=0;i<6;i++) logLine(); setInterval(()=>{ if(!low()) logLine(); },1700);

  // ---- system map widget ----
  const nodes={orion:[120,75,'ORION','The assistant. Runs on your PC.'],cpu:[40,30,'CPU','Thinks with the small model.'],gpu:[200,30,'GPU','Speeds up the model if you have one.'],disk:[40,122,'DISK','Your files. Changes go through undo.'],net:[200,122,'NET','Off. Only used if you turn on web search.']};
  let m=''; ['cpu','gpu','disk','net'].forEach(k=>{ const [x,y]=nodes[k]; m+=`<line x1="120" y1="75" x2="${x}" y2="${y}" style="stroke:var(--accent)" stroke-opacity=".25"/>${k==='net'?'':`<line class="flow" x1="${x}" y1="${y}" x2="120" y2="75" style="stroke:var(--accent)"/>`}`; });
  Object.entries(nodes).forEach(([k,[x,y,l]])=>{ const main=k==='orion';
    m+=`<g class="node" data-k="${k}"><circle class="ring" cx="${x}" cy="${y}" r="${main?17:12}" style="stroke:${k==='net'?'var(--warn)':'var(--accent)'};fill:var(--bg)" stroke-width="1.4"/>
        <circle cx="${x}" cy="${y}" r="${main?6:3}" style="fill:${k==='net'?'var(--warn)':'var(--accent)'}"/>
        <text x="${x}" y="${y+(y<75?-18:main?32:26)}" text-anchor="middle" font-size="9" style="fill:var(--muted);font-family:var(--mono);letter-spacing:1px">${l}</text></g>`; });
  const sm=$('#sysmap'); sm.innerHTML=m;
  sm.addEventListener('pointerover',e=>{ const n=e.target.closest('.node'); if(n){ const d=nodes[n.dataset.k]; $('#mapInfo').innerHTML=`<b style="color:var(--accent)">${d[2]}</b> · ${d[3]}`; } });

  // ---- waveform in command bar ----
  const cv=$('#wave'), cx=cv.getContext('2d'); let energy=.25, ph=0;
  function wave(){ const w=cv.width,h=cv.height, col=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#3fd8ff';
    cx.clearRect(0,0,w,h); energy+= (.25-energy)*.04; ph+=.12;
    for(let k=0;k<3;k++){ cx.strokeStyle=col; cx.globalAlpha=[.9,.45,.25][k]; cx.lineWidth=k?1:1.4; cx.beginPath();
      for(let x=0;x<=w;x+=2){ const env=Math.sin(Math.PI*x/w); const y=h/2+Math.sin(x*.18+ph*(1+k*.3)+k)*env*h*.42*energy*(1-k*.25); x?cx.lineTo(x,y):cx.moveTo(x,y);} cx.stroke(); }
    cx.globalAlpha=1; if(!low()) requestAnimationFrame(wave); }
  wave(); window.addEventListener('orion:motion',()=>{ if(!low()) wave(); });

  // ---- command bar ----
  const out=$('#cmdOut'), inp=$('#cmdIn'); let hideT;
  function say(html){ out.innerHTML=html; energy=1; clearTimeout(hideT); hideT=setTimeout(()=>out.innerHTML='',9000); }
  inp.addEventListener('input',()=>{ energy=Math.min(1,energy+.25); beep(900+Math.random()*300,.015,'square',.01); });
  document.addEventListener('keydown',e=>{ if(e.key==='/'&&document.activeElement!==inp&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ e.preventDefault(); inp.focus(); } });
  const cmds={
    help:()=>'Commands: <b>scan</b> · <b>theme hud|aurora|ember|light</b> · <b>low on|off</b> · <b>sound on|off</b> · <b>time</b> · <b>download</b> · <b>chat</b> · <b>keys</b> · <b>clear</b>\n(This is a website demo. The real app does real actions, after you approve them.)',
    scan:()=>{ R.click(); return 'Scanning (demo)…\n<b>2.4 GB</b> temp files · <b>311</b> duplicate photos · <b>14</b> startup apps\nIn the app, ORION would show the list and ask before moving anything to the undo bin.'; },
    theme:a=>{ if(['hud','aurora','ember','light'].includes(a)){ orionSetTheme(a); return 'Theme set to <b>'+a+'</b>.'; } return 'Try: theme hud, theme ember, theme aurora, theme light'; },
    low:a=>{ const want=a!=='off'; if(low()!==want) orionSetMotion(want); return 'Low graphics <b>'+(want?'on':'off')+'</b>.'; },
    sound:a=>{ orionSetSound(a!=='off'); return 'Sound <b>'+(snd?'on':'off')+'</b>.'; },
    time:()=>'It is <b>'+new Date().toLocaleTimeString()+'</b>.',
    download:()=>{ setTimeout(()=>location.href=orionCarry('download.html'),500); return 'Opening downloads…'; },
    chat:()=>{ setTimeout(()=>location.href=orionCarry('chat.html'),500); return 'Opening ORION Web…'; },
    keys:()=>{ setTimeout(()=>location.href=orionCarry('byok.html'),500); return 'Opening the key guide…'; },
    clear:()=>''
  };
  const alias={hello:'help',hi:'help','?':'help',clean:'scan',open:'download'};
  $('#cmd').addEventListener('submit',e=>{ e.preventDefault(); const raw=inp.value.trim().toLowerCase(); if(!raw) return; inp.value='';
    let [c,...rest]=raw.split(/\s+/); c=alias[c]||c; beep(740,.06,'triangle');
    say(cmds[c]? cmds[c](rest.join(' ')) : `Unknown command "<b>${c.replace(/[<>&"]/g,'')}</b>". Type <b>help</b>.`); });
  window.say=say;
})();
