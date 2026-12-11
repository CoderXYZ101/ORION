# Put the ORION website online (free)

The site is plain HTML/CSS/JS. There is nothing to build. Upload the **contents** of this
`orion_web` folder (index.html must be at the top level).

> **Want the live chat?** Use Firebase Hosting (Option D) or Netlify from GitHub (Option C). Drop and GitHub Pages only serve static
> files, so the chat stays in demo mode there. Everything else works on all three.

## Option A: Netlify Drop (fastest, 2 minutes)
1. Go to https://app.netlify.com/drop and sign up (free).
2. Drag the `orion_web` folder onto the page.
3. You get a link like `https://something.netlify.app`. Under **Site configuration > Change site name** you can rename it.
4. To update later: open the site in Netlify > **Deploys** > drag the folder again.

## Option B: GitHub Pages
1. Make a new **public** repository on GitHub, e.g. `orion-site`.
2. **Add file > Upload files**, drag everything inside `orion_web`, then **Commit**.
3. Repository **Settings > Pages**: Source = **Deploy from a branch**, Branch = `main`, folder `/ (root)`, **Save**.
4. After a minute the site is at `https://YOUR-NAME.github.io/orion-site/`.

## Option C: Netlify from GitHub (needed for the live chat)
1. The site is already in the GitHub repository `CoderXYZ101/ORION`.
2. Netlify > **Add new project > Import from Git** > pick the repo. Leave the base directory empty.
   `netlify.toml` already tells Netlify the rest. Deploy.
3. Set up the chat (5 minutes): see `server/README.md`.

## Option D: Firebase Hosting (what the repo is set up for)
1. `npm i -g firebase-tools`, `firebase login`, then in the repo folder `firebase use --add`.
2. `firebase deploy --only hosting` puts the site online at `https://YOUR-PROJECT.web.app`.
   Everything works as a static site: chat uses demo replies, forms use demo mode (or Formspree),
   and the Claim key page asks buyers to email their order number until a key server exists.
3. For the live chat and form inbox, follow the Firebase part of `server/README.md` and run `firebase deploy`.

## After you have the address (all options)
Run once: `node tools/set-domain.mjs https://your-site.netlify.app`, then deploy again.
It fills the `YOUR-DOMAIN` placeholders in the SEO tags, `sitemap.xml` and `robots.txt`.
Then add the site in Google Search Console and submit `sitemap.xml`.

## Your own domain (optional)
Buy a domain (Namecheap, Cloudflare, Porkbun…), then add it in Netlify (**Domain management**) or
GitHub (**Settings > Pages > Custom domain**) and follow the DNS steps they show. HTTPS is free on both.

## Before you go live: edit `assets/config.js`
- `checkout.links`: paste a payment link per product from Lemon Squeezy or Stripe, and set `checkout.provider`.
- `release.baseUrl` + `release.sha256`: where the installers live, e.g. a GitHub Release
  (`https://github.com/YOU/orion/releases/download/v1.0.0/`). Upload files named like `ORION-Dev-Setup-1.0.0.exe`.
- `forms.formspreeId`: make a free form at https://formspree.io, copy the ID after `/f/`, paste it. Contact
  and Personalize requests then arrive in your email (free plan: 50 a month). Or use the Firebase `form`
  function URL in `orders.endpoint` / `contact.endpoint` (see `server/README.md`).
- `contact.email`: your support email.
- `chat.apiUrl` + `chat.mockMode: false`: after the chat server is set up (`server/README.md`).
- `version.json`: the desktop app's update check (see "Publish an app update" below).
- Fill in the `[brackets]` on privacy.html, terms.html and refunds.html, and have them checked.

## Payments: quick setup notes
- **Lemon Squeezy** (handles worldwide tax for you): create a store, add one product per edition plus Core and
  "Any 3 editions", then copy each product's checkout link. The bundle button sends the 3 picks as
  `checkout[custom][editions]`, so you'll see them on the order.
- **Stripe**: create a **Payment Link** per product. The bundle picks are sent as `client_reference_id`.
- Licence keys: Lemon Squeezy can generate them for you (turn on "License keys" on the product).

## Licence keys for ORION Pro (Lemon Squeezy + Netlify)
The key functions are already in `netlify/functions/` (`lemonsqueezy-webhook.mjs`, `claim-licence.mjs`,
`lib/orion-licence.mjs`). They need the site on **Netlify** (Option C); Firebase Hosting can't run them.
- Full setup, environment variables and Lemon Squeezy webhook steps: `orion_v1/server/README.md` in the app folder.
- **The signing key goes ONLY into the secret Netlify setting `ORION_SIGNING_KEY`.** Never put the .pem file
  or its text in this repo, in `config.js`, or anywhere in the site. If it leaks, anyone can make Pro keys.
- Buyers get their key on `claim.html` (order number + email). In Lemon Squeezy, set the product's
  thank-you / confirmation link to `https://YOUR-SITE/claim.html`.
- In `assets/config.js` set `licence.claimUrl: "/.netlify/functions/claim-licence"` once the functions run.
  Keep `licence.demo: false` on the live site (true only shows a sample key for previews).

## Publish an app update
The ORION app checks `https://YOUR-SITE/version.json`. The sample in this folder says 1.0.0, so nobody is offered an update yet.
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

