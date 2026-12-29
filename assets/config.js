/* ===========================================================
   ORION website settings. Edit THIS file to change prices,
   editions, download sizes and the web chat backend.
   Nothing here is secret: never put API keys in this file.
   =========================================================== */
window.ORION_CONFIG = {
  currency: "USD",
  symbol: "$",

  // Bundle + Core pricing (placeholders, edit freely)
  core: { price: 399, salePrice: 299, saleOn: true, priceINR: 30000 },   // priceINR: Core price for buyers in India (shown in the order form)
  bundle3: { price: 149, label: "Any 3 editions" },

  // Every downloadable app. Sizes are estimates for v1.0 (installer = app + offline voice pack).
  // modelPack = the Ollama models ORION offers to download on first run (sizes from Ollama's library).
  // v1 note: every edition is the same core app; edition plugins arrive in updates.
  editions: [
    { id: "free",     name: "ORION Free",     tier: "free",    price: 0,   tag: "Start here",    blurb: "Chat, voice, PC Care, memory and the safety layer, with 4 starter plugins.", sizeMB: 135, ram: 8, vram: 0, diskGB: 4,  pack: "qwen2.5 1.5B · ~1.0 GB", color: "#7cc7ff" },
    { id: "dev",      name: "ORION Dev",      tier: "edition", price: 69,  tag: "Coders",        blurb: "Code tab: explain, fix, write and review code. Runs Python only after you allow it.", sizeMB: 140, ram: 8, vram: 0, diskGB: 6,  pack: "qwen2.5 1.5B + qwen2.5-coder 1.5B · ~2.0 GB", color: "#8ef0c4" },
    { id: "arts",     name: "ORION Arts",     tier: "edition", price: 59,  tag: "Creators",      blurb: "Ideas and prompts, and tidy art and media folders with undo.", sizeMB: 140, ram: 8, vram: 0, diskGB: 6,  pack: "qwen2.5 3B · ~1.9 GB", color: "#ff9ad5" },
    { id: "write",    name: "ORION Write",    tier: "edition", price: 49,  tag: "Writers",       blurb: "Drafting, rewriting and summaries that never leave your PC.", sizeMB: 138, ram: 8, vram: 0, diskGB: 6,  pack: "qwen2.5 3B · ~1.9 GB", color: "#ffd38a" },
    { id: "office",   name: "ORION Office",   tier: "edition", price: 49,  tag: "Everyday work", blurb: "Email drafts, notes and tidy folders for daily work.", sizeMB: 138, ram: 8, vram: 0, diskGB: 4,  pack: "qwen2.5 1.5B · ~1.0 GB", color: "#b6a6ff" },
    { id: "business", name: "ORION Business", tier: "edition", price: 79,  tag: "Small teams",   blurb: "Meeting notes, simple reports and to-do lists from your files.", sizeMB: 142, ram: 8, vram: 0, diskGB: 6,  pack: "qwen2.5 3B · ~1.9 GB", color: "#9fe7ff" },
    { id: "edu",      name: "ORION Edu",      tier: "edition", price: 39,  tag: "Students",      blurb: "Study helper and explain-it-simply mode for homework and notes.", sizeMB: 138, ram: 8, vram: 0, diskGB: 4,  pack: "qwen2.5 1.5B · ~1.0 GB", color: "#c8f08e" },
    { id: "analysis", name: "ORION Analysis", tier: "edition", price: 69,  tag: "Data",          blurb: "Read CSV files and answer questions about them in plain words.", sizeMB: 145, ram: 8, vram: 2, diskGB: 6,  pack: "qwen2.5 3B · ~1.9 GB", color: "#ffb38a" },
    { id: "science",  name: "ORION Science",  tier: "edition", price: 69,  tag: "Research",      blurb: "Paper notes, formulas and unit help, all offline.", sizeMB: 145, ram: 8, vram: 2, diskGB: 6,  pack: "qwen2.5 3B · ~1.9 GB", color: "#8ad8ff" },
    { id: "core",     name: "ORION Core",     tier: "core",    price: 399, tag: "Everything",    blurb: "Every edition and plugin, plus personalizing by code.", sizeMB: 180, ram: 8, vram: 2, diskGB: 10, pack: "1.5B + coder 1.5B + 3B · ~3.9 GB", color: "#ffffff" }
  ],

  // Release info for the download buttons. Put the real file host in baseUrl when installers exist
  // (e.g. a GitHub Release: "https://github.com/YOU/orion/releases/download/v1.0.1/").
  release: {
    version: "1.0.1",
    date: "2026-12-29",
    // Installer hosted as a GitHub Release asset (free, no bandwidth limit, too big for git and Firebase's free daily quota).
    baseUrl: "https://github.com/CoderXYZ101/ORION/releases/download/v1.0.1/",
    asset: "ORION-Setup.exe",             // the ONE file in the GitHub Release. Its setup has a "Job edition" picker.
    // Optional: your Cloudflare Worker address + /dl/ (e.g. "https://orion-chat.YOUR-NAME.workers.dev/dl/").
    // Then each edition downloads as ORION-Setup-<edition>.exe, which preselects that edition in setup.
    // Empty = everyone gets ORION-Setup.exe and picks the edition in setup.
    editionUrl: "",
    editionSlug: { free: "general", dev: "dev", arts: "arts", write: "write", office: "office", business: "business", edu: "edu", analysis: "analysis", science: "science", core: "" },
    sizeMB: 168.5,                        // real installer size (overrides the per-edition estimate)
    sha256: "411bcc4f5d0a129defdd3d46d64356e4b9c06189bfb62f46c10b33ec6fdb00a8",  // one hash, or { free: "...", dev: "..." }
    testBuild: false                      // shows a "test build" note in the download window
  },

  // Checkout. Paste a payment link per product when your store is ready. Empty = "coming soon".
  // Lemon Squeezy: Store > Products > Share > copy the checkout link.  Stripe: Payment Links > Create > copy link.
  checkout: {
    provider: "",             // "lemonsqueezy" or "stripe"
    links: { dev: "", arts: "", write: "", office: "", business: "", edu: "", analysis: "", science: "", core: "", bundle3: "" }
  },

  // How long the fake "preparing download" takes (seconds). Real builds are not published yet.
  preparingSeconds: 25,

  // Website address once it is live (used for share links). Example: "https://orion-ai.netlify.app"
  siteUrl: "https://orion-ai-bot.web.app",

  // FORMS (contact + Personalize). Easiest: make a free form at formspree.io and paste its ID
  // (the part after /f/ in https://formspree.io/f/abcdwxyz). Both forms then email you.
  // Or leave it empty and set orders.endpoint / contact.endpoint to your own URL (e.g. the Firebase template).
  // All empty = demo mode (saved in this browser only).
  forms: { formspreeId: "" },

  // "Claim your key" page (claim.html).
  // claimUrl empty = no key server (e.g. Firebase Hosting only): the page asks buyers to email their order number.
  // On Netlify with the licence functions: claimUrl: "/.netlify/functions/claim-licence".
  // demo: true shows a clearly-marked SAMPLE key instead (for previews only, never on the live site).
  licence: { claimUrl: "", demo: false },

  // Personalize (custom order) form. Leave endpoint empty = demo mode (saved in this browser only).
  orders: { endpoint: "", depositNote: "A small deposit is taken only after the owner accepts your request." },

  // Contact form. Leave empty = demo mode (saved in this browser only). email is shown on the page if set.
  contact: { email: "", endpoint: "" },

  // ---------- MANUAL SALES (no payment company needed) ----------
  // Buy button -> order saved in your Firebase database -> buyer gets a private order page -> you reply from admin.html.
  // FIREBASE: Firebase console > Project settings > General > Your apps > Web app > copy firebaseConfig here.
  // These values are public by design (they only name your project). Security comes from firestore.rules.
  // Empty apiKey = ordering is closed (Buy says "not open yet"), and the contact/Personalize forms use the forms setting above.
  firebase: {
    sdk: "13.4.0",
    apiKey: "AIzaSyD8tc1Fob1OeZxHevmR-RByKTzxfGb0UWw",
    authDomain: "orion-ai-bot.firebaseapp.com",
    projectId: "orion-ai-bot",
    appId: "1:708227801572:web:e5758636a96ae984ae27f1"
  },
  sales: {
    // The owner is set in the Firebase console (collection "admins", see SALES.md). No email goes in this file.
    sellerName: "",               // default name buyers see before paying (you can change it per order). Empty = not shown.
    // How buyers pay, by country. "IN" = India, "other" = every other country.
    // The note is the starting text for "How to pay" on the admin page. Type your real UPI ID / PayPal address per order
    // there, so it never sits in this public file. {name} {edition} {price} {order} {seller} are replaced.
    payMethods: {
      IN:    { name: "UPI",    note: "Pay {price} by UPI to: [type your UPI ID here]\nPut your order number {order} in the payment note." },
      other: { name: "PayPal", note: "Pay {price} by PayPal to: [type your PayPal email or link here]\nPut your order number {order} in the PayPal note." }
    },
    // Chat messages the admin page sends for you with one button.
    payMessage:
"Hi {name}, thanks for ordering {edition} ({price}).\n\n" +
"How to pay is in the box at the top of this page. Please put your order number {order} in the payment note.\n\n" +
"When you've paid, reply here and I'll send your licence key.",
    keyMessage:
"Payment received, thank you! Your licence key and the download button are now at the top of this page.\n\n" +
"Open ORION and paste the key where it asks for your licence key. One key works on one PC.\n" +
"If Windows shows \"Windows protected your PC\", click More info, then Run anyway. ORION is new, so Windows doesn't know it yet.\n\n" +
"Any problem? Just reply here."
  },

  // ORION Web chat
  chat: {
    apiUrl: "",          // paste your Cloudflare Worker URL here, e.g. "https://orion-chat.YOUR-NAME.workers.dev" (empty = demo replies)
    mockMode: false,     // true forces demo replies even when apiUrl is set
    freeDailyLimit: 20,  // shown on the page. The server template enforces its own DAILY_LIMIT too
    modelLabel: "Llama 3.1 8B via Groq (web preview)"
  }
};
