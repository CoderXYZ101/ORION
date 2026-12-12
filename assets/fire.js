/* ORION - tiny Firebase loader (orders + admin). Loads the official Firebase SDK from Google only when needed. */
(function(){
  const F = (window.ORION_CONFIG||{}).firebase || {};
  const base = 'https://www.gstatic.com/firebasejs/' + (F.sdk||'13.4.0') + '/';
  let ready = null;
  window.orionFireOn = () => !!(F.apiKey && F.projectId);
  window.orionFire = function(){
    if(!orionFireOn()) return Promise.reject(new Error('Firebase is not set up in config.js'));
    return ready || (ready = (async()=>{
      const [app, fs, auth] = await Promise.all([import(base+'firebase-app.js'), import(base+'firebase-firestore.js'), import(base+'firebase-auth.js')]);
      const a = app.initializeApp({ apiKey:F.apiKey, authDomain:F.authDomain||(F.projectId+'.firebaseapp.com'), projectId:F.projectId, appId:F.appId });
      return { app:a, db:fs.getFirestore(a), auth:auth.getAuth(a), fs, authMod:auth };
    })().catch(e=>{ ready=null; throw e; }));
  };
  // Short order number and licence serial, both made from the order's database id (same on every page).
  window.orionOrderNo = id => 'OR-' + String(id).slice(0,6).toUpperCase();
  window.orionSerial = id => { let h=0x811c9dc5; for(const c of String(id)){ h^=c.charCodeAt(0); h=Math.imul(h,0x01000193)>>>0; } return 1000000000 + (h % 2000000000); };
})();
