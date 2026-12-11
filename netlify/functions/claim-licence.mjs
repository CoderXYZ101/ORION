// Thank-you page helper: the buyer enters their order number and email, and gets their key back.
// It asks Lemon Squeezy for the order, so nothing is stored on the server.
//
// Environment variables: ORION_SIGNING_KEY, LEMONSQUEEZY_API_KEY (Settings > API in Lemon Squeezy),
// optional ORION_PRODUCT_IDS (same as the webhook).
// POST /.netlify/functions/claim-licence  {"order": "1234", "email": "buyer@example.com"}
import { keyForOrder } from "./lemonsqueezy-webhook.mjs";

const json = (status, body) => new Response(JSON.stringify(body), {
  status, headers: { "content-type": "application/json", "cache-control": "no-store" },
});

export default async (req) => {
  if (req.method !== "POST") return json(405, { error: "POST only" });
  const env = process.env;
  let body;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Send your order number and email." });
  }
  const orderNumber = String(body.order || "").replace(/[^0-9]/g, "");
  const email = String(body.email || "").trim().toLowerCase();
  if (!orderNumber || !email.includes("@")) return json(400, { error: "Send your order number and email." });
  const url = `https://api.lemonsqueezy.com/v1/orders?filter[user_email]=${encodeURIComponent(email)}`;
  const r = await fetch(url, {
    headers: { authorization: `Bearer ${env.LEMONSQUEEZY_API_KEY}`, accept: "application/vnd.api+json" },
  });
  if (!r.ok) return json(502, { error: "Couldn't reach the shop. Try again in a minute." });
  const list = await r.json();
  const match = (list.data || []).find((o) => String(o.attributes?.order_number) === orderNumber &&
    String(o.attributes?.user_email || "").toLowerCase() === email);
  // Same answer for "no such order" and "wrong email", so nobody can probe orders.
  if (!match) return json(404, { error: "No paid ORION order found for that number and email." });
  const out = keyForOrder({ data: match }, env);
  if (out.error) return json(404, { error: "No paid ORION order found for that number and email." });
  return json(200, { key: out.key, serial: out.serial });
};
