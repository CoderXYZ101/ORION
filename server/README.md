# ORION server templates: web chat, forms and licence keys

The website never holds an AI key. The browser talks to a tiny server function, and only that
function knows the key. It also counts messages per visitor per day, so nobody can use up your
key (the limit on the web page alone could be bypassed).

The browser sends `POST {messages:[{role, content}]}` and gets back `{reply}`.
When the daily limit is reached it gets status 429 and a friendly `reply`.

Providers: `groq` (free tier, fast), `gemini` (free tier), `ollama` (Ollama Cloud, needs an ollama.com key).

## Netlify (free, no card needed)
File: `netlify/functions/chat.mjs`. It runs at `/api/chat` and stores counts in Netlify Blobs.
1. Deploy with **Netlify** (section 2 in `DEPLOY.md`).
2. Netlify > **Site configuration > Environment variables**, add:
   - `PROVIDER` = `groq` (or `gemini` / `ollama`)
   - `API_KEY` = your key for that provider (mark it as a secret)
   - optional: `MODEL`, `DAILY_LIMIT` (default 20), `ALLOW_ORIGIN` (your site address, so only your site can use it)
3. In `assets/config.js` set `chat.apiUrl: "/api/chat"` and `chat.mockMode: false`. Push. Done.

## Firebase (you already host the site on Firebase Hosting)
Folder: `server/firebase/functions`. The site's `firebase.json` is static-only by default, so `firebase deploy`
works before any functions exist. To turn the functions on, add these to `firebase.json`:
```json
"functions": { "source": "server/firebase/functions" },
```
at the top level, and inside `"hosting"`:
```json
"rewrites": [
  { "source": "/api/chat", "function": { "functionId": "chat" } },
  { "source": "/api/form", "function": { "functionId": "form" } }
]
```
Functions need the **Blaze** plan (card on file; small sites usually stay inside the free amount).
1. Install the tools once: `npm i -g firebase-tools`, then `firebase login`.
2. In the repo folder: `firebase use --add` and pick your project.
3. `cd server/firebase/functions && npm install && cd ../../..`
4. `firebase functions:secrets:set API_KEY` and paste your Groq / Gemini / Ollama key.
5. Optional: create `server/firebase/functions/.env` with `PROVIDER=groq`, `DAILY_LIMIT=20`, `MODEL=...`
6. Firebase console > **Firestore Database > Create database** (it stores the daily counts and form messages).
7. `firebase deploy` (site + functions).
8. In `assets/config.js`: `chat.apiUrl: "/api/chat"`, `chat.mockMode: false`. For forms without Formspree,
   set `orders.endpoint` and `contact.endpoint` to `"/api/form"`. Deploy again.

## Keeping costs safe
- Keep `DAILY_LIMIT` low and set a spending cap or budget alert at your model provider.
- Never paste a key into `config.js` or any file in the website.

## Licence keys (Netlify)
`netlify/functions/lemonsqueezy-webhook.mjs` and `claim-licence.mjs` make ORION Pro keys after a Lemon Squeezy order.
Setup and the secret `ORION_SIGNING_KEY` are covered in [DEPLOY.md](../DEPLOY.md) under "Licence keys".

