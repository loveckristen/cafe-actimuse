# Birthday page: Instagram Reel — design (short)

Date: 2026-12-05 · approved by the user

**Why:** the birthday page lists packages but shows no real party. The café's own Reel
(https://www.instagram.com/p/DflHLS-KDKU/: slime, experiments, snacks) shows parents
what a party looks like.

**Goals:** play the Reel on the birthday page in both languages, without slowing the page.
**Non-goals:** an Instagram feed; captions or likes. **Anti-goal:** an Instagram script
running on the whole page, or a blank box when the embed fails.

**Approaches:** plain lazy-loaded embed iframe (**picked**: visible right away, no
Instagram script on our page); Instagram's `embed.js` (heavier, loads their script);
click-to-load card (most private, but the owners would see an empty card).

**Design:** a new `.split` section between the packages and "On réserve ?". Text on the
left (heading, two lines drawn from the package facts, a "Réserver une fête" / "Book a
party" button). On the right, the Reel in an `<iframe src="…/embed/" loading="lazy">`
with a "Voir sur Instagram → / View on Instagram →" link under it. It stacks on phones.

**Left to the builder:** frame size and wording.
