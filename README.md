# ORION website (first version)

Plain HTML/CSS/JS. No build step.

## Open it
Double-click `index.html`, or run a tiny local server in this folder:

    python -m http.server 8080

then open http://localhost:8080

## Pages
- `index.html`    landing page (orb, aurora, dark/light, low-motion switch)
- `download.html` download hub, Check my PC, Personalize form, waiting room with 3 mini games
- `chat.html`     ORION Web chat (demo replies until a server is set)
- `byok.html`     how to get your own Groq / Gemini key
- `faq.html`      FAQ + contact form (demo mode until `contact.endpoint` is set)
- `privacy.html`, `terms.html`, `refunds.html`  DRAFT legal templates: fill the [brackets] and get them checked before selling

## Put it online
See `DEPLOY.md` (Netlify Drop or GitHub Pages, free).

## Change things
Everything editable is in `assets/config.js`: prices, editions, download sizes,
specs, model packs, release/installer links, checkout links, chat API URL, mock mode, daily free limit, order form endpoint.

## Placeholders (not built yet)
- Buy / checkout buttons (payments)
- Licence keys
- Real installer files (download shows the waiting room only)
- Order form + contact form servers (saved in the browser in demo mode)
- Screenshots on the home page (placeholder frames)
- All HUD readouts on the home page are demo numbers
- Hosted chat model (set `chat.apiUrl`, expects POST {messages} and returns {reply})

## Extra files
- `version.json`: update feed for the ORION desktop app. How to publish an update: end of `DEPLOY.md`.
- `sitemap.xml`, `robots.txt`, `assets/og.png`: SEO and share preview. Run `tools/set-domain.mjs` after deploy.
- `netlify/`, `netlify.toml`, `package.json`, `server/`: optional chat and form servers. See `server/README.md`.

