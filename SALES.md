# Selling ORION by hand: orders, replies and licence keys

Everything happens on the website. Buyers never see your email, and you don't need a payment company.
It works on the free Firebase plan (Spark).

**How it works**
1. A visitor clicks **Buy** (or sends a custom request or a contact message). They get an order number like
   `OR-A1B2C3` and a **private link** (`order.html#…`). They're told to save it, because it's the only way back in.
2. You open `https://orion-ai-bot.web.app/admin.html` (works on your phone too) and sign in with Google.
   New messages have a dot and are under **Needs reply**.
3. On an order, the buyer's country decides the method (UPI for India, PayPal elsewhere). Type your UPI ID or PayPal
   address in **How to pay** and press **1 · Send payment details**. The buyer sees the
   payment box and your message on their page.
4. When the money arrives, press **Mark paid**, make the key on your PC (below), paste it, and press **2 · Send key**.
   The buyer's page shows the key and a Download button straight away.

Nobody gets a notification: buyers reopen their link to see replies, and you check the admin page.
Until the Firebase settings below are filled in, Buy says "Ordering isn't open yet" and no order number is shown.

## One-time setup in the Firebase console (about 15 minutes)

Open [console.firebase.google.com](https://console.firebase.google.com) and your project (the one behind orion-ai-bot.web.app).

1. **Database:** Build › Firestore Database › Create database. Pick a location (for example `asia-south1`, Mumbai),
   choose **production mode**, and finish. The rules in `firestore.rules` replace the default ones when you deploy.
2. **Google sign-in:** Build › Authentication › Get started › Sign-in method › Google › Enable › Save.
   Under Authentication › Settings › Authorized domains, `orion-ai-bot.web.app` should already be there.
3. **Web config:** Project settings (gear) › General › Your apps. If no web app is listed, click **</>**, give it any
   nickname (no hosting box needed), and register. Copy `apiKey`, `authDomain`, `projectId` and `appId` into
   `assets/config.js` under `firebase` (or send them to Claude to fill in). These values are public by design: they only
   name your project. The rules are what keep orders private.
4. Deploy (below), then open `admin.html` and sign in. It says **"This account is not an owner yet"** and shows your
   **user ID** with a Copy button.
5. **Make yourself the owner:** Firestore Database › Data › **Start collection**. Collection ID: `admins`.
   Document ID: paste your user ID. Add one field: `role` (string) = `owner`. Save. Reload `admin.html`.
   Your email is never in the website files; only this hidden database entry decides who the owner is.
6. Place a test order on the Download page, reply to it from `admin.html`, and check your reply appears on the
   order page.

## Deploy from Google Cloud Shell

Open [shell.cloud.google.com](https://shell.cloud.google.com) and paste:
```
cd ~/ORION 2>/dev/null || { git clone https://github.com/CoderXYZ101/ORION.git ~/ORION && cd ~/ORION; }
git pull
firebase deploy --only hosting,firestore:rules --project orion-ai-bot
```
If it asks you to log in, run `firebase login --no-localhost` and follow the link. If it says the project isn't found,
use the Project ID from Project settings in place of `orion-ai-bot`. On Windows you can double-click
`Update-and-Deploy.bat` instead.

## What the rules lock (tested: 45 checks)
- Each conversation has a random 20-character id in its link. Anyone with the link can read that one conversation and
  write back as the buyer. **Nobody can list conversations** except the owner.
- Buyers can't change status, price, payment details, the download link or the licence key, and can't write as the
  owner. Buyers can't edit or delete messages. Your private note on each order is never visible to the buyer.
- New orders are checked: allowed fields only, name length, email format (email is optional), real edition names,
  status `new`, server time. A buyer can send at most one message every 5 seconds per order.
- The order number (`OR-…`) is made from the id but reveals nothing about it, so it's safe to say or show.
- Free plan limits: about 20,000 writes and 50,000 reads a day. If someone spams you, writes stop at the limit and you
  are never charged.

## Licence keys (one key = one PC)
Every paid order includes the buyer's **PC code** (`PC-XXXX-XXXX-XXXX-XXXX`), which they copy from ORION 1.0.1 or newer
(Settings › Licence › COPY PC CODE). The key only works on that PC.
1. On the order in `admin.html`, press **Copy PC code** and **Copy serial**. The edition type (Core or Pro) is shown next to them.
2. Make the key in **Key Maker** on your PC with that edition, serial and PC code. The secret signing key never goes on the website.
3. Paste the key (`ORION-...`) into **Licence key** and press **2 · Send key**. The page won't send a key without a valid PC code.
If the buyer sent the wrong code, ask for the right one in the chat and fix it in the PC code box before making the key.

**Cancelling a shared key:** Key Maker writes `revoked.json`. Put it in the root of the repo's `main` branch, next to
`version.json`. ORION downloads it about once a day when online. No file means nothing is cancelled.

## Settings in `assets/config.js` › `sales`
- `sellerName`: the name buyers see in the payment box before paying (you can change it per order). Empty = not shown.
- `payMethods`: how buyers pay, by the country they pick in the order form. `IN` (India) = UPI, `other` = PayPal.
  Each `note` is the starting text for **How to pay**. Type your real UPI ID or PayPal address per order on the admin
  page; it is never in this public file. The admin page won't send payment details while `[type your …]` is still there.
- `core.priceINR` (top of config.js): the Core price for buyers in India (₹30,000). Other prices are in dollars. You
  can change the price for any single order in **Price shown to buyer** (for example, a launch deal for one buyer).
- `payMessage` and `keyMessage`: the chat messages the two buttons send. Words in `{braces}` are filled in for you.

## If something goes wrong
- **"This account is not an owner yet"**: step 5 above. The document ID must be exactly your user ID.
- **"The database said no"**: the rules aren't deployed yet. Run the deploy command again.
- **The sign-in popup closes straight away**: the site's domain isn't in Authentication › Authorized domains.
- **A buyer lost their link**: find them by name or order number on the admin page and press **Copy their private
  link**. Only send it if you're sure it's really them (for example, they know the order number and payment reference).
