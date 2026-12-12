# Manual sales: orders, payment emails and licence keys

This works on the free Firebase plan (Spark). You don't need a card or a payment company.

**How it works**
1. A visitor clicks **Buy** on the Download page and fills in their name, email and edition. They see "Order received" and an order number like `OR-A1B2C3`.
2. The order is saved in your Firebase database (Firestore). Only you can read it.
3. Open `https://YOUR-SITE/admin.html` and sign in with Google.
4. Click **1 · Email payment link**. Gmail opens with the email already written. Press Send.
5. When the money arrives, click **Mark paid**. Copy the key command and run it on your PC (see below). Paste the key into the order.
6. Click **2 · Email download + key**. Gmail opens again with the download link, key and install tips. Press Send.

## One-time setup (about 15 minutes)

### 1. Turn on the database
Firebase console, then your project, then **Build > Firestore Database > Create database**.
- Pick a location close to your buyers.
- Choose **production mode**. Our rules file replaces the default rules.

### 2. Turn on Google sign-in
**Build > Authentication > Get started > Sign-in method > Google > Enable**, then Save.
Under **Authentication > Settings > Authorized domains**, make sure your site's domain is listed. `YOUR-PROJECT.web.app` is listed already. Add your own domain if you have one.

### 3. Get the web config
**Project settings (gear) > General > Your apps**. If no web app is listed, click **</>** to add one (any nickname, no hosting checkbox needed). Copy these values into `assets/config.js` under `firebase`:
```js
firebase: { sdk: "13.4.0", apiKey: "AIza...", authDomain: "your-project.firebaseapp.com", projectId: "your-project", appId: "1:123:web:abc" }
```
These values are public by design: they only name your project. The rules file is what keeps orders private.

### 4. Put your admin email in TWO places
- `assets/config.js`, `sales.adminEmails: ["you@gmail.com"]`. This only controls what the page shows.
- `firestore.rules`, inside `['your-admin@gmail.com']`. **This is the real lock.** Write the email in lowercase.

### 5. Fill in the rest of `sales` in config.js
- `supportEmail`: the address buyers see.
- `paymentLinks`: one link per edition, or one link in `any`.
- `payEmail` and `deliveryEmail`: change the wording if you like. Words in `{braces}` are filled in for you.

### 6. Deploy
```
firebase deploy --only firestore:rules,hosting
```
Then open `admin.html`, sign in, place a test order on the Download page, and check that it appears.

## Licence keys
Keys are made on **your PC** with the tool you already have, so the secret signing key never goes on the website.
Every order in the admin page shows a ready-made command. Copy it, then run it in the `orion_v1` folder:
```
cd "G:\O.R.I.O.N CORE\orion_v1"
python tools\make_licence.py --edition pro --serial 1234567890 --note "OR-A1B2C3 buyer@email.com"
```
Core orders get `--edition core` (a Core key); every other edition and the 3-edition bundle get `--edition pro`. The admin page picks the right one for you.
It prints the key (`ORION-...`). Paste that into the order's **Licence key** box. The serial comes from the order, so running the command again gives the same key.
First time only, if you have no signing key yet: `python tools\make_licence.py --init`. Back up `tools\private\` to a USB stick and never upload it.

## Spam protection
- Visitors can only **create** orders. They can't read, change or delete them. Every field is checked (allowed fields, lengths, email format, real edition names, status `new`, server time).
- There is a hidden "website" field that only bots fill in, and a one-minute wait between orders from the same browser.
- On the free plan, Firestore allows about 20,000 writes a day. If someone spams you, writes stop at that limit and you are never charged.
- Optional extra: **App Check** with reCAPTCHA (Build > App Check). Ask and I'll wire it in.

## If something goes wrong
- **"Not an admin account"**: the email you signed in with isn't in `sales.adminEmails`.
- **"The database said no"**: the email isn't in `firestore.rules`, or you haven't run `firebase deploy --only firestore:rules`.
- **The sign-in popup closes right away**: your domain isn't in Authentication > Authorized domains.
- **Gmail opens the wrong account**: the admin page asks Gmail for the account you signed in with. Otherwise use **Use my mail app instead**.
