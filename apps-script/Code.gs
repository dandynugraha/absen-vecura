/**
 * Vecura Campus Friends 2026 — attendance endpoint.
 *
 * HOW TO INSTALL (2 minutes, done once)
 *  1. Open your attendance spreadsheet in Google Sheets.
 *  2. Extensions → Apps Script. Delete whatever is there and paste this file.
 *  3. Save, then Deploy → New deployment → gear icon → Web app.
 *       Execute as:      Me
 *       Who has access:  Anyone
 *     Deploy → Authorize access → allow.
 *  4. Copy the Web app URL (it ends with /exec) into js/config.js as `endpoint`.
 *
 * The script is BOUND to the spreadsheet, so the sheet URL/ID appears nowhere
 * in the published website.
 */

var SHEET_NAME = 'Attendance';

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

function save_(d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold')
        .setBackground('#ECFFF7').setFontColor('#073F4C');
      sh.setFrozenRows(1);
      sh.setColumnWidth(1, 150); sh.setColumnWidth(5, 190); sh.setColumnWidth(6, 230);
      sh.setColumnWidth(9, 220); sh.setColumnWidth(18, 320);
    }
    var email = String(d.email || '').toLowerCase().trim();
    var dup = false;
    if (email) {
      var last = sh.getLastRow();
      if (last > 1) {
        var vals = sh.getRange(2, 6, last - 1, 1).getValues();   // column F = Email
        var evs = sh.getRange(2, 2, last - 1, 1).getValues();    // column B = Event
        for (var i = 0; i < vals.length; i++) {
          if (String(vals[i][0]).toLowerCase().trim() === email &&
              String(evs[i][0]) === String(d.event || '')) { dup = true; break; }
        }
      }
    }
    if (dup) return { ok: true, duplicate: true };

    sh.appendRow([
      new Date(), d.event || '', d.eventDate || '', d.format || '', d.name || '', email,
      d.phone ? "'" + d.phone : '', d.institution || '', d.program || '', d.level || '',
      d.year || '', d.account || '', d.referralUsed || '', d.referralCode || '',
      d.familiarity || '', d.confidence || '', d.interest || '', d.feedback || '',
      d.consentData || '', d.consentPhoto || '', d.durationSec || '', d.device || ''
    ]);
    return { ok: true, row: sh.getLastRow() };
  } finally {
    lock.releaseLock();
  }
}
