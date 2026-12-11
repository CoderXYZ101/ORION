// Run once after you know your site address:
//   node tools/set-domain.mjs https://your-site.netlify.app
// It puts your address into the SEO tags, sitemap.xml, robots.txt and config.js (siteUrl).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let url = (process.argv[2] || "").trim().replace(/\/+$/, "");
if (!/^https:\/\/[^\s"'<>]+$/.test(url)) { console.error("Usage: node tools/set-domain.mjs https://your-site.example"); process.exit(1); }
const files = [...readdirSync(root).filter(f => f.endsWith(".html")), "sitemap.xml", "robots.txt"];
let n = 0;
for (const f of files) { const p = join(root, f), s = readFileSync(p, "utf8"); const t = s.replaceAll("https://YOUR-DOMAIN", url); if (t !== s) { writeFileSync(p, t); n++; } }
const cp = join(root, "assets/config.js"), c = readFileSync(cp, "utf8");
writeFileSync(cp, c.replace(/siteUrl:\s*"[^"]*"/, `siteUrl: "${url}"`));
console.log(`Done: ${n} files now use ${url}. Remember to deploy again.`);
