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
    labels: { type: "Réservation", date: "Date souhaitée", seating: "Service", people: "Nombre de personnes",
              ages: "Âge des enfants", name: "Nom", phone: "Téléphone", email: "Courriel", message: "Message" }
  } : {
    teaDate: "Afternoon tea is on the second Sunday of the month. Please pick a second Sunday.",
    pastDate: "Please pick an upcoming date.",
    subject: "Booking request — ",
    sending: "Sending…",
    failed: "That didn’t go through. Please try again, or call us at 514 421-2323.",
    mailNote: "Your email app opened with your request. Just hit send!",
    labels: { type: "Booking", date: "Preferred date", seating: "Seating", people: "Number of people",
              ages: "Kids’ ages", name: "Name", phone: "Phone", email: "Email", message: "Message" }
  };

  var type = form.elements.type;
  var date = form.elements.date;
  var seating = form.elements.seating;
  var ages = form.elements.ages;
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

  function sync() {
    var v = type.value;
    show(seating, v === "tea");
    show(ages, v.indexOf("birthday-") === 0);
    var needsDate = v === "tea" || v.indexOf("birthday-") === 0 || v === "workshop";
    show(date, needsDate || v === "");
    show(form.elements.people, v.indexOf("member-") !== 0 && v !== "other");
    checkDate();
  }

  function checkDate() {
    var msg = "";
    if (date.value && date.value < todayIso) msg = T.pastDate;
    else if (type.value === "tea" && date.value && !isSecondSunday(date.value)) msg = T.teaDate;
    date.setCustomValidity(msg);
  }

  type.addEventListener("change", sync);
  date.addEventListener("input", checkDate);
  sync();

  function answers() {
    var out = [];
    ["type", "date", "seating", "people", "ages", "name", "phone", "email", "message"].forEach(function (k) {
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
