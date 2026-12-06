# Afternoon-tea calendar Implementation Plan

> Executed natively in the same session (the user said "build it"). Steps use checkbox syntax.

**Goal:** When the booking type is afternoon tea, replace the date input with a calendar where only upcoming 2nd Sundays can be picked.

**Architecture:** `assets/js/booking.js` builds the calendar once, next to `#f-date`. `sync()` toggles it for `type === "tea"`. The calendar writes YYYY-MM-DD into the existing `#f-date` input, which stays the submitted field. No HTML page changes except the script/CSS version bumps.

**Tech Stack:** vanilla JS, CSS in `assets/css/style.css`, `tools/check_site.py`.

**Spec:** `docs/superpowers/specs/2026-12-05-tea-calendar-design.md`

## Global Constraints
- Weeks start on Sunday. Months span from the current month to 12 months ahead.
- Missing-date message: FR "Choisissez un 2e dimanche." / EN "Please pick a second Sunday."
- Selected line: FR "Choisi : <date fr-CA long>" / EN "Selected: <date en-CA long>".
- Nav labels: "Mois précédent" / "Mois suivant", "Previous month" / "Next month".
- Bump `booking.js?v=3` and `style.css?v=9` everywhere they appear.

## Review Focus
- If today is the 2nd Sunday itself, it stays pickable (not "past").
- Switching tea → workshop → tea keeps the picked tea date only if it is still a 2nd Sunday; workshop shows the native input again, with its value intact.
- Submitting tea with no date: the form is blocked, the message shows, and focus goes to the calendar. No silent failure on a hidden input.
- `?type=tea` deep link: the calendar shows on page load.
- On a 375px phone, the grid fits without horizontal scroll.

---

### Task 1: Calendar in booking.js + styles
**Files:** modify `assets/js/booking.js`, `assets/css/style.css`, `reserver.html`, `en/book.html` (version bumps), all pages that use `style.css?v=8`.
- [ ] Add `secondSunday(year, month) -> Date`, and `buildTeaCalendar()` rendering into `<div class="tea-cal" role="group" aria-labelledby="f-date-label">`.
- [ ] In `sync()`, for tea: hide the native input, show the calendar, clear the date if it isn't a 2nd Sunday. Otherwise the reverse.
- [ ] On submit for tea with an empty date: show the message in `.tea-cal-error`, focus the first enabled day, and stop.
- [ ] Add CSS for `.tea-cal` (grid of 7, 40px day buttons, coral outline for available, coral fill for selected, greyed disabled).

### Task 2: Checks
**Files:** modify `tools/check_site.py`.
- [ ] Assert `booking.js?v=` appears on reserver/book (so the stale-cache bug can't return).
- [ ] Run `python3 tools/check_site.py` → expect `OK`.

### Task 3: Browser verification, commit, push
- [ ] Preview `actimuse`, test ?type=tea (FR and EN): greyed days, picking, month nav, switching types, empty submit, then a real tea submission landing in the tea sheet. Test a 375px phone width.
- [ ] Commit and push.
