# Booking form — implementation plan (short)

Spec: `docs/superpowers/specs/2026-12-05-booking-form-design.md`

1. Extend `tools/check_site.py`: add the `reserver.html` / `en/book.html` pair; fail if any
   page still has a `mailto:` link with a `?subject=` (booking buttons must use the form);
   every `reserver.html?type=` / `book.html?type=` key must be one of the spec's keys;
   every page has a `.nav-book` link. Run → FAIL.
2. `assets/js/booking.js`: `CONFIG = {formAction, entries:{type,date,seating,people,ages,name,phone,email,message}}`;
   preselect from `?type`; show seating (tea) / ages (birthdays); tea date must be a 2nd
   Sunday; submit → Google Form POST (no-cors) + thank-you, else mailto fallback.
3. Booking pages (built from `contact.html` as template) + CSS for the form and nav pill.
4. Replace booking mailto buttons with `reserver.html?type=…` (FR) / `book.html?type=…` (EN);
   add the nav pill on all pages; bump `style.css?v=`.
5. README: how to create the Google Form and paste its IDs. Run check → OK; verify in
   preview (preselect, conditional fields, tea validation, mailto fallback, phone width);
   commit, push, confirm live.
