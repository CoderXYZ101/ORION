# Put the ORION website online (free)

The site is plain HTML/CSS/JS. There is nothing to build. Upload the **contents** of this
`orion_web` folder (index.html must be at the top level).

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

## Your own domain (optional)
Buy a domain (Namecheap, Cloudflare, Porkbun…), then add it in Netlify (**Domain management**) or
GitHub (**Settings > Pages > Custom domain**) and follow the DNS steps they show. HTTPS is free on both.

## Before you go live: edit `assets/config.js`
- `checkout.links`: paste a payment link per product from Lemon Squeezy or Stripe, and set `checkout.provider`.
- `release.baseUrl` + `release.sha256`: where the installers live, e.g. a GitHub Release
  (`https://github.com/YOU/orion/releases/download/v1.0.0/`). Upload files named like `ORION-Dev-Setup-1.0.0.exe`.
- `orders.endpoint` and `contact.endpoint`: a form service such as Formspree or Netlify Forms, so requests reach your email.
- `contact.email`: your support email.
- `chat.apiUrl` + `chat.mockMode: false`: only when a hosted model server exists.
- Fill in the `[brackets]` on privacy.html, terms.html and refunds.html, and have them checked.

## Payments: quick setup notes
- **Lemon Squeezy** (handles worldwide tax for you): create a store, add one product per edition plus Core and
  "Any 3 editions", then copy each product's checkout link. The bundle button sends the 3 picks as
  `checkout[custom][editions]`, so you'll see them on the order.
- **Stripe**: create a **Payment Link** per product. The bundle picks are sent as `client_reference_id`.
- Licence keys: Lemon Squeezy can generate them for you (turn on "License keys" on the product).
