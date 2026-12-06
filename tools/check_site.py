#!/usr/bin/env python3
"""Checks the static site: page pairs, links, language switches, key facts.

Run from anywhere:  python3 tools/check_site.py
Prints OK, or one line per problem and exits 1.
"""
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (French page, English page)
PAGES = [
    ("index.html", "en/index.html"),
    ("atelier-libre.html", "en/drop-in-studio.html"),
    ("ateliers.html", "en/workshops.html"),
    ("the-apres-midi.html", "en/afternoon-tea.html"),
    ("anniversaires.html", "en/birthdays.html"),
    ("abonnements.html", "en/memberships.html"),
    ("menu.html", "en/menu.html"),
    ("notre-histoire.html", "en/our-story.html"),
    ("faq.html", "en/faq.html"),
    ("contact.html", "en/contact.html"),
    ("reserver.html", "en/book.html"),
]

BOOKING_TYPES = {"workshop", "tea", "birthday-spark", "birthday-wonder", "birthday-signature",
                 "member-child", "member-adult", "member-family", "other"}

# Strings that must appear in BOTH languages of a page.
FACTS = {
    "index.html": ["12320", "514 421-2323", "247", "data-open-status"],
    "atelier-libre.html": ["7 $", "10 $", "3 h"],
    "the-apres-midi.html": ["40 $", "20 $", "11 h", "13 h 30"],
    "anniversaires.html": ["247 $", "297 $", "335 $", "Spark", "Wonder", "Signature", "15 %"],
    "abonnements.html": ["25 $", "55 $", "35 $", "75 $", "195 $", "10 %"],
    "menu.html": ["2,85", "3,25", "4,75", "12,95", "9,75", "5,50", "4,25"],
    "reserver.html": ['id="booking-form"', 'name="type"', 'name="date"', 'name="seating"',
                      'name="ages"', 'name="email"', 'name="adults"', 'name="kids"',
                      # versioned, so browsers can't keep a stale copy pointing at old forms
                      "booking.js?v="],
    "contact.html": ["12320", "514 421-2323", "contact@cafeactimuse.com", "H8Z 1W2",
                     "facebook.com/CafeActimuse", "instagram.com/cafeactimuse"],
}
# English writes prices as $7 and 2.85; map French forms to English forms.
def en_form(s):
    m = re.fullmatch(r"(\d+) \$", s)
    if m:
        return "$" + m.group(1)
    m = re.fullmatch(r"(\d+),(\d\d)", s)
    if m:
        return m.group(1) + "." + m.group(2)
    if s == "15 %":
        return "15%"
    if s == "10 %":
        return "10%"
    if s == "3 h":
        return "3 hours"
    if s == "11 h":
        return "11 am"
    if s == "13 h 30":
        return "1:30 pm"
    return s


class Collector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []
        self.lang_switch = None
        self.html_lang = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.html_lang = a.get("lang")
        for key in ("href", "src"):
            if a.get(key):
                self.refs.append(a[key])
        if tag == "a" and "lang-switch" in (a.get("class") or "").split():
            self.lang_switch = a.get("href")


def main():
    problems = []
    for fr, en in PAGES:
        for page, other, lang in ((fr, en, "fr"), (en, fr, "en")):
            path = os.path.join(ROOT, page)
            if not os.path.exists(path):
                problems.append(f"missing page: {page}")
                continue
            text = open(path, encoding="utf-8").read()
            c = Collector()
            c.feed(text)
            if (c.html_lang or "").split("-")[0] != lang:
                problems.append(f"{page}: <html lang> should be {lang}")
            base = os.path.dirname(path)
            for ref in c.refs:
                if re.match(r"^(https?:|mailto:|tel:|#|data:)", ref):
                    continue
                if ref.startswith("/"):
                    problems.append(f"{page}: root-absolute path {ref}")
                    continue
                target = os.path.normpath(os.path.join(base, ref.split("#")[0].split("?")[0]))
                if not os.path.exists(target):
                    problems.append(f"{page}: broken link {ref}")
            if not c.lang_switch:
                problems.append(f"{page}: no a.lang-switch")
            else:
                target = os.path.normpath(os.path.join(base, c.lang_switch))
                if target != os.path.normpath(os.path.join(ROOT, other)):
                    problems.append(f"{page}: lang-switch goes to {c.lang_switch}, expected {other}")
            if re.search(r'href="mailto:[^"]*\?subject=', text):
                problems.append(f"{page}: booking button still uses email (mailto ?subject=)")
            for key in re.findall(r'(?:reserver|book)\.html\?type=([\w-]+)', text):
                if key not in BOOKING_TYPES:
                    problems.append(f"{page}: unknown booking type {key}")
            if 'class="nav-book"' not in text:
                problems.append(f"{page}: no Réserver/Book link in the nav")
            if "info@" in text:
                problems.append(f"{page}: uses info@ (use contact@)")
            for fact in FACTS.get(fr, []):
                want = fact if lang == "fr" else en_form(fact)
                if want not in text:
                    problems.append(f"{page}: missing fact {want!r}")
    if problems:
        print("\n".join(problems))
        sys.exit(1)
    print("OK")


if __name__ == "__main__":
    main()
