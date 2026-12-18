/**
 * RSVP backend for "Sat Nights at Vish".
 * Bound to a Google Sheet. Each RSVP becomes (or updates) one row, keyed by name.
 *
 * The website calls this with a <script> tag (JSONP) because Google's /exec endpoint does not send
 * CORS headers, so a normal fetch() from github.io is blocked by browsers.
 *
 * Setup: see README.md → "RSVP backend". The private address lives in
 * Project Settings → Script properties → ADDRESS (NOT in this file, NOT in the repo).
 */
var SHEET_NAME = 'RSVPs';
var STATUSES = ['pre+post', 'post', 'maybe', 'no'];

// Website → GET /exec?callback=fn&name=..&status=..&guests=..&note=..&website=..
function doGet(e) {
  var p = (e && e.parameter) || {};
  var result = p.name ? saveRsvp(p) : { ok: true, service: 'sat-nights-at-vish rsvp' };
  return respond(result, p.callback);
}

// Kept for direct POST callers (curl / server-side). Browsers use doGet.
function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return respond({ ok: false, error: 'Bad request' }); }
  return respond(saveRsvp(d));
}

function saveRsvp(d) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    if (d.website) return { ok: true };                  // honeypot tripped: pretend success, store nothing

    var name = clean(d.name, 60);
    if (!name) return { ok: false, error: 'Name is required' };
    var status = STATUSES.indexOf(d.status) >= 0 ? d.status : 'maybe';
    var guests = Math.max(0, Math.min(5, parseInt(d.guests, 10) || 0));
    var note = clean(d.note, 140);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Updated', 'Name', 'Plan', 'Plus-ones', 'Note']);
      sh.setFrozenRows(1);
    }

    // Same name again = update the existing row instead of adding a duplicate.
    var row = [new Date(), name, status, guests, note];
    var names = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues() : [];
    var at = -1;
    for (var i = 0; i < names.length; i++) {
      if (String(names[i][0]).toLowerCase() === name.toLowerCase()) { at = i; break; }
    }
    if (at >= 0) sh.getRange(at + 2, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);

    var address = status === 'no' ? '' : (PropertiesService.getScriptProperties().getProperty('ADDRESS') || '');
    return { ok: true, address: address };
  } catch (err) {
    return { ok: false, error: 'Something went wrong' };
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

// Trim, cap length, and stop spreadsheet formula injection (=, +, -, @ at the start).
function clean(v, max) {
  var s = String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// JSONP when a (safe) callback name is given, plain JSON otherwise.
function respond(obj, callback) {
  var json = JSON.stringify(obj);
  if (callback && /^[A-Za-z_$][A-Za-z0-9_$]{0,60}$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
