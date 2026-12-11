// ORION Web chat - Netlify Function template.
// Lives at /api/chat. The browser sends {messages:[{role,content}]} and gets {reply}.
// Your model key stays here on the server (as an environment variable), never in the website.
//
// Netlify > Site configuration > Environment variables:
//   PROVIDER     groq | gemini | ollama            (default groq)
//   API_KEY      your key for that provider        (required)
//   MODEL        optional, e.g. llama-3.1-8b-instant / gemini-2.5-flash / gpt-oss:20b
//   DAILY_LIMIT  messages per visitor per day       (default 20)
//   ALLOW_ORIGIN optional, your site address, to block other sites from using your key
import { getStore } from "@netlify/blobs";

const PROVIDERS = {
  groq:   { url: "https://api.groq.com/openai/v1/chat/completions", model: "llama-3.1-8b-instant", kind: "openai" },
  gemini: { url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", model: "gemini-2.5-flash", kind: "openai" },
  ollama: { url: "https://ollama.com/api/chat", model: "gpt-oss:20b", kind: "ollama" }
};
const SYSTEM = "You are ORION Web, the free web preview of ORION, a private AI assistant for Windows that runs offline on the user's PC. " +
  "Answer briefly and kindly. You cannot control the user's computer from the website. For PC actions, suggest the ORION app.";

const cors = origin => ({ "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "POST, OPTIONS" });
const json = (obj, status = 200, origin = "*") => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });

export default async (req, context) => {
  const env = (k, d = "") => (globalThis.Netlify?.env?.get(k) ?? process.env[k] ?? d);
  const origin = env("ALLOW_ORIGIN") || "*";
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405, origin);
  if (origin !== "*" && req.headers.get("origin") && req.headers.get("origin") !== origin) return json({ error: "Not allowed" }, 403, origin);

  const p = PROVIDERS[env("PROVIDER", "groq")] || PROVIDERS.groq, key = env("API_KEY");
  if (!key) return json({ error: "Server has no API_KEY set" }, 500, origin);

  let body; try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400, origin); }
  const msgs = (Array.isArray(body.messages) ? body.messages : []).slice(-12)
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "No message" }, 400, origin);

  // Daily limit, counted on the server per visitor IP (stored in Netlify Blobs).
  const limit = parseInt(env("DAILY_LIMIT", "20"), 10);
  const day = new Date().toISOString().slice(0, 10);
  const ip = context.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  const store = getStore("orion-chat-limits");
  const k = `${day}/${ip}`;
  const used = parseInt((await store.get(k)) || "0", 10);
  if (used >= limit) return json({ error: "limit", reply: `You've used today's ${limit} free messages. Come back tomorrow, or get the ORION app for unlimited offline chat.` }, 429, origin);
  await store.set(k, String(used + 1));

  const model = env("MODEL") || p.model;
  const messages = [{ role: "system", content: SYSTEM }, ...msgs];
  try {
    const r = await fetch(p.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(p.kind === "ollama" ? { model, messages, stream: false } : { model, messages, max_tokens: 600, temperature: 0.6 })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: "Model service error " + r.status }, 502, origin);
    const reply = p.kind === "ollama" ? j.message?.content : j.choices?.[0]?.message?.content;
    return json({ reply: (reply || "").trim() || "No reply.", left: Math.max(0, limit - used - 1) }, 200, origin);
  } catch {
    return json({ error: "Could not reach the model service" }, 502, origin);
  }
};

export const config = { path: "/api/chat" };
