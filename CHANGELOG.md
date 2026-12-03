# Dosed Changelog

Newest first. Older notes: `CHANGELOG_v11.md`, `CHANGELOG_v10.md`.

## v12.18 — Family sync fix for records with photos
- Fixed "Maximum call stack size exceeded" when starting family sync on a phone with
  photo records: large items are now converted for encryption in chunks.
- Uploads are split into batches of at most ~3 MB, within the server's limit.
- Very large photos (over about 1 MB) sync as the record without the picture.

## v12.17 — Updates show up straight away
- The offline service worker now checks with the server for a newer version on
  every open (when online), instead of using the browser's 10-minute cache, so a
  new release appears the next time the app is opened.

## v12.16 — Family sync server address built in
- The sync server address (https://dosed-sync.www-thegp-ie.workers.dev) is now the
  default, so starting or joining family sync only needs the passcode.

## v12.15 — Family sync with a passcode (encrypted)
- **One live record across caregivers' phones.** Data Management → 👨‍👩‍👧 Family
  sync → Start family sync creates a passcode (XXXX-XXXX-XXXX-XXXX). The other phone
  joins with it, or with a WhatsApp join link.
- **Encrypted on the phone.** Each child, record and prescription is encrypted with
  AES-GCM using a key derived from the passcode (PBKDF2, 310,000 rounds). The sync
  server (a small Cloudflare Worker in `sync-worker/`) only sees a room id and
  ciphertext.
- **When it syncs:** on opening, every 30 seconds while open, shortly after every
  change, and when back online. New items, edits and deletions sync. If both phones
  edit the same item, the later edit wins.
- **Joining merges:** the joining phone's children are matched by name and its
  records are added unless already there (same value within 15 minutes). A copy of
  that phone's data is kept first.
- Sync status is shown under the header; tap it to sync now.
- Records without ids (very old data) are given one.

## v12.14 — ICTS 2016 reference table and corrected age bands
- **Heart and breathing rate checks use the full ICTS 2016 tables** (≤−2 SD, −1 SD,
  normal, +1 SD, +2 SD, >+2 SD), with severity following the card's colours.
  Messages name the band, e.g. "+1 SD for 1–3 years: 30–35. Normal 20–30".
- **Age bands now match the card.** "1–3 years" runs to the 4th birthday and "4–6
  years" to the 7th. Before, children moved up a row a year early, so a 6-year-old
  with a heart rate of 104 was flagged as high (normal 70–110 on the 4–6 years row).
- **Reference table:** "📋 ICTS 2016 table" in the record form and in Data
  Management, colour-coded like the card, with the child's age row outlined.
- **WhatsApp import:** recognises misspellings ("clpol", "nuerofen") and "0.5ish"
  (flagged as approximate). New "Assign every row to …" for chats about one child.

## v12.13 — WhatsApp import, printable family chart, safer merging
- **Import from WhatsApp.** Export a chat (⋮ → More → Export chat → Without
  media) and open the .txt from Import, or paste copied messages. Lines such as
  "Zach 38.6 10ml calpol", "R 37.5", "Hr90 / Rr 16", "Calpol 22.30", "2pm calpol
  2.5" or "Mark paracetamol 1.5g" become temperatures, heart/breathing rates,
  weights and doses.
  - Children are recognised by name or initial. A line with no name gets the child
    mentioned in the previous few hours, marked "child guessed".
  - A time written in the message overrides when it was sent.
  - Everything is shown for review before saving: unclear lines are highlighted and
    unticked. The child, time, temperature and amount can be corrected.
  - Lines from the same message are kept together as one record.
- **Printable chart (kardex-style).** "🖨 Chart" on each child, or "Print family
  chart" in Data Management: one A4 page per person with the dosing rules, a
  medicine log and an observations log, pre-filled with the last 48 hours plus
  blank rows (including "Given by").
- **Import matching.** A child is matched by name when the incoming data has no date
  of birth and only one child has that name. A record already entered by hand (same
  value within 15 minutes) is not added again. Records without ids are compared by
  content.

## v12.12 — Sharing that actually imports; Calpol Infant for over-6s
- **Why sharing on WhatsApp didn't import:**
  - A QR picture sent on WhatsApp couldn't be scanned by the phone it arrived on,
    and the old "Scan QR Code" button only showed instructions.
  - A .json file opened in a file viewer, not Dosed, and the Restore picker hid
    files WhatsApp saved without a JSON type.
- **Import now offers:**
  - **Scan QR code with camera,** built in (e.g. the QR on another phone's screen).
  - **Open a QR picture or Dosed file:** reads a saved QR screenshot, a shared
    child file, a backup, or a text file containing a link.
  - **Paste a share link.**
- **Share → "Send as file (most reliable)"** sends the child as a small .json file
  via the share sheet. It works for iPhone and Android recipients.
- **Android: Dosed appears in the share menu** (installed app). In WhatsApp, tap
  the picture or file → Share → Dosed, and it imports.
- **Restore from backup** shows every file and accepts a backup or a shared child.
- The WhatsApp message explains what to do if the link opens in the browser instead
  of the app.
- **Calpol Infant / Disprol for over-6s (simple mode):** when only 120mg/5ml is at
  home, or the child prefers it, the suggestion gives the same paracetamol as the
  6+ pack dose, measured in 120mg/5ml (e.g. 8–10 years: 15.5 ml = 372 mg, matching
  7.5 ml of 250mg/5ml = 375 mg). A note says the pack covers up to 6 years.

## v12.11 — Healthcare provider mode, full dose list, children ordered by use
- **Two dosing modes** (Data Management → ⚕️ Healthcare provider mode):
  - **Simple mode (default):** doses and limits from the pack or manufacturer, e.g.
    Nurofen up to 3 times in 24 hours.
  - **Healthcare provider mode:** BNFC 2020–21 oral doses for paracetamol and
    ibuprofen by age band, shown in ml and mg for the chosen product. Ibuprofen may
    be counted up to 4 times in 24 hours within 30 mg/kg/day (max 2.4 g/day).
    Switching it on shows a warning: not medical advice, not a prescription, only
    use if a healthcare professional has recommended these doses. A banner shows
    while it's on.
  - Prescription-only medicines still get no suggestion. A strength isn't suggested
    below its own pack age (e.g. Calpol Six Plus for a baby).
- **Dose list:** each medicine card lists every dose in the last 24 hours with its mg
  and the 24-hour total, plus a collapsible "All doses this episode".
- **"Can be given now if needed"** replaces the red "Ready now (… overdue)" for
  paracetamol and ibuprofen, which are taken as needed. Scheduled medicines such as
  antibiotics still show overdue.
- **Children are ordered by most recent use** (latest record first).
- **Countdowns and meters refresh** as soon as the app is reopened.

## v12.10 — Consistent next-dose time; barcode scanner fixed and learns bottles; prescriptions save again
- **Adding a prescription was broken.** The prescription form called a scanner
  function that didn't exist, which stopped the form's Save button from working.
  This was a long-standing bug.
- **The barcode list was not real.** The built-in codes were invented: Calpol and
  Nurofen were listed under the same manufacturer prefix, and some names didn't match
  any medicine in the list. They have been removed. The only built-in code is
  Nurofen for Children Strawberry 200 ml (5000158069848), taken from a real scan.
- **Learns bottles.** When a barcode isn't recognised, the scanner asks "Which
  medicine is this?" once and remembers the answer, so the next scan selects it
  automatically. Learned codes are included in backups.
- **Scanning stops after the first read.** It used to keep beeping and saving the
  same code every half second.
- **One "next dose" time everywhere.** Medicine cards, quick stats, reminders and
  the WhatsApp summary used to show the last dose plus the interval only, which
  could be earlier than the 24-hour limit allowed (e.g. "Next: 20:00" when the
  3-dose limit meant 22:47). They now all show the later of the interval and the
  24-hour dose and mg/kg limits, matching the meter.
- **Breathing-rate timer rebuilt (tap to count).** The old timer wrote "count × 2"
  into the RR field when it finished. If the small Count box was empty, that
  overwrote a typed rate with 0. Stopping early also still multiplied by 2. Now a
  large button is tapped once per breath, the rate uses the time actually elapsed,
  and the RR field is left unchanged if nothing was counted or the timer was
  stopped before 10 seconds. When the 30 seconds are up the phone vibrates
  (Android), and the cursor moves to the RR field so the rate can be checked.
- **Charts only plot real readings.** A saved value of 0 (e.g. a respiratory rate
  of 0/min) is no longer drawn. A 0 entered for heart or respiratory rate is saved
  as "not recorded".
- **Chart lines no longer overshoot the readings.** Lines pass through each reading
  without bulging above or below it (monotone interpolation).
- One scanner is now shared by the record and prescription forms. The fallback
  scanner for iPhones is pinned to a fixed version (@zxing/library 0.21.3).

## v12.9 — Dose suggestions follow the pack label (safety fix)
- **Suggested doses could be higher than the pack.** The old tables picked a dose
  from invented weight bands, not the pack's age bands. Examples: Nurofen 15 ml at
  28 kg (pack: 10 ml for 21–30 kg); Calpol Infant 7.5 ml at 6–24 months (pack: 5 ml).
- Suggestions now follow the pack label, by **age**:
  - **Nurofen for Children 100mg/5ml:** copied from the Irish pack (age bands with
    weight ranges, up to 3 times in 24 hours).
  - **Paracetamol 120mg/5ml (Calpol Infant, Disprol):** 2–3 months (post-vaccination
    only, over 4 kg) 2.5 ml; 3–6 months 2.5 ml; 6–24 months 5 ml; 2–4 years 7.5 ml;
    4–6 years 10 ml. Up to 4 times in 24 hours.
  - **Calpol Six Plus 250mg/5ml:** 6–8 years 5 ml; 8–10 years 7.5 ml; 10–12 years
    10 ml; 12–16 years 10–15 ml.
  - **Piriton 2mg/5ml:** 1–2 years 2.5 ml twice a day; 2–6 years 2.5 ml; 6–12 years 5 ml.
- **Weight can only lower the suggestion, never raise it.** Where the pack gives
  weights and the child is lighter than their age band, the lower band is shown with
  an explanation. Below the pack's minimum weight, no dose is suggested.
- **Warnings** appear when the saved weight is unusual for the child's age, or when
  the pack dose is more than the mg/kg limit for the child's weight.
- **Prescription-only medicines** (amoxicillin, Pinamox, Ventolin) no longer get a
  suggested dose: "give the dose on the pharmacy label".
- The suggestion box shows which child, age and weight it is for, and the pack band.
- **Spelling:** "Diarrhoea" (existing records are updated); the page language is
  set to British English.

## v12.8 — Backup & restore with reminders
- **Back up now** saves everything (children, records, prescriptions, photos and
  custom barcodes) to one `dosed-backup-YYYY-MM-DD.json` file. On phones it opens
  the share sheet (save to Files, Google Drive, iCloud, email or WhatsApp); elsewhere
  it downloads.
- **Restore from backup** uses the same merge rules as share links: it adds only
  what's missing and never overwrites or duplicates. Restoring the same file twice
  changes nothing.
- **Reminder banner** appears when there are 5 or more records and no backup has
  been made, or when the last backup is over 7 days old and data has changed since.
  "Remind me later" hides it for 2 days.
- Data Management shows when the last backup was made and whether there's new data since.
- The app asks the browser to protect its storage from automatic clearing.
- Photos in shared links and backups are kept only if they are plain image data.
- The header's release date had been stuck on "February 2026". The version and date
  are now set once (`APP_VERSION` / `APP_RELEASE_DATE` near the top of the script),
  and the header and share/backup files use them.

## v12.7 — QR codes fixed, merge-on-import
- **QR codes work again.** The page loaded `qrcode@1.5.3/build/qrcode.min.js`, a file
  that doesn't exist in that version, so the QR library never loaded. The working
  1.4.4 build is now bundled in `vendor/qrcode.min.js` (no CDN needed; it works offline).
- **Importing never duplicates or overwrites.**
  - Children, records and prescriptions keep a stable origin id across devices, so
    repeated shares and sharing back and forth are recognised.
  - If the child already exists (same origin, or same name and date of birth for
    children imported by older versions), only new records and prescriptions are added.
    Anything already present is skipped.
  - Existing profile details are never changed. Blank fields such as weight or date of
    birth may be filled in.
  - The confirm dialog shows how many items are new and how many are skipped. A link with
    nothing new reports "already up to date" and changes nothing.
  - New imports no longer get an "(imported)" suffix.

## v12.6 — Episode-aware charts
- **Latest Episode view.** Readings (temperature, doses, symptoms, heart or
  respiratory rate) with no gap longer than 48 hours are grouped into one illness
  episode. When the most recent episode was in the last 14 days, Health Trends
  opens zoomed to it.
- **Episode summary** above the charts: start → end (or "now" if a reading was taken in
  the last 24h), duration, and for each child the peak temperature and doses given by
  ingredient.
- **Doses on the temperature chart:** triangles mark each dose (blue for paracetamol,
  amber for ibuprofen, grey for other medication). Tap one to see the medicine and amount.
- **Dashed 38°C fever line** on the temperature chart.
- **Separate episodes are no longer joined.** Temperature, heart-rate and
  respiratory-rate lines break at gaps longer than 48h.
- **Time axis adapts to the range:** hourly for Latest Episode and Past Week, days
  or months for longer ranges.
- Any range you pick by hand stays selected until the page is reloaded.

## v12.5 — Safety & Reliability Update

### Release
- **v12.4 is now live.** `index.html` was still serving v12.1, which lacked the v12.4
  fix that counts dosing limits per *active ingredient* (e.g. Calpol + Disprol share one
  paracetamol allowance). The v12.4 build (previously `index-27.html`) is now `index.html`.
- The previous live page is kept as `index-v12.1.html`. A full snapshot of the repo
  before this change is on the `backup/pre-v12.4-cleanup` branch.

### Fixes
- **Offline mode / updates (`sw.js`)**
  - Cache paths are now relative, so the service worker installs correctly under `/Dosed/`
    on GitHub Pages (the old `/` and `/index.html` pointed at the domain root).
  - The app page is loaded network-first, so users get new versions (and safety fixes)
    as soon as they are online; the cached copy is used only when offline.
  - The cache is versioned (`dosed-v12.5`) and old caches are deleted on update.
  - CDN URLs now match the exact versions the page loads.
  - Pages are cached by path only, so legacy `?import=` links never store health data in the cache.
- **Sharing**
  - Links now work with any characters (e.g. "Seán", emoji). Previously `btoa()` threw an error.
  - Share data is compressed, so links and QR codes are much shorter.
  - Data now goes in the link's `#fragment`, which is never sent to the web server, so it
    no longer appears in hosting logs.
  - Photos are no longer included in shares (they made links too large for QR or WhatsApp).
  - Old `?import=` links still import.
  - "Paste share link" now imports directly, and opening a share link while the app is already
    open now works.
- **Security:** imported data is sanitised. Markup characters are stripped from every field
  and photos are dropped, so a crafted share link can no longer inject code into the page.
