# Café Actimuse Pitch Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bilingual (FR root, EN `en/`) ten-page static site for Café Actimuse in the "Playful studio" look, carrying over all of the current site's content.

**Architecture:** Hand-written HTML pages sharing one stylesheet and two small scripts. A Python check script (`tools/check_site.py`) is the test suite: it asserts page pairs, links, language switches, relative paths and key facts.

**Tech Stack:** HTML, CSS, vanilla JS, Google Fonts (Caveat Brush, Nunito), Python 3 stdlib for checks.

**Spec:** `docs/superpowers/specs/2026-12-05-actimuse-site-design.md`

## Global Constraints

- No build step, no dependencies. All links/asset paths relative (no leading `/`, except `mailto:`, `tel:`, `https:`).
- FR pages at root, EN under `en/`; slugs exactly as in the spec's Pages table.
- Every page: same header nav, FR/EN switch to the counterpart page, footer with address, phone, `contact@cafeactimuse.com`, Facebook, Instagram, hours.
- Email is `contact@cafeactimuse.com` everywhere. No invented reviews, dates, prices or "most popular".
- Stylesheet linked as `assets/css/style.css?v=1` (bump on all pages when it changes).
- Colours/fonts per spec "Visual design"; text contrast WCAG AA.

## Review Focus

- Phone-width (375px) layout: nav collapses, package/price cards stack, no horizontal scroll — checked in the preview (Task 4).
- Language switch lands on the *same* page in the other language — `check_site.py` asserts it.
- Hours JS on closed days (Mon/Tue) and after closing shows "Fermé / Closed" — Task 1 hours logic checked with fixed dates in the browser console.
- Broken internal link or missing image — `check_site.py` resolves every `href`/`src`.
- Every price in the spec appears on its page in both languages — `check_site.py` fact list.

---

### Task 1: Shared assets, styles, scripts, check script

**Files:** Create `tools/check_site.py`, `assets/css/style.css`, `assets/js/hours.js`, `assets/js/nav.js`, `assets/img/*` (logo.png, studio-1/2/3.jpg, latte.jpg, resized ≤1400px).

**Interfaces — Produces:**
- `PAGES = [(fr, en), …]` in `check_site.py` (the spec's 10 pairs); checks: both files exist; every relative `href`/`src` resolves; each page has `<a class="lang-switch" href=…>` pointing at its counterpart; no root-absolute paths; `FACTS = {pair: [strings]}` appear in both files.
- `hours.js`: reads `HOURS = {0:[10,17],1:null,2:null,3:[10,17],4:[10,17],5:[10,21],6:[10,21]}` (Sun=0) in America/Montreal time; fills every `[data-open-status]` with `document.documentElement.lang`-appropriate "Ouvert maintenant · jusqu'à 17h" / "Fermé" (EN: "Open now · until 5 pm" / "Closed"); adds `.is-today` to `tr[data-day="N"]`.
- `nav.js`: toggles `.nav-open` on `<header class="site-header">` from `button.nav-toggle` (aria-expanded kept in sync).
- CSS components: `.site-header`, `.hero`, `.btn` / `.btn--outline`, `.tiles` + `.tile--mint|peach|butter|lavender|sky`, `.photo-tilt`, `.page-head--<colour>`, `.pkg-cards`/`.pkg`, `.price-table`, `.menu-cols`, `.faq details`, `.open-bar`, `.site-footer`, `.hours-table`.

- [ ] Write `check_site.py`; run `python3 tools/check_site.py` → FAIL (pages missing).
- [ ] Write CSS/JS and copy/resize images.
- [ ] Commit.

### Task 2: French pages (10)

**Files:** root `index.html`, `atelier-libre.html`, `ateliers.html`, `the-apres-midi.html`, `anniversaires.html`, `abonnements.html`, `menu.html`, `notre-histoire.html`, `faq.html`, `contact.html`.

- [ ] Write pages from spec "Content" section; mailto subjects per spec; JSON-LD on `index.html`.
- [ ] `python3 tools/check_site.py` → only EN-missing failures remain.
- [ ] Commit.

### Task 3: English pages (10) + README

**Files:** `en/` counterparts per spec table, `README.md` (le-den style: pages, preview, sources, hours in 3 places, Still needed from the café).

- [ ] Fetch café's EN pages for wording; write pages.
- [ ] `python3 tools/check_site.py` → `OK`.
- [ ] Commit.

### Task 4: Browser verification

- [ ] Preview `actimuse` (port 4190); check console errors on every page; screenshot home at desktop and 375px; check nav toggle, lang switch, accordions.
- [ ] Fix and re-run `check_site.py`.
