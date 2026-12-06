# Adults and kids on the booking form — design (short)

Date: 2026-12-05 · approach picked by the user: separate sheet columns

**Why:** adults and children are priced differently (tea: $40 per adult, $20 per child
under 12; birthday packages include 8 children and 2 adults; workshops are for all ages).
One "number of people" doesn't tell the café what to charge.

**Goals:** tea, workshop and birthday bookings ask for adults and kids separately, and the
two numbers land in their own columns in each sheet. **Non-goals:** showing a price total;
memberships and "other question" (no headcount, as today). **Anti-goal:** losing the rows
already in the sheets, or bookings silently missing the numbers.

**Approaches:**
- *Separate "Adults" / "Kids" questions in the Google Forms* — sortable, summable columns;
  you run an updated script once. **Picked.**
- *Both numbers in the existing "Number of people" cell* — no Google changes, but they can't be added up.

**Design:**
- On the form, "Nombre de personnes / Number of people" becomes two number fields side by
  side, shown for tea, workshops and birthdays:
  - Tea and workshops: "Adultes / Adults" and "Enfants (moins de 12 ans) / Kids (under 12)".
  - Birthdays: "Adultes (2 inclus) / Adults (2 included)" and "Enfants (8 inclus) / Kids
    (8 included)".
- *(My call)* At least one person in total is required for those three types. If both fields
  are empty or 0: "Indiquez au moins une personne." / "Please enter at least one person."
- They're sent as two new form questions, "Adults" and "Kids", which become two new sheet
  columns. The old "Number of people" question and column stay, so earlier rows keep their
  numbers. New bookings leave it empty.
- Google side: a new function `addAdultsKids()` in `tools/google-forms-setup.gs`. It finds
  the workshop, tea and birthday forms in the account by title. It adds "Adults" and "Kids"
  after "Number of people" (only if they aren't already there) and logs the updated settings
  block. You run it once in the business account and paste the log back. Until then the site
  keeps sending "Number of people" (as "2 adultes, 1 enfant"), so no booking loses its numbers.
- The email fallback lists Adults and Kids too.

**Left to the builder:** layout of the two fields, check script updates.
