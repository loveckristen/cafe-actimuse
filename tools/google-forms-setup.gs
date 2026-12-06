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
 * Already set up before the Adults/Kids split? Run "addAdultsKids" instead of "setup": it
 * adds the "Adults" and "Kids" questions to the existing forms (rows already in the sheets
 * stay) and prints the updated settings the same way.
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
    questions: ["Booking", "Preferred date", "Adults", "Kids", "Name", "Phone", "Email", "Language", "Message"] },
  tea: { title: "Café Actimuse — Thé de l’après-midi",
    questions: ["Booking", "Preferred date", "Seating", "Adults", "Kids", "Name", "Phone", "Email", "Language", "Message"] },
  member: { title: "Café Actimuse — Abonnements",
    questions: ["Booking", "Name", "Phone", "Email", "Language", "Message"] },
  birthday: { title: "Café Actimuse — Anniversaires & autres",
    questions: ["Booking", "Preferred date", "Adults", "Kids", "Kids' ages", "Name", "Phone", "Email", "Language", "Message"] }
};

// Question title -> field name used by booking.js
var FIELD = {
  "Booking": "type", "Preferred date": "date", "Seating": "seating", "Number of people": "people",
  "Adults": "adults", "Kids": "kids",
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

    config[key] = settingsFor(form);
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

// The settings booking.js needs for one form.
function settingsFor(form) {
  return { formAction: form.getPublishedUrl().replace(/\/viewform.*$/, "/formResponse"),
           entries: entryIds(form) };
}

// One-off update for forms made before the Adults/Kids split: finds each form in this
// account by its title, adds "Adults" and "Kids" after "Number of people" (if they aren't
// there yet), and prints the full settings block for booking.js.
function addAdultsKids() {
  var config = {};
  Object.keys(FORMS).forEach(function (key) {
    var spec = FORMS[key];
    var form = findForm(spec.title);
    if (!form) { Logger.log("Not found: " + spec.title); return; }
    if (spec.questions.indexOf("Adults") !== -1) {
      var items = form.getItems();
      var titles = items.map(function (it) { return it.getTitle(); });
      var at = titles.indexOf("Number of people");
      ["Adults", "Kids"].forEach(function (q, i) {
        if (titles.indexOf(q) !== -1) return;
        var added = form.addTextItem().setTitle(q);
        if (at !== -1) form.moveItem(added.getIndex(), at + 1 + i);
      });
    }
    config[key] = settingsFor(form);
    Logger.log(key + ": " + form.getEditUrl());
  });
  Logger.log("=====\n" + JSON.stringify(config, null, 2) + "\n=====");
}

// The form in this account with exactly this title, or null.
function findForm(title) {
  var files = DriveApp.getFilesByName(title);
  while (files.hasNext()) {
    var f = files.next();
    if (f.getMimeType() === MimeType.GOOGLE_FORMS && !f.isTrashed()) return FormApp.openById(f.getId());
  }
  return null;
}

// Clean-up after the Adults/Kids split: removes the old "Number of people" question
// from these forms, deletes its column from the response sheet (its old values go with
// it), and moves the Adults and Kids columns to where it was.
var DROP_PEOPLE_FROM = ["tea", "workshop", "birthday"];

function removeNumberOfPeople() {
  DROP_PEOPLE_FROM.forEach(function (key) {
    var form = findForm(FORMS[key].title);
    if (!form) { Logger.log("Not found: " + FORMS[key].title); return; }
    form.getItems().forEach(function (it) {
      if (it.getTitle() === "Number of people") form.deleteItem(it);
    });
    var ss = SpreadsheetApp.openById(form.getDestinationId());
    var sheet = ss.getSheets().filter(function (sh) { return !!sh.getFormUrl(); })[0];
    function headers() { return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]; }
    var col = headers().indexOf("Number of people");
    if (col !== -1) {
      // Sheets refuses to delete a column that holds form answers: clear them first.
      // If it still refuses, hide the column instead.
      if (sheet.getLastRow() > 1) sheet.getRange(2, col + 1, sheet.getLastRow() - 1, 1).clearContent();
      try {
        sheet.deleteColumn(col + 1);
        var a = headers().indexOf("Adults");
        if (a > col && headers()[a + 1] === "Kids") sheet.moveColumns(sheet.getRange(1, a + 1, 1, 2), col + 1);
      } catch (e) {
        Logger.log("Couldn't delete the column (" + e.message + "): hiding it instead.");
        sheet.hideColumns(col + 1);
      }
    }
    Logger.log(key + " columns: " + headers().join(" | "));
    var config = settingsFor(form);
    Logger.log(key + " settings:\n" + JSON.stringify(config, null, 2));
  });
}
