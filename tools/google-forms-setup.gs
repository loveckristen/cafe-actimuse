/**
 * Café Actimuse — creates the booking Google Forms (one per kind of booking), each
 * with its own response spreadsheet, and prints the settings to paste into
 * assets/js/booking.js.
 *
 * How to run (in the Google account that should receive bookings):
 *   1. Go to https://script.google.com and click "New project".
 *   2. Delete the sample code, paste this whole file, and click Save.
 *   3. Choose the function "setup" and click Run. Google asks you to authorize the
 *      script (it needs to create forms and spreadsheets in your Drive): allow it.
 *   4. Open "Execution log" and copy the block between the ===== lines into
 *      BOOKING_CONFIG.forms in assets/js/booking.js.
 *
 * Optional: put existing form IDs in REUSE to rebuild/rename those forms instead of
 * creating new ones (a form's ID is in its edit URL: /forms/d/<ID>/edit).
 */

var REUSE = {
  // workshop: "13DbPuc6h1MPHxO1RfCD_Nw2Mmkd5P6vt_z--fkjYVwY",
  // birthday: "1Ye9pu1FpU88SC3E23-qqpC2heOd2vlXEXKZ9-OLVhb0",
};

// Make each response spreadsheet viewable by anyone with its link (for showing the
// café owner a demo). Turn OFF before real customers use the forms: the sheets then
// hold their names, emails and phone numbers.
var SHARE_SHEETS_BY_LINK = true;

// Forms in REUSE listed here keep their questions (and so their entry IDs and
// existing responses); they're only renamed.
var KEEP_QUESTIONS = { birthday: true };

var FORMS = {
  workshop: { title: "Café Actimuse — Ateliers",
    questions: ["Booking", "Preferred date", "Number of people", "Name", "Phone", "Email", "Language", "Message"] },
  tea: { title: "Café Actimuse — Thé de l’après-midi",
    questions: ["Booking", "Preferred date", "Seating", "Number of people", "Name", "Phone", "Email", "Language", "Message"] },
  member: { title: "Café Actimuse — Abonnements",
    questions: ["Booking", "Name", "Phone", "Email", "Language", "Message"] },
  birthday: { title: "Café Actimuse — Anniversaires & autres",
    questions: ["Booking", "Preferred date", "Number of people", "Kids' ages", "Name", "Phone", "Email", "Language", "Message"] }
};

// Question title -> field name used by booking.js
var FIELD = {
  "Booking": "type", "Preferred date": "date", "Seating": "seating", "Number of people": "people",
  "Kids' ages": "ages", "Name": "name", "Phone": "phone", "Email": "email",
  "Language": "lang", "Message": "message"
};

function setup() {
  var config = {};
  var sheets = {};
  Object.keys(FORMS).forEach(function (key) {
    var spec = FORMS[key];
    var reused = !!REUSE[key];
    var form = reused ? FormApp.openById(REUSE[key]) : FormApp.create(spec.title);
    form.setTitle(spec.title);
    DriveApp.getFileById(form.getId()).setName(spec.title);

    if (!(reused && KEEP_QUESTIONS[key])) {
      form.getItems().forEach(function (item) { form.deleteItem(item); });
      spec.questions.forEach(function (q) {
        if (q === "Message") form.addParagraphTextItem().setTitle(q);
        else form.addTextItem().setTitle(q);
      });
    }

    var hasSheet = false;
    try { form.getDestinationId(); hasSheet = true; } catch (e) { hasSheet = false; }
    if (!hasSheet) {
      var sheet = SpreadsheetApp.create(spec.title + " (réponses)");
      form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
    }

    var sheetId = form.getDestinationId();
    if (SHARE_SHEETS_BY_LINK) {
      DriveApp.getFileById(sheetId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
    sheets[key] = "https://docs.google.com/spreadsheets/d/" + sheetId + "/edit";

    form.setAcceptingResponses(true);
    if (typeof form.setPublished === "function") {
      try { form.setPublished(true); } catch (e) { /* older forms are always published */ }
    }

    config[key] = { formAction: form.getPublishedUrl().replace(/\/viewform.*$/, "/formResponse"),
                    entries: entryIds(form) };
    Logger.log(key + ": " + form.getEditUrl());
  });

  Logger.log("=====\n" + JSON.stringify(config, null, 2) + "\n=====");
  Logger.log("Response sheets" + (SHARE_SHEETS_BY_LINK ? " (view-only link sharing ON)" : "") + ":\n" +
             JSON.stringify(sheets, null, 2));
}

// Entry IDs (entry.NNN) for each text question, read from a pre-filled link.
function entryIds(form) {
  var items = form.getItems().filter(function (it) {
    return it.getType() === FormApp.ItemType.TEXT || it.getType() === FormApp.ItemType.PARAGRAPH_TEXT;
  });
  var resp = form.createResponse();
  items.forEach(function (it, i) {
    var r = it.getType() === FormApp.ItemType.TEXT
      ? it.asTextItem().createResponse("v" + i)
      : it.asParagraphTextItem().createResponse("v" + i);
    resp.withItemResponse(r);
  });
  var url = resp.toPrefilledUrl();
  var out = {};
  items.forEach(function (it, i) {
    var m = url.match(new RegExp("entry\\.(\\d+)=v" + i + "(&|$)"));
    var field = FIELD[it.getTitle()];
    if (m && field) out[field] = "entry." + m[1];
  });
  return out;
}
