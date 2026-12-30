/**
 * Vecura Campus Friends 2026: attendance endpoint.
 *
 * Every event gets its OWN tab in this spreadsheet, named after the event
 * (for example "PPM Baitul Ilmi 18 Des" and "Online 23 Des"). A tab is created
 * with its headers the first time somebody submits for that event, so latecomers
 * can still fill the form days later without mixing into another event.
 *
 * HOW TO INSTALL (2 minutes, done once)
 *  1. Open your attendance spreadsheet in Google Sheets.
 *  2. Extensions / Ekstensi -> Apps Script. Delete whatever is there, paste this file.
 *  3. Save, then Deploy -> New deployment -> gear icon -> Web app.
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     Deploy -> Authorize access -> allow.
 *  4. Copy the Web app URL (it ends with /exec) into js/config.js as `endpoint`.
 *
 * AFTER CHANGING THIS FILE: Deploy -> Manage deployments -> pencil -> Version:
 * New version -> Deploy. That keeps the same /exec URL.
 *
 * The script is BOUND to the spreadsheet, so the sheet URL/ID appears nowhere
 * in the published website.
 */

var FALLBACK_SHEET = 'Attendance';

var HEADERS = [
  'Timestamp', 'Event', 'Event date', 'Format', 'Full name', 'Email', 'WhatsApp',
  'Institution', 'Faculty / Program', 'Level', 'Year', 'Vecura account',
  'Referral used', 'Referral code', 'Docking familiarity (1-5)',
  'Confidence after (1-5)', 'Wants to try first', 'Feedback',
  'Consent to report', 'Consent photo', 'Time to fill (s)', 'Device'
];

function doGet(e) {
  var p = e && e.parameter ? e.parameter : {};
  var out = { ok: false, error: 'no payload' };
  try {
    if (p.payload) out = save_(JSON.parse(p.payload));
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  var json = JSON.stringify(out);
  if (p.callback) {
    return ContentService.createTextOutput(p.callback + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var out;
  try {
    out = save_(JSON.parse(e.postData.contents));
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Google forbids : \ / ? * [ ] in a tab name, and caps it at 100 characters.
 *
 * Only `sheet` is trusted here. It used to fall back to `event`, which meant a
 * browser holding a stale draft could send an internal event id and the script
 * would happily open a junk tab named after it. Anything without a proper sheet
 * name now lands in the fallback tab, where it is easy to spot and move.
 */
function tabName_(d) {
  var raw = String(d.sheet || FALLBACK_SHEET);
  raw = raw.replace(/[:\\\/\?\*\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!raw) raw = FALLBACK_SHEET;
  return raw.length > 90 ? raw.substring(0, 90).trim() : raw;
}

/** Returns the event's tab, creating and formatting it the first time. */
function sheetFor_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold')
      .setBackground('#ECFFF7').setFontColor('#073F4C');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 240); sh.setColumnWidth(5, 190);
    sh.setColumnWidth(6, 230); sh.setColumnWidth(9, 220); sh.setColumnWidth(18, 320);
  }
  return sh;
}

function save_(d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var name = tabName_(d);
    var sh = sheetFor_(ss, name);

    // One person fills once per event. Each event has its own tab, so looking
    // at the email column of THIS tab is enough.
    var email = String(d.email || '').toLowerCase().trim();
    if (email) {
      var last = sh.getLastRow();
      if (last > 1) {
        var vals = sh.getRange(2, 6, last - 1, 1).getValues();   // column F = Email
        for (var i = 0; i < vals.length; i++) {
          if (String(vals[i][0]).toLowerCase().trim() === email) {
            return { ok: true, duplicate: true, sheet: name };
          }
        }
      }
    }

    sh.appendRow([
      new Date(), d.event || '', d.eventDate || '', d.format || '', d.name || '', email,
      d.phone ? "'" + d.phone : '', d.institution || '', d.program || '', d.level || '',
      d.year || '', d.account || '', d.referralUsed || '', d.referralCode || '',
      d.familiarity || '', d.confidence || '', d.interest || '', d.feedback || '',
      d.consentData || '', d.consentPhoto || '', d.durationSec || '', d.device || ''
    ]);
    return { ok: true, row: sh.getLastRow(), sheet: name };
  } finally {
    lock.releaseLock();
  }
}
