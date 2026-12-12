// ORION Web chat - Cloudflare Worker.
// The website sends POST {messages:[{role,content}]} and gets {reply}.
// It also serves edition downloads at GET /dl/<edition> (see below).
// The Groq key lives ONLY as an encrypted Cloudflare secret (wrangler secret put GROQ_API_KEY).
// It is never in this repo, in the website, or in the visitor's browser.

const SYSTEM = "You are ORION Web, the free web preview of ORION, a private AI assistant for Windows " +
  "that runs offline on the user's own PC with small local models (through Ollama). " +
  "Be brief, friendly and clear. You cannot see or control the visitor's computer from the website; " +
  "for PC actions (cleaning, opening apps, code, memory, voice) suggest the ORION app from the Download page. " +
  "Never ask for passwords or keys. If you are not sure, say so.";

const MAX_MESSAGES = 12;      // conversation turns sent to the model
const MAX_CHARS = 1500;       // per message
const MAX_TOKENS = 500;       // reply length

const memCounts = new Map();  // fallback counter when no KV is bound (per Worker instance, resets often)

function corsHeaders(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const ok = origin && (allowed.includes(origin) || allowed.includes("*"));
  return {
    ok,
    headers: {
      "Access-Control-Allow-Origin": ok ? origin : (allowed[0] || "null"),
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin",
    },
  };
}

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers } });

async function countToday(env, ip) {
  const key = new Date().toISOString().slice(0, 10) + ":" + ip;
  if (env.LIMITS) {
    const n = parseInt((await env.LIMITS.get(key)) || "0", 10);
    return { n, bump: () => env.LIMITS.put(key, String(n + 1), { expirationTtl: 60 * 60 * 26 }) };
  }
  const n = memCounts.get(key) || 0;
  return { n, bump: async () => { memCounts.set(key, n + 1); if (memCounts.size > 5000) memCounts.clear(); } };
}

// ---- Edition downloads: GET /dl/<edition> ----
// Streams the ONE installer from the GitHub Release, but names the file ORION-Setup-<edition>.exe,
// so setup preselects that edition. The owner uploads the installer only once.
const EDITIONS = new Set(["general", "dev", "arts", "write", "office", "business", "edu", "analysis", "science"]);
const DEFAULT_ASSET = "https://github.com/CoderXYZ101/ORION/releases/download/v1.0.0-alpha.1/ORION-Setup.exe";

async function download(request, env, slug) {
  const name = slug === "" || slug === "core" ? "ORION-Setup.exe" : (EDITIONS.has(slug) ? `ORION-Setup-${slug}.exe` : null);
  if (!name) return new Response("Unknown edition", { status: 404 });
  const fwd = new Headers();
  const range = request.headers.get("Range");
  if (range) fwd.set("Range", range);                       // lets browsers resume a broken download
  const up = await fetch(env.RELEASE_ASSET_URL || DEFAULT_ASSET, {
    method: request.method === "HEAD" ? "HEAD" : "GET", headers: fwd, redirect: "follow",
    cf: { cacheEverything: true, cacheTtl: 3600 },
  });
  if (!up.ok && up.status !== 206) return new Response("The installer could not be fetched right now. Try again in a minute.", { status: 502 });
  const h = new Headers();
  for (const k of ["Content-Length", "Content-Range", "Accept-Ranges", "ETag", "Last-Modified"]) { const v = up.headers.get(k); if (v) h.set(k, v); }
  h.set("Content-Type", "application/vnd.microsoft.portable-executable");
  h.set("Content-Disposition", `attachment; filename="${name}"`);
  h.set("Cache-Control", "public, max-age=300");
  h.set("Access-Control-Allow-Origin", "*");                // the download page can show progress and save where you choose
  h.set("Access-Control-Expose-Headers", "Content-Length, Content-Disposition");
  h.set("X-Content-Type-Options", "nosniff");
  return new Response(request.method === "HEAD" ? null : up.body, { status: up.status, headers: h });
}

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === "/dl" || path.startsWith("/dl/")) {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Use GET", { status: 405 });
      return download(request, env, path.replace(/^\/dl\/?/, "").replace(/\.exe$/i, "").toLowerCase());
    }
    const origin = request.headers.get("Origin") || "";
    const { ok, headers } = corsHeaders(origin, env);

    if (request.method === "OPTIONS") return new Response(null, { status: ok ? 204 : 403, headers });
    if (request.method !== "POST") return json({ error: "Use POST" }, 405, headers);
    if (!ok) return json({ error: "This site is not allowed to use the chat." }, 403, headers);
    if (!env.GROQ_API_KEY) return json({ error: "Chat is not set up yet (missing GROQ_API_KEY)." }, 500, headers);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Bad request" }, 400, headers); }
    const msgs = (Array.isArray(body?.messages) ? body.messages : [])
      .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-MAX_MESSAGES)
      .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
    if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "Send a message first." }, 400, headers);

    const limit = parseInt(env.DAILY_LIMIT || "20", 10);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const { n, bump } = await countToday(env, ip);
    if (n >= limit) {
      return json({ error: "limit", reply: `You've used today's ${limit} free messages. Come back tomorrow, or get the ORION app for unlimited offline chat.` }, 429, headers);
    }
    ctx.waitUntil(bump());

    try {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.GROQ_API_KEY}` },
        body: JSON.stringify({
          model: env.MODEL || "llama-3.1-8b-instant",
          messages: [{ role: "system", content: SYSTEM }, ...msgs],
          max_tokens: MAX_TOKENS,
          temperature: 0.6,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        console.log("Groq error", r.status, JSON.stringify(j).slice(0, 300));
        const msg = r.status === 429 ? "The model is busy right now. Try again in a minute." : "The model service had a problem. Try again later.";
        return json({ error: msg }, 502, headers);
      }
      const reply = (j.choices?.[0]?.message?.content || "").trim() || "No reply.";
      return json({ reply, left: Math.max(0, limit - n - 1) }, 200, headers);
    } catch (e) {
      return json({ error: "Could not reach the model service." }, 502, headers);
    }
  },
};
