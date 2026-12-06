# Afternoon-tea date calendar — design (short)

Date: 2026-12-05 · approach picked by the user: custom calendar

**Why:** afternoon tea only happens on the 2nd Sunday of the month. Today the booking
form shows the browser's date picker and only complains at submit time, so families
can pick a day that doesn't exist for tea. They should only ever be able to pick a
2nd Sunday.

**Goals:** when the booking type is "Afternoon tea", the date field becomes a month
calendar in the site's look where only 2nd Sundays are clickable and every other
day is greyed out. **Non-goals:** live availability or sold-out seatings; changing
the date picker for workshops or birthdays. **Anti-goal:** a calendar phone or
keyboard users can't operate, or one that lets a non-2nd-Sunday through.

**Approaches:**
- *Custom calendar for tea only* — matches the request; more code. **Picked.**
- *List of the next six 2nd Sundays* — simplest and foolproof, but not a calendar.
- *Browser date picker* (today) — can't grey out individual days, so it can't do this.

**Design:**
- Workshops and birthdays keep the browser's date picker, unchanged.
- Choosing "Afternoon tea" hides the browser's date input and shows the calendar in
  its place, under the same "Date souhaitée / Preferred date" label. Switching to
  another type brings the browser's picker back. The chosen date is still sent as
  YYYY-MM-DD in the same `date` field, so the Google Forms don't change.
- The calendar opens on the month of the next 2nd Sunday that hasn't passed. ◀ ▶
  move one month, from the current month to 12 months ahead.
- Upcoming 2nd Sundays are coral-outlined buttons; the picked one is filled coral. All
  other days, and 2nd Sundays already past, are greyed and not clickable.
- Under the grid: "Choisi : dimanche 13 décembre 2026" / "Selected: Sunday,
  December 13, 2026".
- Sending without a date shows "Choisissez un 2e dimanche" / "Please pick a second
  Sunday" (the same message as today). Submitting is blocked until a date is picked.
- French and English month and weekday names come from the page's language. Weeks
  start on Sunday.
- *(My calls)* Days are real buttons with full-date labels for screen readers. Greyed
  days are disabled. The ◀ ▶ buttons are labelled "Mois précédent/suivant" /
  "Previous/next month". It works with a mouse, touch, and Tab + Enter.

**Left to the builder:** exact sizes and spacing within the existing style, the
markup structure, and `tools/check_site.py` checks for the new markup.
