# ORION

*One Reliable Intelligence, Operating Nonstop*

**A private AI assistant for Windows that runs on your own PC.**
ORION chats, helps with code, cleans up junk files, remembers your projects and listens for your voice.
It uses small AI models through [Ollama](https://ollama.com), so your chats stay on your machine, or a cloud model with your own key
(Gemini, Groq, OpenRouter, OpenAI, Claude, Mistral, Ollama Cloud or custom) if you prefer.
It asks before anything risky and can undo file changes.

![ORION HUD and chat](assets/shots/orion-hud-chat.webp)

## Download

**[⬇ ORION 1.0.1 for Windows](https://github.com/CoderXYZ101/ORION/releases/tag/v1.0.1)**

| | |
|---|---|
| File | `ORION-Setup.exe`, 168 MB, **Windows only** (one installer for every edition: choose your **Job edition** in setup) |
| SHA-256 | `411bcc4f5d0a129defdd3d46d64356e4b9c06189bfb62f46c10b33ec6fdb00a8` |
| Needs | Windows 10 or 11 (64-bit), 8 GB RAM. For offline use: [Ollama](https://ollama.com/download/windows) (free; **GET OLLAMA** in Settings › AI MODEL downloads it for you, about 1.9 GB). Not needed with a cloud key. |
| Optional | NVIDIA graphics card with 2 GB+ (faster), microphone (voice) |

To check the file before you run it, open PowerShell in the download folder and run
`Get-FileHash .\ORION-Setup.exe`. The hash must match the one in the table.

**First run:** no key is needed. Press **SKIP** on the key page to use ORION Free.

The installer isn't code-signed yet, so Windows may show "Windows protected your PC".
Click **More info**, then **Run anyway**.

> **Windows only.** ORION does not run on macOS or Linux. Orders are handled by hand for now (see the Download page).

## What it can do

| | |
|---|---|
| ![Code helper](assets/shots/orion-code-sm.webp) | ![PC care](assets/shots/orion-pc-care-sm.webp) |
| **Code helper:** explains and fixes bugs | **PC care:** finds junk, cleans only after you approve |
| ![Memory](assets/shots/orion-memory-sm.webp) | ![Voice](assets/shots/orion-voice-sm.webp) |
| **Memory:** remembers what you tell it, in a list you control | **Voice:** say the wake word and talk, or have replies read aloud |
| ![Study](assets/shots/orion-study-sm.webp) | ![Settings](assets/shots/orion-settings-sm.webp) |
| **Study:** notes from your own material | **Settings:** checks your hardware and suggests a model |

More screens are in [`assets/shots/`](assets/shots): tools, plugins and gesture control.
They show sample content, not real user data.

**New in 1.0.1:** one licence key works on one PC. **Settings › Licence › COPY PC CODE** gives the PC code you send
with a paid order. A shared key can be cancelled: ORION reads a public list of cancelled keys about once a day when
online, and sends nothing about you.

**In 1.0.0:** a 3D look, Theme Maker for your own themes, ORION lock (a password lock with a one-time
recovery code), more hand gestures including hero-style poses, a Gesture Lab to try and tune gestures, opt-in face
gestures, and Video Studio for planning, trimming and joining your own clips on your PC. Camera and gesture features
have passed automated tests; tell us how they work with your webcam and lighting.

**In 1.0.0-alpha.6:** fixes for the camera and microphone, optional high-quality listening, a file finder, download
watcher, command translator, setups, clipboard tools and a macro recorder.

**In 1.0.0-alpha.5:** gestures that work outside ORION (swipes, scroll, an air pointer with pinch to click),
better Rock-sign reading, Train my hand with a live camera view, guided first-start training (skippable), open any
installed app by name, exact volume and a pinch-slide volume gesture, and a fix for the download certificate error
with a DOWNLOAD IN BROWSER button.

**In 1.0.0-alpha.4:** every question in one message answered in order, a FAST / SMART model switch, automatic
memory you can view, edit and delete, Tidy Downloads (with undo), duplicate finder, free-up-space, game mode, a PC
health report, weekly cleanup, the MAX look, and fixes for updates, graphics-chip crashes, websites and Chrome.

**In 1.0.0-alpha.3:** correct current facts read straight from Wikipedia, exact maths, multiple chats,
LOCAL / WEB tags on answers, replies in 10 Indian languages, Voice ID, opt-in control of other apps by voice and
gestures, your own show/hide key, and a banner when a newer
version is available (with an off switch in Settings).

**In 1.0.0-alpha.2:** an Indian English voice model, **Train my voice**, a more tolerant "Hey ORION" wake word,
quick web facts and a faster start.

**Also new:** film-style chat, a holographic hand that follows your gestures, the **BRAIN** tab (watch ORION think step by step),
a HIGH / MID / LOW graphics picker, a hologram title bar, any AI provider with your own key (no Ollama needed then), 9 themes, direct panel drag,
Windows gestures (Alt+Tab and more), a clear "No key needed, SKIP" first run, holo mode (a floating HUD), **EDIT LAYOUT** (drag, resize, lock and reset panels, saved per tab),
slide-away panels, 14 mappable webcam gestures with pinch to grab and move, **TRAIN** for your own hand poses and
voice commands (kept on your PC), and an opt-in **Safety Alert** that tells people you choose after a countdown you can
cancel. It shows your local emergency number and never dials anyone.

**Also:** open everyday apps by name, switch startup apps on or off, copy or read aloud any reply,
and an optional Wikipedia lookup when you allow internet.

**Safety in every edition:** Approve / Cancel prompts for risky steps, a log of every action,
and an undo bin for file changes.

## This repository

This repo holds the **ORION website**: landing page, download hub, web chat preview,
your-own-key guide, FAQ, the Claim your key page and draft legal pages. It's plain HTML, CSS and JS
with no build step.

**Try it locally:**
```
python -m http.server 8080
```
Then open http://localhost:8080.

**Put it online:** see [DEPLOY.md](DEPLOY.md). It covers Firebase Hosting step by step, plus Netlify and GitHub Pages.

**Change prices, links and settings:** everything lives in [`assets/config.js`](assets/config.js).

| Path | What it is |
|---|---|
| `index.html`, `download.html`, `chat.html`, `byok.html`, `claim.html`, `faq.html` | The site's pages |
| `privacy.html`, `terms.html`, `refunds.html` | Draft legal pages (not final) |
| `assets/` | Styles, scripts, icons, screenshots |
| `version.json` | Update feed the ORION app checks |
| `netlify/`, `server/` | Optional server functions: web chat, forms, licence keys |
| `tools/set-domain.mjs` | Fills your website address into the SEO tags |

The desktop app's source is kept separately from this website repo.
