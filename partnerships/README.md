# ChatStar partnerships page

Static page shared by the website and the app. Serve the site root, e.g.
`python3 -m http.server 8765`; then visit `/partnerships/?lang=id&source=app`.

- English copy and contact email are in `index.html` (also used without JS).
  Edit the nine other recruitment locales by field name in `copy.js`.
- Navbar/footer use `source=website`; App uses `source=app`. These values go
  only in email subjects. The page has no application form or analytics SDK.
- Banner destination after release: `https://chatstarapp.xyz/partnerships/?source=app`.
  The page uses the App’s `lang` parameter when supported. Otherwise it tries
  the browser languages and falls back to English if none are supported.
  Chinese is not offered on the recruitment page; active App languages and
  Banner/gift language ordering are unchanged.
- **Publishing gate:** this draft describes an independent agency commission
  paid from the platform’s share. Before publishing or repointing the banner,
  reconcile the settlement implementation and signed terms with that policy.
  Confirm the commission rate, task reward amounts and effective date; do
  not change already accrued earnings or statements in place.

Run `node --test partnerships/partnerships.test.cjs` from the site root.

### Settlement decision before launch

The current `platform_split` allocator splits a host earning between the host
and the guild; `guild_collect` sends that earning to the guild. Neither is the
new independent commission. For the new model:

- Keep the existing calculation and direct payable for the host, even when
  affiliated with a guild. Calculate and record a separate guild payable.
- Calculate commission only on the affiliated host’s eligible earnings from
  paid calls and gifts. Check-in, daily online-time, and other task rewards do
  not earn commission. Pay the commission separately without reducing the host
  payable. Pay host task rewards in full; ordinary user rewards do not create a
  commission when issued.
- Keep the basis and rate with the original accrual so refunds and reversals
  can adjust the appropriate amounts without applying a later rate.
- Confirm when the new model takes effect and how already signed guild deals
  transition. Existing accruals, recorded allocations and issued statements
  are not rewritten by changing the new rate.
