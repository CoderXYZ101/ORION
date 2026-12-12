/* ===========================================================
   ORION website settings. Edit THIS file to change prices,
   editions, download sizes and the web chat backend.
   Nothing here is secret: never put API keys in this file.
   =========================================================== */
window.ORION_CONFIG = {
  currency: "USD",
  symbol: "$",

  // Bundle + Core pricing (placeholders, edit freely)
  core: { price: 399, salePrice: 299, saleOn: true },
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
  // (e.g. a GitHub Release: "https://github.com/YOU/orion/releases/download/v1.0.0/").
  release: {
    version: "1.0.0-alpha.1",
    date: "2026-12-12",
    // Installer hosted as a GitHub Release asset (free, no bandwidth limit, too big for git and Firebase's free daily quota).
    baseUrl: "https://github.com/CoderXYZ101/ORION/releases/download/v1.0.0-alpha.1/",
    fileName: id => "ORION-Setup.exe",   // one installer for every edition; the licence key unlocks Pro
    sizeMB: 134.4,                        // real installer size (overrides the per-edition estimate)
    sha256: "17c9c17b3f4b899572a2efac77804d2987ff4d1ae43206e76cfdc35de5ec8f92",  // one hash, or { free: "...", dev: "..." }
    testBuild: true                       // shows a "test build" note in the download window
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
  siteUrl: "",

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

  // ORION Web chat
  chat: {
    apiUrl: "",          // paste your Cloudflare Worker URL here, e.g. "https://orion-chat.YOUR-NAME.workers.dev" (empty = demo replies)
    mockMode: false,     // true forces demo replies even when apiUrl is set
    freeDailyLimit: 20,  // shown on the page. The server template enforces its own DAILY_LIMIT too
    modelLabel: "Llama 3.1 8B via Groq (web preview)"
  }
};
