// Lemon Squeezy -> ORION Pro key. Netlify Function (Node 18+).
//
// Environment variables (Netlify > Site settings > Environment variables, never in the repo):
//   LEMONSQUEEZY_WEBHOOK_SECRET  the signing secret you typed when creating the webhook
//   ORION_SIGNING_KEY            the full text of tools/private/orion_signing_key.pem
//   ORION_PRODUCT_IDS            optional: comma-separated Lemon Squeezy product ids that unlock Pro
//   RESEND_API_KEY, MAIL_FROM    optional: email the key to the buyer with Resend (resend.com)
//
// Lemon Squeezy: Settings > Webhooks > add https://<site>/.netlify/functions/lemonsqueezy-webhook,
// tick "order_created", and set the same signing secret.
import crypto from "node:crypto";
import { makeKey, serialForOrder } from "./lib/orion-licence.mjs";

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json" },
});

export function validSignature(rawBody, signature, secret) {
  if (!signature || !secret) return false;
  const digest = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(digest, "utf8"), b = Buffer.from(String(signature), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function keyForOrder(order, env) {
  const a = order?.data?.attributes || {};
  if (order?.data?.type !== "orders") return { error: "not an order" };
  if (a.status !== "paid") return { error: `order status is ${a.status}` };
  if (a.refunded) return { error: "order was refunded" };
  const allowed = (env.ORION_PRODUCT_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const product = String(a.first_order_item?.product_id ?? "");
  if (allowed.length && !allowed.includes(product)) return { error: "not an ORION Pro product" };
  const serial = serialForOrder(a.order_number);
  return { serial, email: a.user_email, name: a.user_name, key: makeKey(env.ORION_SIGNING_KEY, serial) };
}

async function sendEmail(env, to, name, key) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !to) return false;
  const text = `Hi ${name || "there"},\n\nThanks for buying ORION Pro. Your licence key:\n\n${key}\n\n` +
    "In ORION, open Settings > Licence, paste the key and press Activate. It works offline.\n" +
    "Keep this email: the key is yours to reuse if you reinstall.\n";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject: "Your ORION Pro licence key", text }),
  });
  return r.ok;
}

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "POST only" });
  const env = process.env;
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-signature"), env.LEMONSQUEEZY_WEBHOOK_SECRET)) {
    return json(401, { error: "bad signature" });
  }
  if (req.headers.get("x-event-name") !== "order_created") return json(200, { ignored: true });
  let order;
  try {
    order = JSON.parse(raw);
  } catch {
    return json(400, { error: "bad JSON" });
  }
  const out = keyForOrder(order, env);
  if (out.error) return json(200, { ignored: out.error });
  const mailed = await sendEmail(env, out.email, out.name, out.key).catch(() => false);
  // The key is not logged or returned here: Lemon Squeezy only needs a 200.
  console.log(`ORION licence #${out.serial} issued, emailed: ${mailed}`);
  return json(200, { ok: true, serial: out.serial, emailed: mailed });
};
