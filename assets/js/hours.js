// "Open now / Closed" status and today's row in the hours table.
// Hours also appear in the hours tables (contact pages, footer) and the JSON-LD on
// both home pages — update all of them together.
(function () {
  // 0 = Sunday … 6 = Saturday. [open hour, close hour] or null when closed.
  var HOURS = { 0: [10, 17], 1: null, 2: null, 3: [10, 17], 4: [10, 17], 5: [10, 21], 6: [10, 21] };
  var fr = (document.documentElement.lang || "fr").slice(0, 2) === "fr";

  function montrealNow(date) {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Montreal", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(date || new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[o.weekday], hour: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
  }

  function label(h) {
    if (fr) return h + " h";
    return (h > 12 ? h - 12 : h) + (h >= 12 ? " pm" : " am");
  }

  function status(date) {
    var now = montrealNow(date);
    var today = HOURS[now.day];
    if (today && now.hour >= today[0] && now.hour < today[1]) {
      return { open: true, text: fr ? "Ouvert maintenant · jusqu’à " + label(today[1]) : "Open now · until " + label(today[1]) };
    }
    // Find the next opening.
    for (var i = 0; i < 8; i++) {
      var d = (now.day + i) % 7, h = HOURS[d];
      if (!h || (i === 0 && now.hour >= h[0])) continue;
      var when;
      if (i === 0) when = fr ? "aujourd’hui" : "today";
      else if (i === 1) when = fr ? "demain" : "tomorrow";
      else when = (fr ? ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
                      : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"])[d];
      return { open: false, text: (fr ? "Fermé · ouvre " : "Closed · opens ") + when + (fr ? " à " : " at ") + label(h[0]) };
    }
    return { open: false, text: fr ? "Fermé" : "Closed" };
  }

  function render(date) {
    var s = status(date);
    document.querySelectorAll("[data-open-status]").forEach(function (el) {
      el.textContent = s.text;
      var bar = el.closest(".open-bar");
      if (bar) bar.classList.toggle("is-closed", !s.open);
    });
    var day = montrealNow(date).day;
    document.querySelectorAll("tr[data-day]").forEach(function (tr) {
      tr.classList.toggle("is-today", Number(tr.getAttribute("data-day")) === day);
    });
  }

  window.actimuseHours = { status: status, render: render };
  render();
})();
