# Café Actimuse — Website (pitch)

A redesigned, rebuilt version of https://cafeactimuse.com/ to pitch to the café's owners.
Café Actimuse is a family "Art & Science" creative café at 12320 boul. Gouin Ouest,
Pierrefonds. Design: `docs/superpowers/specs/2026-12-05-actimuse-site-design.md`
(the look, "Playful studio", was picked from `mockups/visual-style.html`).

Plain static site: no build step, no dependencies. All paths are relative, so the folder
works from a laptop preview or any hosted subfolder.

## Pages

| Page | French | English |
| --- | --- | --- |
| Home | `index.html` | `en/index.html` |
| Drop-in studio | `atelier-libre.html` | `en/drop-in-studio.html` |
| Workshops | `ateliers.html` | `en/workshops.html` |
| Afternoon tea | `the-apres-midi.html` | `en/afternoon-tea.html` |
| Birthdays | `anniversaires.html` | `en/birthdays.html` |
| Memberships | `abonnements.html` | `en/memberships.html` |
| Menu | `menu.html` | `en/menu.html` |
| Our story | `notre-histoire.html` | `en/our-story.html` |
| FAQ | `faq.html` | `en/faq.html` |
| Contact | `contact.html` | `en/contact.html` |
| Booking form | `reserver.html` | `en/book.html` |

The header, open-status bar and footer are repeated on every page; change all twenty
together. Styles are in `assets/css/style.css`, linked as `style.css?v=N` — raise `N` on
every page when the stylesheet changes. `assets/js/nav.js` runs the phone menu;
`assets/js/hours.js` shows "Ouvert maintenant / Fermé" (Montréal time) and highlights
today's row in the hours tables.

## Hosting

The pitch is on GitHub Pages: https://loveckristen.github.io/cafe-actimuse/ . Every page has
`<meta name="robots" content="noindex, nofollow">` and `robots.txt` blocks crawlers, so
this copy doesn't show up in search next to the café's real site. A yellow
`.concept-note` bar at the top of every page says it's a design concept and links to
cafeactimuse.com. Remove all three if the owners adopt it as their real site.

## Booking form

`reserver.html` / `en/book.html` hold one booking form; `assets/js/booking.js` runs it.
Every "Réserver / Book" button links there, with `?type=` choosing the option:
`workshop`, `tea`, `birthday-spark`, `birthday-wonder`, `birthday-signature`,
`member-child`, `member-adult`, `member-family`, `other`. Seating shows only for tea (the
date must be a second Sunday); kids' ages show only for birthdays.

**Currently connected to a test Google Form** ("Café Actimuse — Réservations", in the
site builder's Google account, with a linked response Sheet). Before launch, point it at
the café's own form using the steps below. If `formAction` is left empty, submitting
opens the visitor's email app with every answer filled in, addressed to
contact@cafeactimuse.com.

**Separate forms per kind of booking.** Workshops, afternoon tea and memberships each go
to their own Google Form (with its own response spreadsheet); birthdays and other
questions go to a fourth. A kind with no form set falls back to the birthday form.

**To set up the forms** in the café's Google account: run `tools/google-forms-setup.gs`
(instructions at the top of the file — paste it into a new project at
script.google.com, run `setup`, allow access). It creates the four forms and their
spreadsheets and prints a block to paste into `BOOKING_CONFIG.forms` in
`assets/js/booking.js`. Then send one test booking of each kind and check each sheet.
Turn on email alerts per form: Responses tab → ⋮ → "Get email notifications".

For the pitch, the script also makes each response spreadsheet **view-only to anyone
with the link** (`SHARE_SHEETS_BY_LINK`) and prints those links, so the owner can watch
test bookings arrive. **Turn that sharing off before real customers book** (in each
sheet: Share → General access → Restricted): the sheets will hold customers' names,
emails and phone numbers.

Google doesn't let the site read its reply, so the thank-you message shows whenever the
request leaves the browser; always do step 5 after changing the IDs.

## Preview and check

```bash
python3 -m http.server 4190
```

Then open http://localhost:4190. To check every page pair, link, language switch and the
key prices:

```bash
python3 tools/check_site.py
```

## Where the content came from (fetched 2026-12-05)

- Everything is from the café's current site: home, Notre histoire / Our story,
  Ce que nous offrons / What we offer (studio fees, workshops, afternoon tea, birthday
  packages, memberships), FAQ (FR and EN) and Contact (address, phone, hours, socials).
- The menu is typed out from the café's menu image (`French of Green Floral Food Menu`),
  with prices as printed.
- Photos and logo are the ones on their site (GoDaddy image CDN), resized in `assets/img/`.
  The Getty Images stock still from their home page is **not** used.
- Nothing is invented: no reviews, workshop dates or prices beyond what they publish. The
  current site's "customer reviews" and Instagram-feed sections aren't recreated.

Hours live in three places — the hours tables (generated into every page's footer and the
home and contact pages), `HOURS` in `assets/js/hours.js`, and the JSON-LD in the `<head>`
of both home pages. Update all of them together.

## Changes from the current site worth mentioning in the pitch

- Offers are split into their own pages by what visitors want to do, each ending in a
  "book" action (pre-filled email to contact@ or a phone call).
- The menu is real text (searchable, readable on phones), with vegan / gluten-free badges.
- "Open now / Closed" and today's hours on every page.
- The home page no longer says "Coming soon / ouvrira bientôt", because the rest of the
  site lists hours and prices. If they haven't opened yet, put it back in the home hero.
- The contact form is replaced with email/phone buttons (a static site has no form backend).

## Still needed from the café

- Are they open yet? (See above.)
- Which email is right: the site uses `contact@cafeactimuse.com`; their FAQ says `info@`.
- Price for extra birthday guests (their site says "extra cost" with no amount).
- Workshop schedule and prices (currently "see Instagram/Facebook").
- More of their own photos, full size. Some current photos (e.g. the latte and the
  friends clinking cups) look like stock images: confirm they're licensed for the web.
- OK to go live, and where to host it.
