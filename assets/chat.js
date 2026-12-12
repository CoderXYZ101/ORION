(function(){
  const C = ORION_CONFIG.chat, $=s=>document.querySelector(s), log=$('#log'), box=$('#box');
  mountOrb($('#miniOrb'));
  const mock = C.mockMode || !C.apiUrl;
  $('#limit').textContent = C.freeDailyLimit;

  // daily counter (per browser, resets each day)
  const today = new Date().toISOString().slice(0,10);
  let used = (()=>{ try{ const o=JSON.parse(orionStore.get('orion-chat-count','{}')); return o.d===today?o.n:0; }catch(e){ return 0; } })();
  const save = ()=>orionStore.set('orion-chat-count',JSON.stringify({d:today,n:used}));
  const left = ()=>Math.max(0,C.freeDailyLimit-used);
  let byok = null; // {prov,key,model} - only in this browser
  const paint = ()=>{ if(byok){ $('#counter').innerHTML='YOUR KEY · <b>NO LIMIT</b>'; $('#sLeft').textContent='∞'; $('#sSent').textContent=used; $('#sBar').style.width='100%'; $('#send').disabled=false; box.placeholder='Ask ORION Web something…'; return; }
    $('#counter').innerHTML='FREE TODAY <b id="left"></b> / <span id="limit"></span>'; $('#limit').textContent=C.freeDailyLimit; box.placeholder='Ask ORION Web something…';
    $('#left').textContent=left(); $('#sLeft').textContent=left(); $('#sSent').textContent=used; $('#sBar').style.width=(left()/C.freeDailyLimit*100)+'%'; $('#send').disabled = left()===0; if(!left()) box.placeholder='Daily free limit reached. Come back tomorrow, or get the offline app.'; };

  const history=[];
  function add(role,text){ const d=document.createElement('div'); d.className='msg '+role; if(role!=='sys'){ const w=document.createElement('span'); w.className='who'; w.textContent=role==='user'?'YOU':'ORION'; d.append(w); } const t=document.createElement('span'); t.textContent=text; d.append(t); log.append(d); log.scrollTop=log.scrollHeight; return t; }
  const paintMode = ()=>{
    if(byok){ const P=PROV[byok.prov]; $('#sMode').textContent='LIVE'; $('#sBackend').textContent='YOUR '+P.name.toUpperCase(); $('#sKey').textContent=byok.remember?'THIS BROWSER':'THIS TAB ONLY'; $('#modelLabel').textContent='Your '+P.name+' key · '+(byok.model||P.model); $('#keyBtnTxt').textContent='My key: '+P.name; $('#keyBtn').classList.add('on'); }
    else { $('#sMode').textContent = mock ? 'DEMO' : 'LIVE'; $('#sBackend').textContent = mock ? 'MOCK REPLIES' : 'HOSTED'; $('#sKey').textContent='NONE'; $('#modelLabel').textContent = mock ? 'Demo replies (no AI model connected yet)' : C.modelLabel; $('#keyBtnTxt').textContent='Use my own key'; $('#keyBtn').classList.remove('on'); }
  };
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
    if(byok) return callProvider(byok, history.slice(-12));
    if(mock){ await new Promise(r=>setTimeout(r,600+Math.random()*700)); return mockReply(q); }
    const r = await fetch(C.apiUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history.slice(-12)})});
    let j={}; try{ j=await r.json(); }catch(e){}
    if(r.status===429){ used=Math.max(used,C.freeDailyLimit); save(); paint(); return j.reply||'Daily free limit reached. Come back tomorrow, or get the ORION app for unlimited offline chat.'; }
    if(!r.ok) throw new Error(j.error||('server said '+r.status));
    return j.reply ?? j.message ?? 'No reply.';
  }

  $('#form').onsubmit = async e=>{
    e.preventDefault(); const q=box.value.trim(); if(!q||(!byok&&!left())) return;
    box.value=''; add('user',q); history.push({role:'user',content:q.slice(0,4000)}); if(!byok){ used++; save(); } paint();
    const t=add('bot',''); t.innerHTML='<span class="typing"><span></span><span></span><span></span></span>';
    const st=performance.now();
    try{ const a=await ask(q); t.textContent=a; $('#sLat').textContent=Math.round(performance.now()-st)+' ms'; history.push({role:'assistant',content:a}); }
    catch(err){ t.textContent = err.plain ? err.message : 'Sorry, ORION Web could not reach the server. ('+err.message+')'; history.pop(); }
    log.scrollTop=log.scrollHeight;
  };
  box.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); $('#form').requestSubmit(); }});

  // ---------- Bring your own key ----------
  // The key stays in this browser. It is sent only to the provider you pick, straight from here.
  // It never goes to ORION's server or Worker, and it is never logged.
  const SYSTEM = "You are ORION Web, the web preview of ORION, a private AI assistant for Windows that runs offline on the user's PC. " +
    "Be brief, friendly and clear. You cannot see or control the visitor's computer from the website; for PC actions suggest the ORION app from the Download page. " +
    "Never ask for passwords or keys. If you are not sure, say so.";
  const PROV = {
    groq:       { name:'Groq',       model:'llama-3.1-8b-instant', url:'https://api.groq.com/openai/v1/chat/completions', hint:'Starts with gsk_' },
    gemini:     { name:'Gemini',     model:'gemini-flash-latest',  url:'https://generativelanguage.googleapis.com/v1beta/models/', hint:'Starts with AIza' },
    openrouter: { name:'OpenRouter', model:'openrouter/free',      url:'https://openrouter.ai/api/v1/chat/completions', hint:'Starts with sk-or-' }
  };
  const plain = m=>{ const e=new Error(m); e.plain=true; return e; };
  function explain(status, txt, P){
    const t=(txt||'').toLowerCase();
    if(status===401||status===403||/api[_ ]?key[_ ]?invalid|invalid api key|api key not valid|unauthor/.test(t)) return P.name+' did not accept this key. Check you copied all of it, or make a new key.';
    if(status===429) return P.name+' says you hit its rate limit or free quota. Wait a minute and try again, or check your usage on the provider site.';
    if(status===402) return P.name+' says this key has no credits left. Pick a free model (ending in :free) or add credits.';
    if(status===404||/model.*(not found|does not exist|not supported)|no endpoints/.test(t)) return P.name+' could not find that model name. Clear the Model box to use the default.';
    if(status===400) return P.name+' rejected the request (400). Try clearing the Model box.';
    if(status>=500) return P.name+' is having trouble right now ('+status+'). Try again soon.';
    return P.name+' answered with an error ('+status+').';
  }
  async function callProvider(k, msgs, maxTokens){
    const P=PROV[k.prov], model=(k.model||P.model).trim(), ctl=new AbortController(), timer=setTimeout(()=>ctl.abort(),45000);
    let url, headers={'Content-Type':'application/json'}, body;
    if(k.prov==='gemini'){
      url=P.url+encodeURIComponent(model)+':generateContent'; headers['x-goog-api-key']=k.key;
      body={ systemInstruction:{parts:[{text:SYSTEM}]}, contents:msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]})), generationConfig:{maxOutputTokens:maxTokens||800} };
    } else {
      url=P.url; headers['Authorization']='Bearer '+k.key;
      if(k.prov==='openrouter'){ headers['X-Title']='ORION Web'; }
      body={ model, messages:[{role:'system',content:SYSTEM},...msgs], max_tokens:maxTokens||800 };
    }
    let r;
    try{ r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:ctl.signal,credentials:'omit',referrerPolicy:'origin'}); }
    catch(e){ throw plain(e.name==='AbortError' ? P.name+' took too long to answer. Try again.' : 'Your browser could not reach '+P.name+'. You may be offline, or '+P.name+' may not allow calls from websites. Try another provider.'); }
    finally{ clearTimeout(timer); }
    const txt=await r.text().catch(()=> '');
    if(!r.ok) throw plain(explain(r.status, txt, P));
    let j={}; try{ j=JSON.parse(txt); }catch(e){}
    const out = k.prov==='gemini' ? (j.candidates?.[0]?.content?.parts||[]).map(p=>p.text||'').join('') : j.choices?.[0]?.message?.content;
    if(!out) throw plain(P.name+' sent back an empty reply'+(j.candidates?.[0]?.finishReason?' ('+j.candidates[0].finishReason+')':'')+'. Try asking again.');
    return out.trim();
  }

  // storage: "remember" = localStorage, else sessionStorage (gone when the tab closes)
  const KEYNAME='orion-byok';
  const st = w=>{ try{ return window[w]; }catch(e){ return null; } };
  function loadKey(){ for(const [w,rem] of [['localStorage',true],['sessionStorage',false]]){ try{ const v=st(w)?.getItem(KEYNAME); if(v){ const o=JSON.parse(v); if(o&&PROV[o.prov]&&o.key) return {...o,remember:rem}; } }catch(e){} } return null; }
  function wipeKey(){ for(const w of ['localStorage','sessionStorage']){ try{ st(w)?.removeItem(KEYNAME); }catch(e){} } }
  function storeKey(k){ wipeKey(); try{ st(k.remember?'localStorage':'sessionStorage')?.setItem(KEYNAME, JSON.stringify({prov:k.prov,key:k.key,model:k.model||''})); }catch(e){} }
  byok = loadKey();

  const modal=$('#keyModal'), kProv=$('#kProv'), kKey=$('#kKey'), kModel=$('#kModel'), kRem=$('#kRemember'), kMsg=$('#kMsg');
  const say=(m,cls)=>{ kMsg.textContent=m; kMsg.className='byok-msg'+(cls?' '+cls:''); };
  const setHints=()=>{ const P=PROV[kProv.value]; kModel.placeholder='Default: '+P.model; kKey.placeholder='Paste your '+P.name+' key ('+P.hint+')'; };
  function openKey(){ kProv.value=byok?.prov||'groq'; kKey.value=byok?.key||''; kModel.value=byok?.model||''; kRem.checked=!!byok?.remember; kKey.type='password'; $('#kShow').textContent='Show'; setHints(); say(byok?'A key is in use. Change it, or press Remove key.':'',''); $('#kRemove').disabled=!byok; modal.classList.add('open'); kKey.focus(); }
  const closeKey=()=>{ modal.classList.remove('open'); $('#keyBtn').focus(); };
  const formKey=()=>({prov:kProv.value, key:kKey.value.trim(), model:kModel.value.trim(), remember:kRem.checked});
  $('#keyBtn').onclick=openKey; $('#keyClose').onclick=closeKey;
  modal.addEventListener('click',e=>{ if(e.target===modal) closeKey(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&modal.classList.contains('open')) closeKey(); });
  kProv.onchange=()=>{ setHints(); say(''); };
  $('#kShow').onclick=()=>{ const h=kKey.type==='password'; kKey.type=h?'text':'password'; $('#kShow').textContent=h?'Hide':'Show'; };
  async function test(k){
    if(!k.key){ say('Paste your key first.','bad'); return false; }
    if(/\s/.test(k.key)||k.key.length<16){ say('That does not look like a full key. Copy it again from the provider site.','bad'); return false; }
    say('Testing with '+PROV[k.prov].name+'…'); $('#kTest').disabled=$('#kUse').disabled=true;
    try{ await callProvider(k,[{role:'user',content:'Reply with just: OK'}],16); say('✓ Works. '+PROV[k.prov].name+' answered.','ok'); return true; }
    catch(e){ say(e.plain?e.message:'Test failed.','bad'); return false; }
    finally{ $('#kTest').disabled=$('#kUse').disabled=false; }
  }
  $('#kTest').onclick=()=>test(formKey());
  $('#keyForm').onsubmit=async e=>{ e.preventDefault(); const k=formKey(); if(!(await test(k))) return;
    byok=k; storeKey(k); paintMode(); paint(); closeKey();
    add('sys','Using your own '+PROV[k.prov].name+' key. Chats now go straight from this browser to '+PROV[k.prov].name+', with no daily limit. '+(k.remember?'Your key is remembered on this browser.':'Your key will be forgotten when you close this tab.')); };
  $('#kRemove').onclick=()=>{ byok=null; wipeKey(); kKey.value=''; kModel.value=''; kRem.checked=false; $('#kRemove').disabled=true; say('Key removed from this browser.','ok'); paintMode(); paint(); add('sys','Your key was removed. Back to the free daily chat.'); };

  paintMode();
  paint();
})();
