/* ORION waiting-room mini games. All three are original designs drawn with canvas/DOM. */
window.OrionGames = (function(){
  let cleanup = [];
  const on = (el,ev,fn,o)=>{ el.addEventListener(ev,fn,o); cleanup.push(()=>el.removeEventListener(ev,fn,o)); };
  const best = (k,v,lower)=>{ const old=+orionStore.get('orion-best-'+k, lower?1e9:0); if(v!=null && (lower? v<old : v>old)){ orionStore.set('orion-best-'+k,v); return v;} return old===1e9?null:old; };
  function stop(){ cleanup.forEach(f=>f()); cleanup=[]; }
  function makeCanvas(area){
    area.innerHTML=''; const c=document.createElement('canvas'); c.tabIndex=0; area.append(c);
    const ctx=c.getContext('2d'); const fit=()=>{ const d=Math.min(2,devicePixelRatio||1); c.width=c.clientWidth*d; c.height=c.clientHeight*d; ctx.setTransform(d,0,0,d,0,0); };
    fit(); on(window,'resize',fit); c.focus({preventScroll:true}); return {c,ctx,W:()=>c.clientWidth,H:()=>c.clientHeight};
  }
  const light = ()=>document.documentElement.dataset.ot==='light';

  /* ---------- 1. Spark Catch: tap the orb the moment it lights up. Don't tap the red decoy. ---------- */
  function spark(area,hud){
    const {c,ctx,W,H}=makeCanvas(area);
    let state='idle', t0=0, wait=0, results=[], msg='Tap or press Space to start', glow=0, color='#8fd3ff', decoy=false, raf, timer;
    const ROUNDS=5;
    function next(){ state='wait'; glow=0; msg='Wait for the light…'; decoy=Math.random()<.2;
      wait=setTimeout(()=>{ state='lit'; t0=performance.now(); color=decoy?'#ff5d73':['#8fd3ff','#c49bff','#7ff0c8','#ffd38a'][Math.floor(Math.random()*4)];
        msg=decoy?'Red spark! Do NOT tap…':'NOW!'; if(decoy) timer=setTimeout(()=>{ if(state==='lit'){ msg='Nice, you held back.'; state='pause'; setTimeout(next,900);} },1100); }, 1000+Math.random()*2600); }
    function hit(){
      if(state==='idle'||state==='done'){ results=[]; next(); return; }
      if(state==='wait'){ clearTimeout(wait); msg='Too soon! Counts as 900 ms'; results.push(900); state='pause'; setTimeout(()=>results.length>=ROUNDS?finish():next(),900); return; }
      if(state==='lit'){ clearTimeout(timer);
        if(decoy){ msg='That was the decoy. Counts as 700 ms'; results.push(700); }
        else { const ms=Math.round(performance.now()-t0); results.push(ms); msg=ms+' ms'; glow=1.6; }
        state='pause'; setTimeout(()=>results.length>=ROUNDS?finish():next(),900); }
    }
    function finish(){ const avg=Math.round(results.reduce((a,b)=>a+b,0)/results.length); const b=best('spark',avg,true); state='done'; msg=`Average ${avg} ms · Best ${b} ms · Tap to play again`; }
    on(c,'pointerdown',e=>{e.preventDefault();hit();}); on(window,'keydown',e=>{ if(e.code==='Space'){ e.preventDefault(); hit(); }});
    function draw(){
      const w=W(),h=H(),cx=w/2,cy=h/2-10,R=Math.min(w,h)*.22; ctx.clearRect(0,0,w,h);
      const lit=state==='lit'; const k=lit?1:Math.max(0,glow-=.03);
      const g=ctx.createRadialGradient(cx,cy,R*.2,cx,cy,R*(1.4+k)); g.addColorStop(0,lit||k>0?color:(light()?'#c9c3ee':'#1d2448')); g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R*(1.4+k),0,7); ctx.fill();
      ctx.fillStyle=lit?color:(light()?'#dcd7f5':'#121733'); ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill();
      ctx.strokeStyle='rgba(160,180,255,.35)'; ctx.lineWidth=2; ctx.stroke();
      if(state==='wait'){ const a=performance.now()/400; ctx.strokeStyle='rgba(160,180,255,.5)'; ctx.beginPath(); ctx.arc(cx,cy,R+12,a,a+1.2); ctx.stroke(); }
      ctx.fillStyle=light()?'#17162b':'#e9ecff'; ctx.font='600 18px system-ui'; ctx.textAlign='center'; ctx.fillText(msg,cx,h-28);
      for(let i=0;i<ROUNDS;i++){ ctx.fillStyle=i<results.length?'#7ff0c8':'rgba(150,160,200,.35)'; ctx.beginPath(); ctx.arc(cx-(ROUNDS-1)*10+i*20,24,5,0,7); ctx.fill(); }
      raf=requestAnimationFrame(draw);
    }
    draw(); cleanup.push(()=>{cancelAnimationFrame(raf);clearTimeout(wait);clearTimeout(timer);});
    hud.innerHTML=`<span>5 rounds. Tap when the orb lights up. Ignore red sparks.</span><span>Best average: ${best('spark',null,true)??'none yet'}${best('spark',null,true)?' ms':''}</span>`;
  }

  /* ---------- 2. Star Pairs: match tiles by their constellation shape ---------- */
  function stars(area,hud){
    area.innerHTML=''; const grid=document.createElement('div'); grid.className='memory-grid'; area.append(grid);
    const hues=[200,265,160,320,40,0,120,230];
    const shapes=hues.map((hu,i)=>{ const n=4+(i%3); const pts=Array.from({length:n},()=>[.15+Math.random()*.7,.15+Math.random()*.7]); return {hu,pts}; });
    const deck=[...shapes.keys(),...shapes.keys()].sort(()=>Math.random()-.5);
    let open=[], moves=0, found=0, startT=0, lock=false;
    function paint(cv,s){ const d=2, w=cv.width=cv.clientWidth*d||120, h=cv.height=cv.clientHeight*d||120, x=cv.getContext('2d');
      x.strokeStyle=`hsla(${s.hu},90%,65%,.8)`; x.lineWidth=2*d; x.beginPath(); s.pts.forEach((p,i)=>i?x.lineTo(p[0]*w,p[1]*h):x.moveTo(p[0]*w,p[1]*h)); x.stroke();
      s.pts.forEach(p=>{ x.fillStyle=`hsl(${s.hu},95%,75%)`; x.beginPath(); x.arc(p[0]*w,p[1]*h,5*d,0,7); x.fill(); }); }
    deck.forEach((id,i)=>{ const b=document.createElement('button'); b.className='mem'; b.setAttribute('aria-label','Hidden tile '+(i+1)); b.dataset.id=id;
      const cv=document.createElement('canvas'); b.append(cv); grid.append(b);
      b.onclick=()=>{ if(lock||b.classList.contains('up')||b.classList.contains('done')) return; if(!startT) startT=Date.now();
        b.classList.add('up'); paint(cv,shapes[id]); open.push(b);
        if(open.length===2){ moves++; const [a,c]=open;
          if(a.dataset.id===c.dataset.id){ a.classList.add('done'); c.classList.add('done'); open=[]; found++;
            if(found===8){ const secs=Math.round((Date.now()-startT)/1000); const bm=best('stars',moves,true); upd(`Solved in ${moves} moves, ${secs}s! Best: ${bm} moves.`); } else upd(); }
          else { lock=true; setTimeout(()=>{ a.classList.remove('up'); c.classList.remove('up'); open=[]; lock=false; },800); upd(); } } };
    });
    function upd(extra){ hud.innerHTML=`<span>${extra||'Find the matching star shapes.'}</span><span>Moves: ${moves} · Pairs: ${found}/8 · Best: ${best('stars',null,true)??'—'}</span>`; }
    upd();
  }

  /* ---------- 3. Comet Drift: switch lanes, dodge crystals, collect light motes ---------- */
  function drift(area,hud){
    const {c,ctx,W,H}=makeCanvas(area);
    let lane=1, y=0, items=[], speed=3.2, score=0, alive=false, ready=true, raf, trail=[], tick=0, last=performance.now(), spawnT=0, stars=Array.from({length:50},()=>({x:Math.random(),y:Math.random(),z:Math.random()}));
    const laneY=i=>H()*(.22+i*.28);
    function reset(){ lane=1; y=laneY(1); items=[]; speed=3.2; score=0; alive=true; ready=false; trail=[]; tick=0; spawnT=0; }
    function move(d){ if(!alive){ if(ready) reset(); return; } lane=Math.max(0,Math.min(2,lane+d)); }
    on(window,'keydown',e=>{ if(['ArrowUp','KeyW'].includes(e.code)){e.preventDefault();move(-1);} if(['ArrowDown','KeyS'].includes(e.code)){e.preventDefault();move(1);} if(e.code==='Space'){e.preventDefault(); if(!alive&&ready) reset();} });
    on(c,'pointerdown',e=>{ e.preventDefault(); const r=c.getBoundingClientRect(); move(e.clientY-r.top<r.height/2?-1:1); });
    function spawn(){ const l=Math.floor(Math.random()*3); const kind=Math.random()<.35?'mote':'crystal'; items.push({x:W()+30,l,kind,r:kind==='mote'?7:16,rot:Math.random()*6}); }
    function frame(){
      const w=W(),h=H(); ctx.clearRect(0,0,w,h); const now=performance.now(); const k=Math.min(3,(now-last)/16.67); last=now; tick+=k;
      for(const s of stars){ s.x-=(.0006+s.z*.002)*(alive?speed/3:1)*k; if(s.x<0) s.x=1; ctx.fillStyle=`rgba(${light()?'90,80,180':'200,215,255'},${.2+s.z*.5})`; ctx.fillRect(s.x*w,s.y*h,1.5+s.z,1.5+s.z); }
      for(let i=0;i<3;i++){ ctx.strokeStyle='rgba(150,160,230,.12)'; ctx.setLineDash([2,14]); ctx.beginPath(); ctx.moveTo(0,laneY(i)); ctx.lineTo(w,laneY(i)); ctx.stroke(); } ctx.setLineDash([]);
      if(alive){ y+=(laneY(lane)-y)*(1-Math.pow(.75,k)); speed+=.0015*k; score+=speed*.02*k; spawnT+=k; if(spawnT>=Math.max(28,70-speed*5)){ spawnT=0; spawn(); } }
      const X=90; trail.push({x:X,y}); if(trail.length>18) trail.shift();
      trail.forEach((p,i)=>{ ctx.fillStyle=`hsla(${200+i*4},100%,70%,${i/trail.length*.5})`; ctx.beginPath(); ctx.arc(p.x-(trail.length-i)*4,p.y,3+i*.5,0,7); ctx.fill(); });
      const g=ctx.createRadialGradient(X,y,0,X,y,22); g.addColorStop(0,'#fff'); g.addColorStop(.4,'#8fd3ff'); g.addColorStop(1,'rgba(143,211,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(X,y,22,0,7); ctx.fill();
      for(const it of items){ if(alive) it.x-=speed*k; it.rot+=.03*k; const iy=laneY(it.l);
        if(it.kind==='mote'){ ctx.fillStyle='#ffd38a'; ctx.beginPath(); ctx.arc(it.x,iy,it.r+Math.sin(tick/6)*1.5,0,7); ctx.fill(); }
        else { ctx.save(); ctx.translate(it.x,iy); ctx.rotate(it.rot); ctx.fillStyle='rgba(196,155,255,.85)'; ctx.strokeStyle='#e6d6ff'; ctx.beginPath(); ctx.moveTo(0,-it.r); ctx.lineTo(it.r*.6,0); ctx.lineTo(0,it.r); ctx.lineTo(-it.r*.6,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
        if(alive && Math.abs(it.x-X)<it.r+10 && Math.abs(iy-y)<it.r+10){ if(it.kind==='mote'){ score+=25; it.x=-99; } else { alive=false; best('drift',Math.floor(score)); setTimeout(()=>ready=true,600); } } }
      items=items.filter(i=>i.x>-40);
      ctx.fillStyle=light()?'#17162b':'#e9ecff'; ctx.textAlign='left'; ctx.font='600 16px system-ui'; ctx.fillText('Score '+Math.floor(score),14,24);
      ctx.textAlign='right'; ctx.fillText('Best '+(best('drift')||0),w-14,24);
      if(!alive){ ctx.textAlign='center'; ctx.font='600 20px system-ui'; ctx.fillText(score?`Crashed at ${Math.floor(score)}. Tap or Space to fly again.`:'Tap or press Space to launch',w/2,h/2+6); }
      raf=requestAnimationFrame(frame);
    }
    y=laneY(1); frame(); cleanup.push(()=>cancelAnimationFrame(raf));
    hud.innerHTML='<span>↑ / ↓ or tap the top / bottom half to change lanes.</span><span>Dodge violet crystals, grab gold motes.</span>';
  }

  const games={spark,stars,drift};
  return { start(name,area,hud){ stop(); games[name](area,hud); }, stop };
})();
