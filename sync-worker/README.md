# Dosed family sync server

A tiny Cloudflare Worker that stores **encrypted** items for Dosed's family sync.
Phones encrypt everything with a key derived from the family passcode before
sending it. This server only sees a random room id and ciphertext, so it can't
read names, doses or temperatures.

The free Cloudflare plan is plenty. Setup takes about 10 minutes, in a browser.

## 1. Create the database
1. Sign up or log in at https://dash.cloudflare.com
2. **Storage & Databases → D1 SQL Database → Create**. Name: `dosed-sync` → Create.
3. Open the database → **Console**. Paste the contents of [`schema.sql`](schema.sql) → **Execute**.

## 2. Create the Worker
1. **Workers & Pages → Create → Create Worker**. Name: `dosed-sync` → **Deploy**.
   It deploys a "Hello World" first.
2. **Edit code**. Delete everything in `worker.js`, paste the contents of
   [`worker.js`](worker.js) from this folder, then **Deploy**.

## 3. Connect the database to the Worker
1. Open the Worker → **Settings → Bindings → Add → D1 database**.
2. Variable name: `DB` (in capitals). Database: `dosed-sync` → **Save**, or **Deploy**.

## 4. Check it works
Open `https://dosed-sync.<your-subdomain>.workers.dev/v1/health` in a browser.
It should show `{"ok":true}`. Copy the address **without** `/v1/health`.

## 5. Turn on sync in Dosed
- **The phone with the most complete records:** go to **Data Management → Family
  sync → Start family sync**, paste the server address, tap **Start**, then
  **Share passcode**.
- **The other phone:** open the join link, or tap **Join with a passcode** and
  enter it. Its data is merged in: children are matched by name and duplicates are
  skipped.

Once the address is known, the app can use it by default, so nobody has to type it.

## Notes
- Allowed web origin: `https://thegp-ie.github.io`. If the app moves, edit
  `ALLOWED_ORIGINS` in `worker.js`.
- Keep the passcode private. Anyone with it can read and change the family record.
- Turning sync off on a phone keeps its data; it just stops sharing.
- Command-line alternative:
  1. Run `wrangler d1 create dosed-sync`.
  2. Put the database id in `wrangler.toml`.
  3. Run `wrangler d1 execute dosed-sync --remote --file=schema.sql`.
  4. Run `wrangler deploy`.
