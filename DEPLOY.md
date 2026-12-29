# Owner guide: run, deploy and finish the ORION website

This guide is for whoever runs the site. Visitors should read [README.md](README.md) instead.

## Status
> **Selling by hand (no payment company yet)?** See [SALES.md](SALES.md): Buy popup, owner-only orders page, ready-made emails, keys from your PC.

| Done | Needs your accounts or content |
|---|---|
| All pages, HUD home with live device data, 10 real app screenshots | Payment links (Lemon Squeezy or Stripe) in `config.js` |
| Download hub, bundle picker, waiting room, save-location step | Pro licence keys: Netlify + `ORION_SIGNING_KEY` secret (see below) |
| Real installer (GitHub Release `v1.0.1`) and `version.json` | Formspree ID for the contact and Personalize forms |
| Claim your key page, 404 page, SEO tags, sitemap | A model key for the live web chat (Groq, Gemini or Ollama Cloud) |
| Server templates for chat, forms and licence keys | Your domain (then run `tools/set-domain.mjs`) |
| | The `[brackets]` in privacy, terms and refunds, checked by someone qualified |

## 1. Firebase Hosting (what this repo is set up for)
Free plan, no card. Works as a static site: the chat gives demo replies, the forms use demo mode
until you add a Formspree ID, and the Claim key page asks buyers to email their order number.

1. Create a project at https://console.firebase.google.com (**Create a project**, Analytics off). Note the project ID.
2. Get the Firebase tool. Either:
   - download the **Windows standalone binary** from https://firebase.google.com/docs/cli
     (no Node needed, and you can keep it on any drive), then double-click it, or
   - if you have Node.js, run `npm i -g firebase-tools`.
3. `firebase login` and allow access in the browser.
4. `cd /d "G:\path\to\this\folder"` (the folder with `index.html` and `firebase.json`).
5. `firebase use --add`, pick your project, and type the alias `default`.
6. `firebase deploy --only hosting`. The **Hosting URL** it prints (`https://YOUR-ID.web.app`) is your live site.
7. To update the site later, change the files and run step 6 again.

Don't put installers on Firebase Hosting. The free plan allows about 360 MB of downloads a day.
Use GitHub Releases instead (see "Publish an app update").

## 2. Netlify (needed for live chat and automatic licence keys)
Netlify > **Add new project > Import from Git** > pick this repo, leave the base directory empty, then **Deploy**.
`netlify.toml` does the rest. Chat setup: [server/README.md](server/README.md).
For a quick static copy, drag the folder onto https://app.netlify.com/drop instead.

## 3. GitHub Pages (static only)
Repo **Settings > Pages**: Source **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.

## After the first deploy
- Fill in your address: run `node tools/set-domain.mjs https://YOUR-ID.web.app`, or use find and replace
  in an editor (`https://YOUR-DOMAIN` becomes your address). Then deploy again.
- Add the site to Google Search Console and submit `sitemap.xml`.
- Own domain (optional): buy one, then add it in Firebase (**Hosting > Add custom domain**) or Netlify, and follow the DNS steps they show.

## Settings in `assets/config.js`
- `release`: the installer link, size and SHA-256. These are already set for ORION 1.0.1 (`ORION-Setup.exe`, 176,648,977 bytes, SHA-256 `411bcc4f…fdb00a8`). One file (`ORION-Setup.exe`) covers every edition. Set `release.editionUrl` to your Worker's `/dl/` address to give each edition its own file name, which preselects it in setup (see `worker/README.md`).
- `checkout.provider` + `checkout.links`: one payment link per product. If a link is empty, its Buy button says "coming soon".
- `forms.formspreeId`: make a free form at https://formspree.io and paste the ID after `/f/`.
  Contact and Personalize messages then reach your email.
- `contact.email`: your support email, shown on the FAQ page.
- `chat.apiUrl` + `chat.mockMode: false`: set these after the chat server is running.
- `licence.claimUrl`: `/.netlify/functions/claim-licence` once the licence functions run on Netlify. Keep `licence.demo: false`.

## Payments: quick setup notes
To sell by hand first, leave `checkout.links` empty: Buy then opens the order popup (see SALES.md). Once you paste a checkout link for an edition, Buy goes straight to that checkout instead.

- **Lemon Squeezy** (handles worldwide tax for you): create a store, add one product per edition plus Core and
  "Any 3 editions", then copy each product's checkout link. The bundle button sends the 3 picks as
  `checkout[custom][editions]`, so you'll see them on the order.
- **Stripe**: create a **Payment Link** per product. The bundle picks are sent as `client_reference_id`.
- Licence keys: Lemon Squeezy can generate them for you (turn on "License keys" on the product).

## Licence keys for ORION Pro (Lemon Squeezy + Netlify)
The key functions are already in `netlify/functions/` (`lemonsqueezy-webhook.mjs`, `claim-licence.mjs`,
`lib/orion-licence.mjs`). They need the site on **Netlify** (option 2 below); Firebase Hosting can't run them.
- Full setup, environment variables and Lemon Squeezy webhook steps: `orion_v1/server/README.md` in the app folder.
- **The signing key goes ONLY into the secret Netlify setting `ORION_SIGNING_KEY`.** Never put the .pem file
  or its text in this repo, in `config.js`, or anywhere in the site. If it leaks, anyone can make Pro keys.
- Buyers get their key on `claim.html` (order number + email). In Lemon Squeezy, set the product's
  thank-you / confirmation link to `https://YOUR-SITE/claim.html`.
- In `assets/config.js` set `licence.claimUrl: "/.netlify/functions/claim-licence"` once the functions run.
  Keep `licence.demo: false` on the live site (true only shows a sample key for previews).

## Publish an app update
The ORION app checks `https://raw.githubusercontent.com/CoderXYZ101/ORION/main/version.json`, so a change goes live as soon as it is merged into main: **publish the GitHub Release first, then merge**. It currently describes ORION 1.0.1 (a normal release, not a pre-release), so apps on 1.0.0 and older are offered the update.
1. Build the new installer, e.g. `ORION-Setup.exe` for version 1.0.1.
2. GitHub repo > **Releases > Draft a new release**, tag `v1.0.1`, attach the .exe, **Publish**.
   Right-click the attached file > copy link. That is `installer_url` (must start with https).
3. Get its fingerprint and size in PowerShell:
   `Get-FileHash .\ORION-Setup.exe -Algorithm SHA256` (copy the Hash, lower case is fine) and
   `(Get-Item .\ORION-Setup.exe).Length`.
4. Edit `version.json`:
   ```json
   {"version":"1.0.1","date":"2026-12-20",
    "installer_url":"https://github.com/CoderXYZ101/ORION/releases/download/v1.0.1/ORION-Setup.exe",
    "sha256":"<64 hex characters from step 3>","size":52290854,
    "notes":["What changed, line 1","Line 2"]}
   ```
   Rules: `version` looks like 1.0.1, `sha256` is required, keep the file under 64 KB.
5. Deploy the site again. Apps see the update on their next check. If the hash is wrong, the app refuses
   the download, so double-check step 3.
Full details for the app side: `orion_v1/docs/UPDATES.md`.

