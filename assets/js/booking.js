// Booking form: preselects the booking type from ?type=, shows the fields that apply,
// and sends the request.
//
// Each kind of booking goes to its own Google Form (and so its own spreadsheet):
//   workshop -> forms.workshop, tea -> forms.tea, member-* -> forms.member,
//   birthday-* and other -> forms.birthday.
// A kind with no form listed falls back to forms.birthday. If no form is set at all,
// submitting opens the visitor's email app with every answer filled in.
// To set these up, run tools/google-forms-setup.gs (see README, "Booking form") and
// paste the block it prints into `forms` below.
var BOOKING_CONFIG = {
  email: "contact@cafeactimuse.com",
  // Demo forms in the web studio's Google account, created by
  // tools/google-forms-setup.gs. Swap in the café's own forms before launch.
  forms: {
    "workshop": {
      "formAction": "https://docs.google.com/forms/d/e/1FAIpQLScd_QmUh3j219OhvTuqoXQShS4FVf7YvISZK0weXl5G9UudFg/formResponse",
      "entries": {
        "type": "entry.1314319814",
        "date": "entry.127511429",
        "people": "entry.1898522223",
        "adults": "entry.1451660003",
        "kids": "entry.1106834195",
        "name": "entry.260918398",
        "phone": "entry.412501263",
        "email": "entry.2086813395",
        "lang": "entry.571300587",
        "message": "entry.2039367898"
      }
    },
    "tea": {
      "formAction": "https://docs.google.com/forms/d/e/1FAIpQLSd1Xdn1447zYcmMli-o1cCcdSlsqshl9sXzRngyhW5FGGIKFg/formResponse",
      "entries": {
        "type": "entry.923505914",
        "date": "entry.408404473",
        "seating": "entry.1914047895",
        "people": "entry.1002860584",
        "adults": "entry.1891152200",
        "kids": "entry.805639364",
        "name": "entry.532092951",
        "phone": "entry.1041312806",
        "email": "entry.1193323067",
        "lang": "entry.132713107",
        "message": "entry.1834098359"
      }
    },
    "member": {
      "formAction": "https://docs.google.com/forms/d/e/1FAIpQLSd1efnhGItKT_0wlFtfPtTZZI99TUffaZoUnvJn9cAFyoH9bw/formResponse",
      "entries": {
        "type": "entry.646264008",
        "name": "entry.896595578",
        "phone": "entry.616562646",
        "email": "entry.64278898",
        "lang": "entry.715357978",
        "message": "entry.1813266939"
      }
    },
    "birthday": {
      "formAction": "https://docs.google.com/forms/d/e/1FAIpQLScKItuw3MGNUfDvAUK7SYJON3XZcPH_exM5aRZe5pRvNjdOVA/formResponse",
      "entries": {
        "type": "entry.2079235434",
        "date": "entry.713444601",
        "people": "entry.548288636",
        "adults": "entry.1204315378",
        "kids": "entry.1463443085",
        "ages": "entry.1562550387",
        "name": "entry.1286530467",
        "phone": "entry.343207057",
        "email": "entry.1266552042",
        "lang": "entry.509415460",
        "message": "entry.425200489"
      }
    }
  }
};

// Which form a booking type goes to.
function bookingFormFor(type) {
  var f = BOOKING_CONFIG.forms || {};
  var key = type === "workshop" ? "workshop" : type === "tea" ? "tea"
          : type.indexOf("member-") === 0 ? "member" : "birthday";
  return (f[key] && f[key].formAction) ? f[key] : (f.birthday && f.birthday.formAction ? f.birthday : null);
}

(function () {
  var form = document.getElementById("booking-form");
  if (!form) return;
  var fr = (document.documentElement.lang || "fr").slice(0, 2) === "fr";
  var T = fr ? {
    teaDate: "Le thé de l’après-midi a lieu le 2e dimanche du mois. Choisissez un 2e dimanche.",
    pastDate: "Choisissez une date à venir.",
    subject: "Demande de réservation — ",
    sending: "Envoi…",
    failed: "L’envoi n’a pas fonctionné. Réessayez, ou appelez-nous au 514 421-2323.",
    mailNote: "Votre application de courriel s’est ouverte avec votre demande. Il ne reste qu’à l’envoyer !",
    teaPick: "Choisissez un 2e dimanche.",
    picked: "Choisi : ",
    prevMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    onePerson: "Indiquez au moins une personne.",
    count: function (a, k) {
      return [a ? a + (a > 1 ? " adultes" : " adulte") : "", k ? k + (k > 1 ? " enfants" : " enfant") : ""]
        .filter(Boolean).join(", ");
    },
    labels: { type: "Réservation", date: "Date souhaitée", seating: "Service", adults: "Adultes", kids: "Enfants",
              ages: "Âge des enfants", name: "Nom", phone: "Téléphone", email: "Courriel", message: "Message" }
  } : {
    teaDate: "Afternoon tea is on the second Sunday of the month. Please pick a second Sunday.",
    pastDate: "Please pick an upcoming date.",
    subject: "Booking request — ",
    sending: "Sending…",
    failed: "That didn’t go through. Please try again, or call us at 514 421-2323.",
    mailNote: "Your email app opened with your request. Just hit send!",
    teaPick: "Please pick a second Sunday.",
    picked: "Selected: ",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    onePerson: "Please enter at least one person.",
    count: function (a, k) {
      return [a ? a + (a > 1 ? " adults" : " adult") : "", k ? k + (k > 1 ? " kids" : " kid") : ""]
        .filter(Boolean).join(", ");
    },
    labels: { type: "Booking", date: "Preferred date", seating: "Seating", adults: "Adults", kids: "Kids",
              ages: "Kids’ ages", name: "Name", phone: "Phone", email: "Email", message: "Message" }
  };

  var type = form.elements.type;
  var date = form.elements.date;
  var seating = form.elements.seating;
  var ages = form.elements.ages;
  var adults = form.elements.adults;
  var kids = form.elements.kids;
  var peopleField = document.getElementById("people-field");
  [adults, kids].forEach(function (el) {
    var lab = form.querySelector('label[for="' + el.id + '"]');
    lab.setAttribute("data-label-default", lab.textContent);
  });
  var thanks = document.getElementById("booking-thanks");
  var status = document.getElementById("booking-status");
  var submit = form.querySelector('button[type="submit"]');

  // Preselect from ?type=
  var wanted = new URLSearchParams(location.search).get("type");
  if (wanted && type.querySelector('option[value="' + wanted.replace(/[^\w-]/g, "") + '"]')) type.value = wanted;

  // Earliest date: today (local).
  var now = new Date();
  var todayIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  date.min = todayIso;

  function show(el, on) {
    var wrap = el.closest(".field");
    wrap.hidden = !on;
    el.disabled = !on;
    el.required = on && el.hasAttribute("data-required-when-shown");
  }

  function isSecondSunday(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.getDay() === 0 && d.getDate() >= 8 && d.getDate() <= 14;
  }

  // ---- Afternoon-tea calendar: only upcoming 2nd Sundays can be picked. ----
  // It writes YYYY-MM-DD into the regular date input, which stays the field that's sent.
  var loc = fr ? "fr-CA" : "en-CA";
  var MONTHS_AHEAD = 12;
  function toIso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function secondSunday(y, m) {
    var d = new Date(y, m, 1, 12);
    d.setDate(1 + (7 - d.getDay()) % 7 + 7);
    return d;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var dateLabel = form.querySelector('label[for="f-date"]');
  dateLabel.id = "f-date-label";
  var cal = document.createElement("div");
  cal.className = "tea-cal";
  cal.hidden = true;
  cal.setAttribute("role", "group");
  cal.setAttribute("aria-labelledby", "f-date-label");
  cal.innerHTML =
    '<div class="tea-cal-head">' +
      '<button type="button" class="tea-cal-nav" data-step="-1" aria-label="' + T.prevMonth + '">‹</button>' +
      '<span class="tea-cal-month" aria-live="polite"></span>' +
      '<button type="button" class="tea-cal-nav" data-step="1" aria-label="' + T.nextMonth + '">›</button>' +
    '</div>' +
    '<div class="tea-cal-grid"></div>' +
    '<p class="tea-cal-picked"></p>' +
    '<p class="tea-cal-error" role="alert"></p>';
  date.insertAdjacentElement("afterend", cal);
  var calGrid = cal.querySelector(".tea-cal-grid");
  var calMonth = cal.querySelector(".tea-cal-month");
  var calPicked = cal.querySelector(".tea-cal-picked");
  var calError = cal.querySelector(".tea-cal-error");
  var calNav = cal.querySelectorAll(".tea-cal-nav");
  var calOffset = 0; // months after the current month

  function monthAt(offset) { return new Date(now.getFullYear(), now.getMonth() + offset, 1, 12); }

  function renderCal() {
    var first = monthAt(calOffset);
    var y = first.getFullYear(), m = first.getMonth();
    calMonth.textContent = cap(first.toLocaleDateString(loc, { month: "long", year: "numeric" }));
    calNav[0].disabled = calOffset <= 0;
    calNav[1].disabled = calOffset >= MONTHS_AHEAD;
    var teaIso = toIso(secondSunday(y, m));
    var html = "";
    for (var i = 0; i < 7; i++) {
      html += '<span class="tea-cal-wd" aria-hidden="true">' +
        new Date(2026, 0, 4 + i).toLocaleDateString(loc, { weekday: "short" }).replace(".", "") + "</span>";
    }
    for (var b = 0; b < first.getDay(); b++) html += '<span aria-hidden="true"></span>';
    var days = new Date(y, m + 1, 0).getDate();
    for (var d = 1; d <= days; d++) {
      var dayIso = toIso(new Date(y, m, d, 12));
      if (dayIso === teaIso && dayIso >= todayIso) {
        var full = new Date(y, m, d, 12).toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
        var on = date.value === dayIso;
        html += '<button type="button" class="tea-cal-day" data-date="' + dayIso + '" aria-label="' + full +
          '" aria-pressed="' + on + '">' + d + "</button>";
      } else {
        html += '<span class="tea-cal-off" aria-hidden="true">' + d + "</span>";
      }
    }
    calGrid.innerHTML = html;
    calPicked.textContent = date.value
      ? T.picked + new Date(date.value + "T12:00:00").toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
      : "";
  }

  // Open on the month of the picked date, or else of the next 2nd Sunday.
  function calHome() {
    if (date.value) {
      var p = new Date(date.value + "T12:00:00");
      calOffset = (p.getFullYear() - now.getFullYear()) * 12 + p.getMonth() - now.getMonth();
    } else {
      calOffset = toIso(secondSunday(now.getFullYear(), now.getMonth())) >= todayIso ? 0 : 1;
    }
  }

  cal.addEventListener("click", function (e) {
    var nav = e.target.closest(".tea-cal-nav");
    if (nav && !nav.disabled) {
      calOffset = Math.max(0, Math.min(MONTHS_AHEAD, calOffset + Number(nav.getAttribute("data-step"))));
      renderCal();
      return;
    }
    var day = e.target.closest(".tea-cal-day");
    if (day) {
      date.value = day.getAttribute("data-date");
      calError.textContent = "";
      renderCal();
      var again = cal.querySelector('.tea-cal-day[data-date="' + date.value + '"]');
      if (again) again.focus();
    }
  });

  function sync() {
    var v = type.value;
    var tea = v === "tea";
    show(seating, tea);
    show(ages, v.indexOf("birthday-") === 0);
    var needsDate = tea || v.indexOf("birthday-") === 0 || v === "workshop";
    show(date, needsDate || v === "");
    // Adults and kids: not for memberships or questions. Birthday labels say what's included.
    var people = v.indexOf("member-") !== 0 && v !== "other";
    peopleField.hidden = !people;
    adults.disabled = kids.disabled = !people;
    [adults, kids].forEach(function (el) {
      var lab = form.querySelector('label[for="' + el.id + '"]');
      lab.textContent = lab.getAttribute(v.indexOf("birthday-") === 0 ? "data-label-birthday" : "data-label-default");
    });
    // Tea: the calendar replaces the browser's date picker (and checks the date itself).
    date.hidden = tea;
    cal.hidden = !tea;
    if (tea) {
      date.required = false;
      if (date.value && (date.value < todayIso || !isSecondSunday(date.value))) date.value = "";
      calError.textContent = "";
      calHome();
      renderCal();
    }
    checkDate();
    checkPeople();
  }

  function num(el) { return Math.max(0, parseInt(el.value, 10) || 0); }

  // Tea, workshops and birthdays need at least one person in total.
  function checkPeople() {
    var v = type.value;
    var needs = v === "tea" || v === "workshop" || v.indexOf("birthday-") === 0;
    adults.setCustomValidity(needs && num(adults) + num(kids) < 1 ? T.onePerson : "");
  }

  function checkDate() {
    var msg = "";
    if (date.value && date.value < todayIso) msg = T.pastDate;
    else if (type.value === "tea" && date.value && !isSecondSunday(date.value)) msg = T.teaDate;
    date.setCustomValidity(msg);
  }

  type.addEventListener("change", sync);
  date.addEventListener("input", checkDate);
  adults.addEventListener("input", checkPeople);
  kids.addEventListener("input", checkPeople);
  sync();

  function answers() {
    var out = [];
    ["type", "date", "seating", "adults", "kids", "ages", "name", "phone", "email", "message"].forEach(function (k) {
      var el = form.elements[k];
      if (!el || el.disabled || !el.value) return;
      var val = el.tagName === "SELECT" ? el.options[el.selectedIndex].text : el.value;
      out.push([k, val]);
    });
    return out;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    checkDate();
    checkPeople();
    if (type.value === "tea" && !date.value) {
      calError.textContent = T.teaPick;
      (cal.querySelector(".tea-cal-day") || cal.querySelector(".tea-cal-nav:not([disabled])")).focus();
      return;
    }
    if (!form.reportValidity()) return;
    var list = answers();
    var typeText = type.options[type.selectedIndex].text;
    status.textContent = "";

    var target = bookingFormFor(type.value);
    if (target) {
      var body = new URLSearchParams();
      list.forEach(function (kv) {
        var id = target.entries[kv[0]];
        if (id) body.append(id, kv[1]);
      });
      // Forms without Adults/Kids questions yet: put both numbers in "Number of people".
      if (!target.entries.adults && target.entries.people && !adults.disabled && (num(adults) || num(kids))) {
        body.append(target.entries.people, T.count(num(adults), num(kids)));
      }
      if (target.entries.lang) body.append(target.entries.lang, fr ? "FR" : "EN");
      submit.disabled = true;
      submit.textContent = T.sending;
      // Google Forms doesn't allow reading the response (no-cors), so a network
      // failure is the only error we can detect.
      fetch(target.formAction, { method: "POST", mode: "no-cors", body: body })
        .then(function () {
          form.hidden = true;
          thanks.hidden = false;
          thanks.focus();
        })
        .catch(function () {
          status.textContent = T.failed;
          submit.disabled = false;
          submit.textContent = submit.getAttribute("data-label");
        });
      return;
    }

    // Not connected yet: open the visitor's email app with the answers filled in.
    var lines = list.map(function (kv) { return T.labels[kv[0]] + (fr ? " : " : ": ") + kv[1]; });
    location.href = "mailto:" + BOOKING_CONFIG.email +
      "?subject=" + encodeURIComponent(T.subject + typeText) +
      "&body=" + encodeURIComponent(lines.join("\n"));
    status.textContent = T.mailNote;
  });
})();
