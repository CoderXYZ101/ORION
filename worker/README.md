# ORION Web chat on Cloudflare Workers (free, no card)

The website stays on Firebase. Only the chat goes through this small Worker, which holds the
Groq key as an **encrypted Cloudflare secret**. The key is never in the repo, never in the site,
and never sent to visitors. A `.env` file would not help here: a static site has no server to
read it, and anything in the site's files can be read by anyone.

What it does: takes `POST {messages}`, adds a short ORION system prompt, asks Groq, and returns `{reply}`.
It only answers your own site (`ALLOWED_ORIGINS`), caps message length, and allows `DAILY_LIMIT`
messages per visitor per day.

## Steps (Windows, about 10 minutes)
1. **Groq key:** go to https://console.groq.com/keys, sign in, click **Create API Key**, and copy it
   (it starts with `gsk_`). Keep the tab open, because Groq shows it only once.
2. **Cloudflare account:** sign up free at https://dash.cloudflare.com/sign-up.
3. **Node.js:** if `node -v` in a terminal shows nothing, install the LTS version from https://nodejs.org.
4. Open a terminal in this repo's `worker` folder, then:
   ```
   npx wrangler login
   ```
   Allow access in the browser.
5. Edit `wrangler.toml`: set `ALLOWED_ORIGINS` to your live site, e.g.
   `https://orion-site.web.app,https://orion-site.firebaseapp.com`.
6. Add the key as a secret (paste it when asked; it isn't shown):
   ```
   npx wrangler secret put GROQ_API_KEY
   ```
7. Optional real daily limit: run `npx wrangler kv namespace create LIMITS`, paste the printed id
   into `wrangler.toml`, and remove the `#` from those 3 lines.
8. Deploy:
   ```
   npx wrangler deploy
   ```
   It prints a URL like `https://orion-chat.YOUR-NAME.workers.dev`.
9. In `assets/config.js`, set `chat.apiUrl` to that URL. Then run `firebase deploy --only hosting`
   from the repo folder.

## Edition downloads (same Worker, nothing extra to set up)
The Worker also serves `https://orion-chat.YOUR-NAME.workers.dev/dl/<edition>`, for example `/dl/dev`.
It streams the one `ORION-Setup.exe` from your GitHub Release but names it `ORION-Setup-dev.exe`,
so setup preselects that edition. You upload the installer only once.
Editions: `general`, `dev`, `arts`, `write`, `office`, `business`, `edu`, `analysis`, `science`. `/dl/core` gives plain `ORION-Setup.exe`.
- Turn it on: in `assets/config.js`, set `release.editionUrl` to `https://orion-chat.YOUR-NAME.workers.dev/dl/`, then redeploy the site.
- New release tag later: change `RELEASE_ASSET_URL` in `wrangler.toml`, then `npx wrangler deploy`.
- Cloudflare's free plan allows 100,000 requests a day and does not charge for bandwidth.

## Change things later
- Another model: change `MODEL` in `wrangler.toml` (see https://console.groq.com/docs/models), then `npx wrangler deploy`.
- New key: run `npx wrangler secret put GROQ_API_KEY` again.
- See errors live: `npx wrangler tail`.
- Turn the chat off: set `chat.apiUrl` back to `""` and redeploy the site.
