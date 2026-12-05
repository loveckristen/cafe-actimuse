# Booking form — design (short)

Date: 2026-12-05 · approved by the user (with Google Forms as the backend)

**Why:** booking by email is easy to lose track of. Requests should land as rows in one
place, and families should get one simple form instead of writing an email.

**Goals:** one booking page per language; every "book" button opens it with the right
option chosen; requests go to a Google Sheet via Google Forms once the café connects it;
the form works today (before it's connected).
**Non-goals:** payments, live availability, a calendar. **Anti-goal:** a form that silently
drops requests.

**Approaches considered:** Tally vs Google Forms as the backend — the user picked
**Google Forms** (free, the café likely has a Google account, responses go to a Sheet).
Embedding Google's own form page was ruled out: it doesn't match the site and can't be
pre-selected per button as cleanly. So the site has its own form in its own look and
posts to the Google Form's `formResponse` endpoint.

**Design:**
- Pages: `reserver.html` (FR) and `en/book.html` (EN); a coral "Réserver / Book" pill in
  the header nav on every page.
- Fields: booking type (workshop, afternoon tea, birthday Spark/Wonder/Signature,
  membership child/adult/family, other question), preferred date, tea seating
  (11 h / 13 h 30, tea only, date must be a 2nd Sunday), number of people, kids' ages
  (birthdays only), name, phone, email, message.
- `?type=<key>` preselects the type. Keys: `workshop`, `tea`, `birthday-spark`,
  `birthday-wonder`, `birthday-signature`, `member-child`, `member-adult`,
  `member-family`, `other`.
- Submitting: if `assets/js/booking.js` has a Google Form `formAction` and entry IDs set,
  POST there (`no-cors`) and show a thank-you message. Otherwise open the visitor's email
  app with every answer filled in (mailto to contact@) — works today.
- Plain contact links (footer, FAQ, Contact page) stay as email.
- README explains how the café creates the Google Form (all short-answer / paragraph
  questions) and copies its entry IDs into `booking.js` *(my call: short-answer questions
  so the site's labels never have to match Google's option text exactly)*.

**Left to the builder:** layout within the existing look, wording, validation messages.
