/* Loaded in <head> on every page: safe settings storage + apply theme before the page paints.
   Order of storage: localStorage -> sessionStorage -> window.name (survives page changes in the same tab,
   even in sandboxed previews where storage is blocked) -> memory. Never throws. */
(function(){
  function test(s){ try{ const k='__o'; s.setItem(k,'1'); s.removeItem(k); return s; }catch(e){ return null; } }
  let ls=null, ss=null; try{ ls=test(window.localStorage); }catch(e){} try{ ss=test(window.sessionStorage); }catch(e){}
  const NAME='orion:';
  function readName(){ try{ return window.name.indexOf(NAME)===0 ? JSON.parse(window.name.slice(NAME.length)) : {}; }catch(e){ return {}; } }
  let mem = readName();
  function writeName(){ try{ window.name = NAME + JSON.stringify(mem); }catch(e){} }
  function mk(backing){ return {
    get(k,d){ try{ if(backing){ const v=backing.getItem(k); if(v!==null) return v; } }catch(e){} return (k in mem) ? mem[k] : d; },
    set(k,v){ v=String(v); mem[k]=v; writeName(); try{ if(backing) backing.setItem(k,v); }catch(e){} }
  }; }
  window.orionStore = mk(ls||ss);      // long-lived settings
  window.orionSession = mk(ss);        // per-visit things (boot screen, session clock)

  // Settings also travel in the address when you click a link inside the site (?o=...), so nothing
  // resets even where every kind of storage is blocked (some preview frames).
  const CARRY={'orion-theme':'t','orion-motion':'m','orion-sound':'s','orion-session-start':'st','orion-booted':'b'};
  try{ const q=new URLSearchParams(location.search);
    for(const k in CARRY){ const v=q.get('o'+CARRY[k]); if(v!==null && /^[\w-]{1,20}$/.test(v)){ (k==='orion-session-start'||k==='orion-booted'?orionSession:orionStore).set(k,v); } }
    if(q.get('ob')) orionSession.set('orion-booted','1');
  }catch(e){}
  window.orionCarry = function(href){
    try{ const u=new URL(href, location.href);
      if(u.origin!==location.origin || !/\.html$/.test(u.pathname)) return href;
      for(const k in CARRY){ const st=(k==='orion-session-start'||k==='orion-booted')?orionSession:orionStore; const v=st.get(k,null); if(v!==null&&v!==undefined) u.searchParams.set('o'+CARRY[k],v); }
      u.searchParams.set('ob','1');   // came from inside the site: no boot screen
      return u.href;
    }catch(e){ return href; }
  };

  const root=document.documentElement, THEMES=['hud','aurora','ember','light'];
  let th=orionStore.get('orion-theme','hud'); if(th==='dark') th='aurora'; if(THEMES.indexOf(th)<0) th='hud';
  let lowPref=false; try{ lowPref=matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  root.dataset.ot=th; root.dataset.om=orionStore.get('orion-motion', lowPref?'low':'full');
})();
