(function(){
  const C = ORION_CONFIG.chat, $=s=>document.querySelector(s), log=$('#log'), box=$('#box');
  mountOrb($('#miniOrb'));
  const mock = C.mockMode || !C.apiUrl;
  $('#modelLabel').textContent = mock ? 'Demo replies (no AI model connected yet)' : C.modelLabel;
  $('#limit').textContent = C.freeDailyLimit;

  // daily counter (per browser, resets each day)
  const today = new Date().toISOString().slice(0,10);
  let used = (()=>{ try{ const o=JSON.parse(orionStore.get('orion-chat-count','{}')); return o.d===today?o.n:0; }catch(e){ return 0; } })();
  const save = ()=>orionStore.set('orion-chat-count',JSON.stringify({d:today,n:used}));
  const left = ()=>Math.max(0,C.freeDailyLimit-used);
  const paint = ()=>{ $('#left').textContent=left(); $('#sLeft').textContent=left(); $('#sSent').textContent=used; $('#sBar').style.width=(left()/C.freeDailyLimit*100)+'%'; $('#send').disabled = left()===0; if(!left()) box.placeholder='Daily free limit reached. Come back tomorrow, or get the offline app.'; };

  const history=[];
  function add(role,text){ const d=document.createElement('div'); d.className='msg '+role; if(role!=='sys'){ const w=document.createElement('span'); w.className='who'; w.textContent=role==='user'?'YOU':'ORION'; d.append(w); } const t=document.createElement('span'); t.textContent=text; d.append(t); log.append(d); log.scrollTop=log.scrollHeight; return t; }
  $('#sMode').textContent = mock ? 'DEMO' : 'LIVE'; $('#sBackend').textContent = mock ? 'MOCK REPLIES' : 'HOSTED';
  setInterval(function rs(){ const n=new Date(), m=new Date(n); m.setHours(24,0,0,0); const s=Math.floor((m-n)/1000); $('#sReset').textContent=String(Math.floor(s/3600)).padStart(2,'0')+'h '+String(Math.floor(s/60%60)).padStart(2,'0')+'m'; return rs; }(),30000);
  const qs=['What can ORION do?','How much does it cost?','Is it private?','What PC do I need?'];
  $('#quick').innerHTML=qs.map(q=>`<button type="button" class="chip">${q}</button>`).join('');
  $('#quick').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b){ box.value=b.textContent; $('#form').requestSubmit(); } });
  add('sys', 'ORION Web is a preview that runs online. The full ORION app runs offline on your PC and can control it. This web chat cannot touch your computer.');
  add('bot', "Hi, I'm ORION Web. Ask me anything. I'm in demo mode for now, so my replies are simple.");

  const canned = [
    [/what can|features/i, "ORION cleans up your PC, helps with code, controls apps and settings, and remembers your projects. It runs offline and asks before anything risky."],
    [/hello|hi|hey/i, "Hello! I'm the web preview of ORION. The real app lives on your PC and works offline."],
    [/price|cost|buy/i, "ORION Free costs nothing. Editions are a one-time price, and Core includes everything. See the Download page."],
    [/offline|private|privacy/i, "The ORION app runs models on your own PC with Ollama, so your chats stay on your machine."],
    [/key|api/i, "You can add your own Groq or Gemini key inside the ORION app. The 'Your own key' page shows how. ORION never stores or shares keys for you."],
    [/spec|ram|gpu|vram|pc\b|need/i, "ORION needs about 8 GB of RAM. A graphics card with 2 GB or more makes it faster, but it also runs on the processor."],
    [/game|wait/i, "While a download is preparing, try Spark Catch, Star Pairs or Comet Drift in the waiting room."]
  ];
  function mockReply(q){ for(const [re,a] of canned) if(re.test(q)) return a;
    return `Demo reply: you said "${q.slice(0,80)}${q.length>80?'…':''}". When a hosted model is connected, ORION Web will answer properly here.`; }

  async function ask(q){
    if(mock){ await new Promise(r=>setTimeout(r,600+Math.random()*700)); return mockReply(q); }
    const r = await fetch(C.apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-12)})});
    let j={}; try{ j=await r.json(); }catch(e){}
    if(r.status===429){ used=Math.max(used,C.freeDailyLimit); save(); paint(); return j.reply||'Daily free limit reached. Come back tomorrow, or get the ORION app for unlimited offline chat.'; }
    if(!r.ok) throw new Error(j.error||('server said '+r.status));
    return j.reply ?? j.message ?? 'No reply.';
  }

  $('#form').onsubmit = async e=>{
    e.preventDefault(); const q=box.value.trim(); if(!q||!left()) return;
    box.value=''; add('user',q); history.push({role:'user',content:q}); used++; save(); paint();
    const t=add('bot',''); t.innerHTML='<span class="typing"><span></span><span></span><span></span></span>';
    const st=performance.now();
    try{ const a=await ask(q); t.textContent=a; $('#sLat').textContent=Math.round(performance.now()-st)+' ms'; history.push({role:'assistant',content:a}); }
    catch(err){ t.textContent='Sorry, ORION Web could not reach the server. ('+err.message+')'; }
    log.scrollTop=log.scrollHeight;
  };
  box.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); $('#form').requestSubmit(); }});
  paint();
})();
