// ORION Web - Firebase template (Cloud Functions 2nd gen). Needs the Blaze plan (pay as you go; small sites usually stay in the free amount).
// Gives two URLs: chat (for chat.apiUrl) and form (for orders.endpoint / contact.endpoint).
// Set the key once:  firebase functions:secrets:set API_KEY
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret, defineString } = require("firebase-functions/params");
const admin = require("firebase-admin");
admin.initializeApp();
const db = admin.firestore();

const API_KEY = defineSecret("API_KEY");
const PROVIDER = defineString("PROVIDER", { default: "groq" });   // groq | gemini | ollama
const MODEL = defineString("MODEL", { default: "" });
const DAILY_LIMIT = defineString("DAILY_LIMIT", { default: "20" });

const PROVIDERS = {
  groq:   { url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.1-8b-instant", kind: "openai" },
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-2.5-flash", kind: "openai" },
  ollama: { url: "https://ollama.com/api/chat", model: "gpt-oss:20b", kind: "ollama" }
};
const SYSTEM = "You are ORION Web, the free web preview of ORION, a private AI assistant for Windows that runs offline on the user's PC. Answer briefly and kindly. You cannot control the user's computer from the website.";

exports.chat = onRequest({ cors: true, secrets: [API_KEY], maxInstances: 5 }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const msgs = (Array.isArray(req.body?.messages) ? req.body.messages : []).slice(-12)
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!msgs.length) return res.status(400).json({ error: "No message" });

  // Daily limit per visitor IP, counted in Firestore inside a transaction.
  const limit = parseInt(DAILY_LIMIT.value(), 10) || 20;
  const ip = (req.headers["x-forwarded-for"] || req.ip || "unknown").toString().split(",")[0].trim();
  const ref = db.collection("chatLimits").doc(new Date().toISOString().slice(0, 10) + "_" + ip.replace(/[^\w.:-]/g, ""));
  const used = await db.runTransaction(async t => { const s = await t.get(ref); const n = (s.exists ? s.data().n : 0); if (n < limit) t.set(ref, { n: n + 1 }); return n; });
  if (used >= limit) return res.status(429).json({ error: "limit", reply: `You've used today's ${limit} free messages. Come back tomorrow, or get the ORION app.` });

  const p = PROVIDERS[PROVIDER.value()] || PROVIDERS.groq, model = MODEL.value() || p.model;
  const messages = [{ role: "system", content: SYSTEM }, ...msgs];
  try {
    const r = await fetch(p.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY.value()}` },
      body: JSON.stringify(p.kind === "ollama" ? { model, messages, stream: false } : { model, messages, max_tokens: 600 }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return res.status(502).json({ error: "Model service error " + r.status });
    res.json({ reply: ((p.kind === "ollama" ? j.message?.content : j.choices?.[0]?.message?.content) || "No reply.").trim(), left: limit - used - 1 });
  } catch { res.status(502).json({ error: "Could not reach the model service" }); }
});

// Contact + Personalize forms: saved to Firestore collection "messages". Read them in the Firebase console.
exports.form = onRequest({ cors: true, maxInstances: 3 }, async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const b = req.body || {}; if (b.website) return res.json({ ok: true });            // honeypot
  const clean = {}; for (const [k, v] of Object.entries(b).slice(0, 20)) clean[String(k).slice(0, 40)] = String(v).slice(0, 4000);
  clean.receivedAt = admin.firestore.FieldValue.serverTimestamp();
  await db.collection("messages").add(clean);
  res.json({ ok: true });
});
