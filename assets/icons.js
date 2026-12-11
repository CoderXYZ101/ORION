/* ORION icon set: one stroke style, 24x24 grid. Use: <svg class="i"><use href="#i-name"/></svg> */
(function(){
  const P = {
    folder:'<path d="M3 6h6l2 2h10v11H3z"/><path d="M3 10h18"/>',
    home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    download:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/>',
    chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
    broom:'<path d="M14 3l-4 9"/><path d="M6 13h8l2 8H4z"/><path d="M8 17v4M12 17v4"/>',
    code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13 5l-2 14"/>',
    monitor:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V6a2 2 0 0 0-3-2z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
    lock:'<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v2"/>',
    undo:'<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 0 12h-2" transform="translate(0 -6)"/>',
    shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    hand:'<path d="M8 13V6a1.5 1.5 0 0 1 3 0v6M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.5 0-4-1.2-5.2-3L4 13.5a1.5 1.5 0 0 1 2.4-1.8L8 13.5"/>',
    swipe:'<path d="M4 9h13M13 5l4 4-4 4"/><path d="M20 15H7M11 11l-4 4 4 4"/>',
    palm:'<path d="M7 12V7a1.4 1.4 0 0 1 2.8 0v4M9.8 10V5a1.4 1.4 0 0 1 2.8 0v5M12.6 10V6a1.4 1.4 0 0 1 2.8 0v5M15.4 11V9a1.4 1.4 0 0 1 2.8 0v5c0 4-2.6 7-6.2 7S6 18 5 15l-1-3a1.4 1.4 0 0 1 2.6-1L7 12"/>',
    pinch:'<circle cx="12" cy="12" r="2"/><path d="M5 5l4.5 4.5M19 19l-4.5-4.5"/><path d="M5 9V5h4M19 15v4h-4"/>',
    fist:'<rect x="6" y="8" width="12" height="9" rx="3"/><path d="M9 8v4M12 8v4M15 8v4M9 17v3h6v-3"/>',
    camera:'<rect x="3" y="7" width="13" height="10" rx="1.5"/><path d="M16 11l5-3v8l-5-3"/>',
    eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    cpu:'<rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
    spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-2 0-1.5-1.5-1.8-1.5-3s1-2 2.5-2H18a3 3 0 0 0 3-3c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    wifiOff:'<path d="M3 3l18 18"/><path d="M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M14.5 10.5A10 10 0 0 1 19 13M2 9.5a15 15 0 0 1 5-3M11 5a15 15 0 0 1 11 4.5"/><circle cx="12" cy="20" r=".6"/>',
    check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    store:'<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v2a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 11z"/><path d="M5 13v7h14v-7"/>',
    wand:'<path d="M4 20L15 9M14 4v3M19 9h-3M17.5 5.5l-2 2"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7"/><circle cx="12" cy="17" r=".6"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/>',
    doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    gauge:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>'
  };
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">' +
    Object.entries(P).map(([k,v])=>`<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('') + '</svg>';
  const d = document.createElement('div'); d.innerHTML = svg; document.body.prepend(d.firstChild);
  window.icon = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
})();
