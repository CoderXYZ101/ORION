// ORION licence keys, made the same way as tools/make_licence.py and checked by orion/licence.py.
// key = "ORION-" + base32(payload(8 bytes) + Ed25519 signature(64 bytes)), in groups of 6.
// payload = format(1) edition(1) expiry-days-since-2025-01-01(2, 0 = never) serial(4), big-endian.
import crypto from "node:crypto";

const FORMAT_VERSION = 1;
const EDITION_PRO = 1;
const EPOCH = Date.UTC(2025, 0, 1);
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32(bytes) {
  let bits = 0, value = 0, out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

export function packPayload(serial, expiresDate = null) {
  const days = expiresDate ? Math.round((Date.UTC(expiresDate.getUTCFullYear(), expiresDate.getUTCMonth(),
    expiresDate.getUTCDate()) - EPOCH) / 86400000) : 0;
  if (!Number.isInteger(serial) || serial <= 0 || serial > 0xffffffff) throw new Error("bad serial");
  if (days < 0 || days > 0xffff) throw new Error("bad expiry");
  const buf = Buffer.alloc(8);
  buf.writeUInt8(FORMAT_VERSION, 0);
  buf.writeUInt8(EDITION_PRO, 1);
  buf.writeUInt16BE(days, 2);
  buf.writeUInt32BE(serial, 4);
  return buf;
}

export function formatKey(raw) {
  const s = base32(raw);
  return "ORION-" + s.match(/.{1,6}/g).join("-");
}

// privateKeyPem: the contents of tools/private/orion_signing_key.pem (kept in a secret env variable).
export function makeKey(privateKeyPem, serial, expiresDate = null) {
  const key = crypto.createPrivateKey(privateKeyPem);
  const payload = packPayload(serial, expiresDate);
  const sig = crypto.sign(null, payload, key);  // Ed25519 is deterministic: same serial, same key
  return formatKey(Buffer.concat([payload, sig]));
}

// One serial per order, so re-sending a webhook gives the same key.
export function serialForOrder(orderNumber) {
  const n = Number(orderNumber);
  if (!Number.isInteger(n) || n <= 0) throw new Error("bad order number");
  return 100000 + n;
}
