# Café Actimuse — pitch website — design

Date: 2026-12-05

## Intent

A rebuilt, redesigned version of https://cafeactimuse.com/ to **pitch to the café's owners**.
Café Actimuse (Café Actimuse Inc.) is a family "Art & Science" creative café at
12320 boul. Gouin Ouest, Pierrefonds, QC H8Z 1W2. Visitors drop in to paint ceramics or
canvas, do science kits, take workshops, book birthday parties and afternoon tea, and
have coffee. The current site is a GoDaddy Website Builder site: its most important
offers are buried in one long "Ce que nous offrons" page, and the menu is a picture.

The new site has to look clearly better than the current one while still reading as
*theirs*: their logo, their photos, their wording, and their prices.

## Goals

- Every piece of real content on the current site is carried over, in French and English.
- Visitors find what they came to do in one click: drop in, take a workshop, book tea,
  book a birthday, or buy a membership. Each of these pages ends in a clear booking action.
- The menu is real text, so it can be searched and read on a phone.
- Hours, address and an "open now / closed" state are easy to find from every page.

## Non-goals

- Online booking, payments or a working form backend. Booking stays by email/phone, as now.
- A CMS or build step.
- Privacy Policy / Terms pages (GoDaddy boilerplate; not needed for a pitch).

## Anti-goals (failure even if it works)

- **Invented content.** No made-up reviews, testimonials, prices, menu items, staff names
  or workshop dates. If a fact isn't on their site, menu image or socials, it's left out
  (and listed in the README under "Still needed from the café").
- Using the Getty Images stock still from the current home page hero (licensed stock).
- Looking generic: it must read as this café's playful studio, not a template.

## Constraints

- Plain static HTML/CSS (+ tiny JS), no dependencies, same as the user's other café sites
  (`../cafe-le-den`, `../uppercup-website`). Lives in its own folder:
  `/Users/kristenchen/git/cafe-actimuse`.
- Preview: `python3 -m http.server 4190` from the folder (the `actimuse` entry in
  uppercup's `.claude/launch.json` already does this).
- All links and asset paths are **relative** (no leading `/`), so the folder works from
  the laptop preview or any hosted subpath (e.g. GitHub Pages). Hosting itself is out of
  scope for now *(my call)*.
- Bilingual. **French is primary** (the café's site and Pierrefonds audience are FR-first):
  French pages at the root, English under `en/` (the uppercup layout). Every page has an
  FR/EN switch that goes to the same page in the other language.

## Approaches considered

Site structure:

- **A. Keep their six pages** (Accueil, Notre histoire, Ce que nous offrons, Menu, Galerie,
  FAQ, Contact) and restyle each. Familiar to the owners, but "Ce que nous offrons" stays
  one long page with birthdays and memberships buried below the tea service.
- **B. Organize by visitor goal — chosen by the user.** Separate pages for Drop-in Studio,
  Workshops, Afternoon Tea, Birthdays and Memberships, each ending in a booking action.
  Birthdays and memberships are likely their main revenue and are the hardest to find
  today, so making them findable is the core of the pitch. Cost: more pages × 2 languages.

Visual direction (three home-page mockups were shown; `mockups/visual-style.html`):

- **A. Playful studio — chosen by the user.**
- B. Botanical tea room (sage/cream, serif) — calmer, favours tea over kids.
- C. Lab notebook (graph paper, mono type) — strongest "science" angle, furthest from their brand.

## Pages

| # | French (root) | English (`en/`) | Content source |
|---|---|---|---|
| 1 | `index.html` Accueil | `index.html` Home | home + highlights of everything |
| 2 | `atelier-libre.html` | `drop-in-studio.html` | "Passez nous voir" studio fees |
| 3 | `ateliers.html` | `workshops.html` | Expériences créatives uniques + Ateliers à plusieurs séances |
| 4 | `the-apres-midi.html` | `afternoon-tea.html` | Thé de l'après-midi + Thé des petits créateurs + creative add-on |
| 5 | `anniversaires.html` | `birthdays.html` | Fêtes d'anniversaire (Spark / Wonder / Signature) |
| 6 | `abonnements.html` | `memberships.html` | Abonnement |
| 7 | `menu.html` | `menu.html` | menu image, transcribed (below) + Thich Nhat Hanh quote |
| 8 | `notre-histoire.html` | `our-story.html` | Notre histoire, Mission, Vision |
| 9 | `faq.html` | `faq.html` | FAQ |
| 10 | `contact.html` | `contact.html` | address, phone, email, hours, map, socials |

Navigation: logo · Atelier libre · Ateliers · Thé · Anniversaires · Abonnements · Menu ·
"Plus" (Notre histoire, FAQ, Contact) · FR/EN. Collapses to a menu button on phones.

**Gallery** (the current site has a Galerie page) is folded into a photo strip on the home
page ("Vu à l'atelier") with a "Plus sur Instagram" link, since only a handful of the café's
own photos are available. *Builder's call:* if more of the café's own photos are publicly
reachable (their site's /galerie page, public Instagram posts), add them to the strip and
credit/link each as in `../cafe-le-den/README.md`; otherwise use the photos below.

## Content (from the current site, fetched 2026-12-05)

Carry over all of this. The French wording on cafeactimuse.com is the source; tighten it
for the web but keep the facts. For English, use the café's own English pages
(/our-story-1, /what-we-offer-1, /menu-2, /faq-2, /contact-us-1) where they exist —
fetch them during the build; translate from French only where they don't.

- **Home**: art + science + creativity + coffee in a warm, family atmosphere. Hero:
  "Art, science & a really good latte"-style headline (mockup A), two buttons: drop in /
  plan a birthday. Four goal tiles (studio from $7, birthdays from $247, tea 2nd Sunday $40,
  memberships from $25/month) plus Workshops, an "open today" bar, photo strip, short story
  teaser, footer. Treat the café as **open** (the current "Coming Soon / ouvrira bientôt"
  line is dropped; note this in the README so it's easy to put back).
- **Drop-in studio**: no registration. Studio fee for up to 3 hours: $7 + taxes for children,
  teens and seniors; $10 + taxes for adults 18+. Includes paints, brushes, tools and materials,
  plus glazing and kiln firing for ceramics. Science kits and guides can be taken home.
  Ceramic pieces and canvases are sold separately. Members: no studio fee.
- **Workshops**: one-off experiences — painting, hand-built pottery, science experiments,
  cake painting, jewelry; family workshops. Registration required. Pricing, length and
  availability vary; schedule posted on Instagram and Facebook. Multi-session series sold
  as a package; registration required; details on socials. No dates or prices are invented.
- **Afternoon tea**: monthly, second Sunday, seatings 11:00 and 13:30, reservation only.
  $40/person: four savoury sandwiches and bites, two scones with butter and jam, three small
  desserts, tea of choice. "Le thé des petits créateurs" $20/child under 12: three savoury
  items, a mini scone, two small sweets, fresh fruit, hot chocolate / juice / cold drink.
  Optional creative add-on at the table; supplies sold separately.
- **Birthdays** (each for 8 children; booking by email; extra guests at extra cost):
  - Spark $247 + tax: private party room 1 h 30, 1 h guided art or science activity,
    materials included, 2 adult chaperones, bring your own cake and food.
  - Wonder $297 + tax: everything in Spark + a drink and treat per child + 30 extra minutes.
  - Signature $335 + tax: everything in Wonder + exclusive combined Art & Science experience,
    free creative-experience pass (value $30+) for the guest of honour, 15% voucher for a
    future visit for each guest, surprise envelope for each child.
  Shown as three side-by-side package cards; Wonder visually marked as the middle option
  (*no* "most popular" label — we don't know that).
- **Memberships**: Child (<12) 1 mo $25 / 3 mo $55; Adult (12+) 1 mo $35 / 3 mo $75;
  Family (up to 4, same household) 1 mo $75 / 3 mo $195. Perks: 10% off ceramics, canvases
  and Art & Science workshops; unlimited studio access with no studio fee; priority booking.
  Personal and non-transferable.
- **Menu** (transcribed from the café's menu image; prices as printed):
  - Boissons chaudes: Espresso 2.85 · Café américain 3.25 · Espresso double 3.50 ·
    Thé ou tisane 3.50 · Cappuccino 4.50 · Café latte 4.50 · Chocolat chaud 4.10 ·
    Mochaccino 4.75 · Café filtre 2.35
  - Boissons froides: Boissons gazeuses 2.75 · Café/thé glacé 4.50 · Lait au chocolat 3.25 ·
    Lait 2.75 · Lait d'amande/soya 3.75 · Rafraîchissement 5.50 · Eau minérale 2.50 ·
    Eau pétillante 3.50
  - Bouchées salées: Sandwich au fromage 11.50 · Sandwich à la dinde 11.50 ·
    Sandwich au thon 9.75 · Sandwich à la viande fumée 12.95
  - Viennoiseries: Croissant au beurre 3.25 · Muffin 3.50 · Muffin végétalien 5.50 (vegan) ·
    Biscuit végétalien 3.50 (vegan) · Biscuit sans gluten végétalien 4.25 (vegan, GF) ·
    Brownie 3.50 · Gâteau et gâteau au fromage — sélection du jour
  Vegan / gluten-free marked with small badges and a legend.
- **Our story**: founded as a family dream by scientists and parents who wanted a place
  uniting art and science for families, friends and all ages. Mission: inspire curiosity,
  creativity and authentic human connection by joining art and science in a welcoming space.
  Vision: a welcoming, dynamic community place where art and science meet, for all ages.
- **FAQ**: the seven Q&As (idea behind the café; who can take part; booking; vegan & GF
  options; beginners welcome; private birthdays & group events; staying up to date).
  Use `<details>` accordions.
- **Contact**: Café Actimuse, 12320 boul. Gouin Ouest, Pierrefonds (Montréal), QC H8Z 1W2 ·
  (514) 421-2323 · contact@cafeactimuse.com. Hours: Mon & Tue closed; Wed, Thu, Sun
  10h–17h; Fri, Sat 10h–21h. Google Maps embed + "Itinéraire / Get directions" link.
  Facebook https://www.facebook.com/CafeActimuse/ · Instagram https://www.instagram.com/cafeactimuse/.
  The current site's contact form is replaced by mailto/tel buttons (no backend). Their
  "customer reviews" and Instagram-feed sections are not recreated (reviews weren't
  readable; never invent them).

**Email:** use `contact@cafeactimuse.com` everywhere (the FAQ's `info@` is the odd one out;
flag it in the README).

**Booking actions:** `mailto:contact@cafeactimuse.com` with a pre-filled subject per page
(e.g. "Réservation — Thé de l'après-midi", "Anniversaire — forfait Wonder"), plus the phone
number. Membership button: "Abonnement — Famille 3 mois", etc.

## Visual design (direction A: Playful studio)

- Colours: logo teal `#1a9fa1` (primary, links, headings); coral `#f26b4f` (main buttons);
  yellow `#ffd166` (accents/shadows); pastel tiles mint `#d7f1f1`, peach `#ffe1d9`,
  butter `#fff1c2`, lavender `#e6e0ff`; warm cream page `#fff8ef`; ink text `#23393a`.
  Text/background pairs must meet WCAG AA contrast (adjust shades if not).
- Type: **Caveat Brush** for display headings (matches the logo's hand-lettered wordmark),
  **Nunito** for everything else (Google Fonts).
- Shapes: big rounded corners, pill buttons, slightly rotated photos with a solid yellow
  offset shadow, one pastel colour per offer used consistently across tiles, page headers
  and buttons (studio = mint, birthdays = peach, tea = butter, memberships = lavender,
  workshops = a fifth pastel of the builder's choice).
- Mobile-first; the "open today" bar and phone/directions are reachable on phones.
- `prefers-reduced-motion` respected for any motion.

## Assets

From the café's site (img1.wsimg.com, GoDaddy CDN, folder `afdc18f3-…`): logo
(`Logo without background-no slogan.png`), latte photo (`blob-bcb007c.png`), workshop
photos (`Content-Creator-Project.png`, `… (5).png`, `… (7).png`). Resize/compress to
web sizes in `assets/img/`. Copies of the logo, the first workshop photo and the latte are
already in `mockups/img/`.

## Files

- `assets/css/style.css` (with `?v=N` cache-busting on every page, as in uppercup)
- `assets/js/hours.js`: "Ouvert maintenant / Fermé" + highlight today's hours (Montreal time),
  same idea as `../cafe-le-den/assets/js/hours.js`.
- `assets/js/nav.js`: mobile menu.
- JSON-LD `CafeOrCoffeeShop` with address, phone, hours, socials on both home pages.
- `README.md` in the cafe-le-den style: pages, how to preview, where every fact came from,
  where hours live (table, hours.js, JSON-LD), and **Still needed from the café** (photos,
  confirm opening status, info@ vs contact@, workshop schedule/prices, OK to go live).
- `mockups/` stays as a record of the design choice.

## Left to the builder

Exact copywriting (within the facts above), page layouts within the visual direction,
icon choices, the fifth pastel, image crops, and whether the gallery strip gets more photos.
