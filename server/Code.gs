// אנשי השטח - סקריפט האתר. להדביק ב-Apps Script של גיליון Google Sheets (מחליף את כל הקוד הקודם).
// 1. הרשמה לטיול: הדפדפן בונה PDF חתום, והסקריפט שולח אותו במייל ורושם שורה בגיליון הראשון.
// 2. לוח מכירות: מודעות בלשונית "מודעות", תמונות בתיקייה בדרייב.
//    כל מודעה חדשה מגיעה במייל עם כפתורי "אישור" ו"דחייה". מודעה נשארת עד שהמוכר מסמן נמכר או מוחק (אפשר להגביל ב-DAYS).
//    המוכר מקבל קישור ניהול אישי לעריכה, מחיקה וסימון כנמכר.
var TO = 'shetachpeople@gmail.com';
// כתובת הפריסה הנוכחית, נקבעת אוטומטית (משמשת לכפתורי האישור במייל)
var EXEC = (function () { try { return ScriptApp.getService().getUrl(); } catch (e) { return ''; } })() ||
  'https://script.google.com/macros/s/AKfycbzNcqeK4F5dBzrlxob9coQaGiE4Ac9bsMq9M2d0bl1pTDBPDb-iSyz6UNFonVtOekpqHQ/exec';
var VERSION = 'site-36';
// מזהה הכניסה עם Google (Client ID). ריק = כניסה עם גוגל כבויה
var CLIENT_ID = '120010681947-64m25tubblcmr7kc3g5kbtbmiq8r2spl.apps.googleusercontent.com';
var SITE = 'https://anshei-hashetach.onrender.com/market.html';
var SHEET = 'מודעות';
var FOLDER = 'לוח מכירות - תמונות';
var DAYS = 0; // תוקף מודעה בימים. 0 = בלי הגבלת זמן (כרגע). להחזרת הגבלה: למשל 30
var HEAD = ['מזהה', 'תאריך', 'סטטוס', 'קטגוריה', 'יצרן', 'דגם / שם', 'שנה', 'ק"מ / שעות', 'יחידה', 'מצב', 'מחיר', 'אזור', 'תיאור', 'טלפון', 'תמונות', 'מפתח ניהול', 'מייל'];
var CATS = { utv: 'רכב שטח', atv: 'טרקטורון', moto: 'אופנוע שטח', trl: 'נגררים', acc: 'אביזרים' };
var COL = { id: 1, date: 2, status: 3, pics: 15, token: 16, email: 17 };

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.action === 'listings') return json({ ok: true, items: listings() });
    if (p.action === 'regInfo') return json({ ok: true, closed: closedTrips(), info: publicTripInfo() });
    if (p.action === 'prices') return json({ ok: true, prices: priceMap() });
    if (p.action === 'adImg') return json(adImage(p.id));
    if (p.action === 'approve' || p.action === 'reject') return adminPage(p);
  } catch (err) { console.error(err); return json({ ok: false, error: String(err.message || err) }); }
  return ContentService.createTextOutput('OK - הסקריפט פעיל (' + VERSION + ')');
}

function doPost(e) {
  try {
    if (!e.postData || e.postData.contents.length > 12000000) throw new Error('size');
    var d = JSON.parse(e.postData.contents);
    if (!d.idToken && e.parameter && e.parameter.idToken) d.idToken = e.parameter.idToken; // חיבור צוצי: המפתח מגיע בכתובת
    switch (d.action) {
      case 'listing': return json(newListing(d));
      case 'get': return json(getMine(d));
      case 'update': return json(updateListing(d));
      case 'sold': return json(setStatusMine(d, 'נמכר'));
      case 'delete': return json(setStatusMine(d, 'נמחק'));
      case 'mine': return json(myListings(d));
      case 'myRegs': return json(myRegs(d));
      case 'hello': return json(hello(d));
      case 'session': return json(newSession(d));
      case 'termsStatus': return json(termsStatus(d));
      case 'stats': return json(stats(d));
      case 'click': return json(logClick(d));
      case 'adminData': return json(adminData(d));
      case 'adminSet': return json(adminSet(d));
      case 'cancelReg': return json(cancelReg(d));
      case 'adminReg': return json(adminReg(d));
      case 'adminLock': return json(adminLock(d));
      case 'adminPrice': return json(adminPrice(d));
      case 'adminMeal': return json(adminMeal(d));
      case 'adminTrip': return json(adminTrip(d));
      case 'adminNames': return json(adminNames(d));
      case 'adminPerson': return json(adminPerson(d));
      case 'adminFlag': return json(adminFlag(d));
      case 'approve': case 'reject': return json(adminAct(d.action, d.id, d.k));
    }
    return register(d);
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: String(err.message || err) });
  }
}

/* ---------- הרשמה לטיול (כמו קודם) ---------- */
// התקנון נחתם פעם אחת לכל משתמש. לשונית "תקנונים": תאריך, מייל, שם, טלפון
function termsSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('תקנונים');
  if (!sh) { sh = ss.insertSheet('תקנונים'); sh.appendRow(['תאריך חתימה', 'מייל', 'שם', 'טלפון']); sh.setFrozenRows(1); }
  if (sh.getLastColumn() < 7) sh.getRange(1, 5, 1, 3).setValues([['יצרן', 'דגם', 'מספר רישוי']]);
  return sh;
}
// חתם על התקנון? (בלשונית התקנונים, או נרשם בעבר לטיול, כשהחתימה הייתה חלק מכל הרשמה)
function termsInfo(email) {
  email = String(email || '').toLowerCase(); if (!email) return null;
  var c = function (x) { return String(x == null ? '' : x).replace(/^'/, '').trim(); };
  var fmt = function (x) { return Utilities.formatDate(x, 'Asia/Jerusalem', 'dd.MM.yyyy'); };
  var tRow = null, t = termsSheet().getDataRange().getValues();
  for (var i = 1; i < t.length; i++) if (String(t[i][1]).toLowerCase() === email) tRow = t[i];
  var last = null, v = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getDataRange().getValues();
  for (var r = 0; r < v.length; r++) if (v[r][0] instanceof Date && String(v[r][6] || '').toLowerCase() === email) last = v[r];
  if (!tRow && !last) return null;
  var out = { date: tRow && tRow[0] instanceof Date ? fmt(tRow[0]) : (last ? fmt(last[0]) : '') };
  // הפרטים מההרשמה האחרונה, ואם התקנון נחתם מחדש אחריה עם פרטים חדשים, הפרטים מהתקנון
  if (last) { out.name = c(last[2]); out.phone = c(last[3]); out.vehicle = c(last[4]); out.plate = c(last[5]); out.make = c(last[9]); out.model = c(last[10]); }
  if (tRow && c(tRow[4]) && (!last || !(last[0] instanceof Date) || (tRow[0] instanceof Date && tRow[0].getTime() > last[0].getTime()))) {
    out.name = c(tRow[2]); out.phone = c(tRow[3]); out.make = c(tRow[4]); out.model = c(tRow[5]); out.plate = c(tRow[6]); out.vehicle = (out.make + ' ' + out.model).trim();
  }
  if (tRow && !out.name) { out.name = c(tRow[2]); out.phone = c(tRow[3]); }
  return out;
}
// כבר רשום לטיול הזה (ולא ביטל)?
function isRegistered(email, trip) {
  email = String(email || '').toLowerCase(); trip = String(trip || '').replace(/^'/, '');
  var v = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getDataRange().getValues();
  for (var r = 0; r < v.length; r++) {
    if (v[r][0] instanceof Date && String(v[r][6] || '').toLowerCase() === email && String(v[r][1]).replace(/^'/, '') === trip && !/^בוטל/.test(String(v[r][7] || ''))) return true;
  }
  return false;
}
function termsStatus(d) {
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר מחדש');
  var t = termsInfo(email);
  return { ok: true, v: 25, signed: !!t, info: t || {}, registered: d.trip ? isRegistered(email, String(d.trip)) : false };
}
function register(d) {
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר עם Google כדי להירשם');
  var f = {};
  ['trip', 'name', 'phone', 'vehicle', 'plate'].forEach(function (k) {
    f[k] = String(d[k] || '').slice(0, 200);
    if (!f[k]) throw new Error('missing ' + k);
  });
  f.make = clean(d.make, 60); f.model = clean(d.model, 80);
  f.pax = Math.max(0, Math.min(5, parseInt(d.pax, 10) || 0)) || '';
  if (closedTrips().indexOf(f.trip) >= 0) throw new Error('ההרשמה לטיול הזה סגורה, השיירה מלאה');
  // טיול נפתח להרשמה רק כשהמנהל פותח אותו (סימון "פתוח: <טיול>"), כמו באתר
  var ct = closedTrips(), hasMarks = ct.some(function (x) { return String(x).indexOf('פתוח: ') === 0; });
  if (hasMarks && ct.indexOf('פתוח: ' + f.trip) < 0) throw new Error('ההרשמה לטיול הזה עוד לא נפתחה');
  var bl = findFlag(email, f.phone); if (bl && bl.block) throw new Error('ההרשמה לטיולים לא זמינה עבורך כרגע. לפרטים אפשר לפנות למארגן.');
  // הרשמה אחת לכל משתמש לכל טיול: נעילה מונעת כפילות גם בלחיצה כפולה
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (isRegistered(email, f.trip)) return json({ ok: true, already: true, error: '' });
    return registerLocked(d, email, f);
  } finally { lock.releaseLock(); }
}
function registerLocked(d, email, f) {
  var flag = (function () { var fl = findFlag(email, f.phone); return fl ? '⚠️ מסומן: הבריז ' + fl.n + (fl.n > 1 ? ' פעמים' : ' פעם') + ' | ' : ''; })();
  if (d.pdf) {
    // חתימה ראשונה על התקנון: המסמך החתום נשלח למנהל בלי קשר לטיול מסוים
    var pdf = Utilities.newBlob(Utilities.base64Decode(d.pdf), 'application/pdf', 'תקנון חתום - ' + f.name + '.pdf');
    if (pdf.getBytes().length < 1000) throw new Error('pdf');
    var prev = termsInfo(email);
    MailApp.sendEmail({
      to: TO, replyTo: email, name: 'אנשי השטח - תקנון',
      subject: (prev ? 'תקנון נחתם מחדש (עדכון פרטים): ' : 'תקנון חתום: ') + f.name + ' (' + email + ')',
      body: 'התקבל תקנון חתום' + (prev ? ' מחדש, עם פרטים מעודכנים' : '') + '. המסמך המלא מצורף כ-PDF.\n\nשם: ' + f.name + '\nמייל (מאומת דרך Google): ' + email + '\nטלפון: ' + f.phone + '\nכלי: ' + (f.make + ' ' + f.model).trim() + ' (' + f.plate + ')' + (prev && prev.vehicle ? '\nהכלי הקודם: ' + prev.vehicle + ' (' + (prev.plate || '') + ')' : '') + '\n\nהחתימה היא חד-פעמית: בטיולים הבאים המשתתף נרשם בלי לחתום שוב.',
      attachments: [pdf]
    });
    termsSheet().appendRow([new Date(), email, "'" + f.name, "'" + f.phone, "'" + f.make, "'" + f.model, "'" + f.plate]);
    saveTerms_(pdf, f.name, email);
  } else {
    var info = termsInfo(email);
    if (!info) throw new Error('צריך לחתום על התקנון לפני ההרשמה הראשונה');
    // בלי חתימה חדשה אי אפשר לשנות פרטים: משתמשים בפרטים השמורים (רק יצרן ודגם אפשר להשלים אם חסרו)
    ['name', 'phone', 'plate', 'make', 'model'].forEach(function (k) { if (info[k]) f[k] = info[k]; });
    if (info.make) f.vehicle = (info.make + ' ' + info.model).trim();
  }
  if (f.make && !/מגיעים/.test(f.vehicle)) f.vehicle = (f.make + ' ' + f.model).trim();
  // נשלח רק למנהל (משתמשים לא מקבלים מיילים). "השב" עונה ישירות לנרשם
  MailApp.sendEmail({
    to: TO, replyTo: email, name: 'אנשי השטח - הרשמה לטיול',
    subject: flag + 'הרשמה לטיול: ' + f.trip + ' - ' + f.name + ' (' + email + ')',
    body: 'התקבלה הרשמה לטיול.' + (d.pdf ? ' (זו ההרשמה הראשונה, התקנון החתום נשלח במייל נפרד)' : ' (התקנון כבר חתום מהעבר)') + '\n\nטיול: ' + f.trip + '\nשם: ' + f.name + '\nמייל (מאומת דרך Google): ' + email + '\nטלפון: ' + f.phone + '\nכלי: ' + f.vehicle + ' (' + f.plate + ')' + (f.pax ? '\nמגיעים בכלי: ' + f.pax : '')
  });
  // בלי תעודת זהות. גרש בתחילת הערך מונע הרצת נוסחאות.
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    .appendRow([new Date(), "'" + f.trip, "'" + f.name, "'" + f.phone, "'" + f.vehicle, "'" + f.plate, email, '', f.pax, "'" + f.make, "'" + f.model]);
  return json({ ok: true, error: '' });
}

/* ---------- עזר ---------- */
function sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange('C2:C2000').setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(['ממתין', 'מאושר', 'נדחה', 'נמכר', 'נמחק'], true).build());
    sh.hideColumns(16);
  }
  return sh;
}
function folder() {
  var it = DriveApp.getFoldersByName(FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
}
function adminKey() {
  var pr = PropertiesService.getScriptProperties(), k = pr.getProperty('ADMIN');
  if (!k) { k = Utilities.getUuid().replace(/-/g, ''); pr.setProperty('ADMIN', k); }
  return k;
}
function clean(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200); }
function safe(v) { v = String(v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function thumb(id) { return 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1000'; }
function findRow(id) {
  var sh = sheet(), v = sh.getDataRange().getValues();
  for (var r = 1; r < v.length; r++) if (String(v[r][0]) === String(id)) return { sh: sh, r: r + 1, row: v[r] };
  return null;
}
function mine(d) {
  var f = findRow(clean(d.id, 20));
  if (!f) throw new Error('המודעה לא נמצאה');
  var tok = String(f.row[COL.token - 1]).replace(/^'/, '');
  if (!d.token || tok !== String(d.token)) throw new Error('אין הרשאה');
  if (f.row[2] === 'נמחק') throw new Error('המודעה נמחקה');
  return f;
}

// בודק את פרטי המודעה ומחזיר את העמודות 4-14
function fields(d) {
  var c = clean(d.c, 10);
  if (!CATS[c]) throw new Error('קטגוריה');
  var title = clean(d.title, 120), price = Number(String(d.price || '').replace(/\D/g, ''));
  var phone = String(d.phone || '').replace(/\D/g, '');
  if (!title) throw new Error('חסר שם או דגם');
  if (!price || price > 5000000) throw new Error('מחיר');
  if (phone.length < 9 || phone.length > 13) throw new Error('טלפון');
  var mil = String(d.mil || '').replace(/\D/g, '').slice(0, 7);
  return [CATS[c], safe(clean(d.brand, 60)), safe(title), clean(d.year, 4).replace(/\D/g, ''), mil,
    mil ? (d.unit === 'h' ? 'שעות מנוע' : 'ק"מ') : '', safe(clean(d.cond, 20)), price,
    safe(clean(d.area, 40)), safe(clean(d.desc, 1500)), "'" + phone];
}
function savePics(list, id) {
  var fo = folder(), ids = [];
  (list || []).slice(0, 4).forEach(function (b64, i) {
    var bytes = Utilities.base64Decode(String(b64));
    if (bytes.length > 3000000) throw new Error('תמונה גדולה מדי');
    var f = fo.createFile(Utilities.newBlob(bytes, 'image/jpeg', id + '-' + Date.now() + '-' + i + '.jpg'));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    ids.push(f.getId());
  });
  return ids;
}
function toItem(row, withPrivate) {
  var rev = {}; Object.keys(CATS).forEach(function (k) { rev[CATS[k]] = k; });
  var t = row[1] instanceof Date ? row[1].getTime() : Date.parse(row[1]);
  var ids = String(row[14] || '').split(',').filter(String);
  var o = {
    id: String(row[0]), c: rev[row[3]] || 'acc', brand: String(row[4] || ''), title: String(row[5] || ''),
    year: row[6] ? Number(row[6]) : null,
    mil: row[7] ? { v: Number(String(row[7]).replace(/\D/g, '')), u: row[8] === 'שעות מנוע' ? 'h' : 'km' } : null,
    cond: String(row[9] || ''), price: Number(row[10]) || 0, area: String(row[11] || ''), d: String(row[12] || ''),
    phone: String(row[13] || '').replace(/\D/g, ''), days: Math.floor((Date.now() - t) / 864e5), imgs: ids.map(thumb)
  };
  if (withPrivate) { o.status = String(row[2]); o.picIds = ids; }
  return o;
}

/* ---------- מודעה חדשה ---------- */
function newListing(d) {
  var f = fields(d), id = Utilities.getUuid().slice(0, 8), token = Utilities.getUuid().replace(/-/g, '');
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר עם Google כדי לפרסם');
  var ids = savePics(d.pics, id);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { sheet().appendRow(["'" + id, new Date(), 'ממתין'].concat(f, [ids.join(','), "'" + token, email])); }
  finally { lock.releaseLock(); }
  notify(id, f, ids, 'new');
  return { ok: true, id: id, token: token };
}

/* ---------- ניהול על ידי המוכר ---------- */
function getMine(d) { var f = mine(d); return { ok: true, item: toItem(f.row, true) }; }

function updateListing(d) {
  var f = mine(d), vals = fields(d);
  var old = String(f.row[14] || '').split(',').filter(String);
  var keep = (d.keep || []).filter(function (x) { return old.indexOf(x) >= 0; });
  var added = savePics((d.pics || []).slice(0, Math.max(0, 4 - keep.length)), f.row[0]);
  old.forEach(function (x) { if (keep.indexOf(x) < 0) { try { DriveApp.getFileById(x).setTrashed(true); } catch (e) {} } });
  var ids = keep.concat(added);
  f.sh.getRange(f.r, 4, 1, 12).setValues([vals.concat([ids.join(',')])]);
  if (f.row[2] === 'מאושר') notify(f.row[0], vals, ids, 'edit');
  return { ok: true };
}

function setStatusMine(d, status) {
  var f = mine(d);
  f.sh.getRange(f.r, COL.status).setValue(status);
  return { ok: true };
}

/* ---------- מייל למנהל עם כפתורים ---------- */
function notify(id, f, ids, kind) {
  var k = adminKey(), link = function (act) { return SITE + '#admin=' + act + '.' + id + '.' + k; };
  var title = (f[1] ? String(f[1]).replace(/^'/, '') + ' ' : '') + String(f[2]).replace(/^'/, '');
  var btn = function (href, label, bg) { return '<a href="' + href + '" style="display:inline-block;padding:12px 22px;margin:4px;border-radius:8px;background:' + bg + ';color:#fff;text-decoration:none;font-weight:bold;font-size:16px">' + label + '</a>'; };
  var esc = function (s) { return String(s).replace(/^'/, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rows = [['קטגוריה', f[0]], ['כותרת', title], ['שנה', f[3]], ['ק"מ / שעות', f[4] ? f[4] + ' ' + f[5] : ''], ['מצב', f[6]], ['מחיר', f[7] + ' ₪'], ['אזור', f[8]], ['טלפון', f[10]]]
    .filter(function (r) { return r[1]; }).map(function (r) { return '<tr><td style="color:#666;padding:4px 10px">' + r[0] + '</td><td style="padding:4px 10px"><b>' + esc(r[1]) + '</b></td></tr>'; }).join('');
  var html = '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;color:#1B241E">' +
    '<h2 style="margin:0 0 8px">' + (kind === 'edit' ? 'מודעה שאושרה נערכה' : 'מודעה חדשה ממתינה לאישור') + '</h2>' +
    (ids[0] ? '<img src="' + thumb(ids[0]) + '" alt="" style="max-width:320px;border-radius:8px;display:block;margin:8px 0">' : '') +
    '<table style="border-collapse:collapse">' + rows + '</table>' +
    (f[9] ? '<p style="white-space:pre-line;background:#F1F2EC;padding:10px;border-radius:8px">' + esc(f[9]) + '</p>' : '') +
    '<p>' + (kind === 'edit' ? 'המודעה נשארת באוויר. אם השינוי לא בסדר:' : 'לחיצה אחת ומסיימים:') + '</p>' +
    (kind === 'edit' ? '' : btn(link('approve'), '✓ אישור ופרסום', '#2E7D32')) + btn(link('reject'), kind === 'edit' ? 'הורדת המודעה' : '✕ דחייה', '#B3261E') +
    '<p style="color:#888;font-size:12px;margin-top:16px">' + (ids.length ? ids.length + ' תמונות. ' : 'בלי תמונות. ') + 'מזהה: ' + id + '</p></div>';
  MailApp.sendEmail({
    to: TO,
    subject: (kind === 'edit' ? 'מודעה נערכה: ' : 'מודעה חדשה לאישור: ') + title,
    body: 'מודעה: ' + title + '\nאישור: ' + link('approve') + '\nדחייה: ' + link('reject'),
    htmlBody: html
  });
}

function adminAct(action, id, key) {
  if (!key || key !== adminKey()) return { ok: false, error: 'הקישור לא תקין' };
  var f = findRow(clean(id, 20));
  if (!f) return { ok: false, error: 'המודעה לא נמצאה' };
  if (f.row[2] === 'נמחק' || f.row[2] === 'נמכר') return { ok: true, status: f.row[2], msg: 'המוכר כבר הוריד את המודעה (' + f.row[2] + ').' };
  var st = action === 'approve' ? 'מאושר' : 'נדחה';
  f.sh.getRange(f.r, COL.status).setValue(st);
  if (st === 'מאושר') f.sh.getRange(f.r, COL.date).setValue(new Date()); // 30 הימים נספרים מהאישור
  return { ok: true, status: st, msg: st === 'מאושר' ? 'המודעה אושרה ועלתה ללוח המכירות.' : 'המודעה נדחתה ולא תוצג באתר.' };
}

function adminPage(p) {
  var ok = p.k && p.k === adminKey(), msg, color = '#2E7D32';
  if (!ok) { msg = 'הקישור לא תקין.'; color = '#B3261E'; }
  else {
    var f = findRow(clean(p.id, 20));
    if (!f) { msg = 'המודעה לא נמצאה.'; color = '#B3261E'; }
    else if (f.row[2] === 'נמחק' || f.row[2] === 'נמכר') { msg = 'המוכר כבר הוריד את המודעה (' + f.row[2] + ').'; color = '#666'; }
    else {
      var st = p.action === 'approve' ? 'מאושר' : 'נדחה';
      f.sh.getRange(f.r, COL.status).setValue(st);
      if (st === 'מאושר') f.sh.getRange(f.r, COL.date).setValue(new Date()); // 30 הימים נספרים מהאישור
      msg = st === 'מאושר' ? '✓ המודעה אושרה ועלתה ללוח המכירות.' : 'המודעה נדחתה ולא תוצג באתר.';
      if (st === 'נדחה') color = '#B3261E';
    }
  }
  return HtmlService.createHtmlOutput('<div dir="rtl" style="font-family:Arial,sans-serif;text-align:center;padding:40px 16px"><h2 style="color:' + color + '">' + msg + '</h2><p><a href="' + SITE + '" style="color:#9F5724;font-size:18px">ללוח המכירות</a></p></div>')
    .setTitle('לוח מכירות - אנשי השטח').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}


/* ---------- כניסה עם Google ---------- */
// בודק את אסימון הכניסה מול גוגל ומחזיר את המייל המאומת (או ריק)
// כניסה ארוכה: אחרי כניסה עם Google השרת מנפיק אסימון משלו ל-90 יום (חתום, לא ניתן לזיוף)
var SESSION_DAYS = 90;
function sessionKey() {
  var pr = PropertiesService.getScriptProperties(), k = pr.getProperty('SESSION_KEY');
  if (!k) { k = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('SESSION_KEY', k); }
  return k;
}
function signSession(payload) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, sessionKey())).replace(/=+$/, '');
}
function makeSession(email) {
  var exp = Date.now() + SESSION_DAYS * 864e5, payload = email + '|' + exp;
  return { t: 's1.' + Utilities.base64EncodeWebSafe(payload).replace(/=+$/, '') + '.' + signSession(payload), exp: Math.floor(exp / 1000) };
}
function readSession(tok) {
  var parts = String(tok).split('.'); if (parts.length !== 3) return '';
  var b = parts[1]; while (b.length % 4) b += '=';
  var payload; try { payload = Utilities.newBlob(Utilities.base64DecodeWebSafe(b)).getDataAsString(); } catch (e) { return ''; }
  if (signSession(payload) !== parts[2]) return '';
  var i = payload.lastIndexOf('|'), email = payload.slice(0, i), exp = Number(payload.slice(i + 1));
  return exp > Date.now() ? email : '';
}
// מחליף כניסת Google (או כניסה ארוכה קיימת) בכניסה ארוכה חדשה
function newSession(d) {
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר מחדש');
  return Object.assign({ ok: true }, makeSession(email));
}
function verifyUser(idToken) {
  if (idToken && String(idToken).indexOf('s1.') === 0) return readSession(idToken);
  if (!idToken || !CLIENT_ID || CLIENT_ID.indexOf('__') === 0) return '';
  var cache = CacheService.getScriptCache(), key = 'g' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, idToken)).slice(0, 40);
  var hit = cache.get(key); if (hit) return hit;
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return '';
  var t = JSON.parse(r.getContentText());
  if (t.aud !== CLIENT_ID || String(t.email_verified) !== 'true' || Number(t.exp) * 1000 < Date.now()) return '';
  var email = String(t.email || '').toLowerCase();
  if (email) cache.put(key, email, 1800);
  return email;
}

// כל המודעות של המשתמש המחובר, עם מפתח הניהול שלהן
function myListings(d) {
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר מחדש');
  var v = sheet().getDataRange().getValues(), out = [];
  for (var r = 1; r < v.length; r++) {
    if (String(v[r][16] || '').toLowerCase() !== email || v[r][2] === 'נמחק') continue;
    out.push({ id: String(v[r][0]), token: String(v[r][15]).replace(/^'/, ''), t: (v[r][4] ? v[r][4] + ' ' : '') + v[r][5] });
  }
  return { ok: true, email: email, items: out };
}


// ההרשמות לטיולים של המשתמש המחובר (מהגיליון הראשון, לפי המייל)
function myRegs(d) {
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר מחדש');
  var v = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getDataRange().getValues(), out = [];
  for (var r = 0; r < v.length; r++) {
    if (String(v[r][6] || '').toLowerCase() !== email) continue;
    if (!(v[r][0] instanceof Date)) continue;
    out.push(regItem(v[r]));
  }
  return { ok: true, items: out.reverse() };
}


/* ---------- סימון משתתפים שהבריזו ---------- */
// לשונית "סימונים": מייל, טלפון, שם, הברזות, הערה, עודכן
function flagSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('סימונים');
  if (!sh) { sh = ss.insertSheet('סימונים'); sh.appendRow(['מייל', 'טלפון', 'שם', 'הברזות', 'הערה', 'עודכן', 'חסום']); sh.setFrozenRows(1); }
  else if (String(sh.getRange(1, 7).getValue()) !== 'חסום') sh.getRange(1, 7).setValue('חסום');
  return sh;
}
function digits(p) { p = String(p || '').replace(/\D/g, ''); return p.slice(-9); }
function flagList() {
  return flagSheet().getDataRange().getValues().slice(1).filter(function (r) { return Number(r[3]) > 0 || r[6] === 'כן'; }).map(function (r) {
    return { email: String(r[0] || '').toLowerCase(), phone: digits(r[1]), name: String(r[2] || ''), n: Number(r[3]) || 0, note: String(r[4] || ''), block: r[6] === 'כן' };
  });
}
function findFlag(email, phone) {
  email = String(email || '').toLowerCase(); var ph = digits(phone);
  return flagList().filter(function (f) { return (email && f.email === email) || (ph && f.phone === ph); })[0] || null;
}
function adminFlag(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  var email = clean(d.email, 120).toLowerCase(), ph = digits(d.phone), n = Math.max(0, Math.min(9, Number(d.n) || 0));
  if (!email && !ph) throw new Error('חסר מייל או טלפון');
  var sh = flagSheet(), v = sh.getDataRange().getValues(), row = 0;
  for (var r = 1; r < v.length; r++) {
    if ((email && String(v[r][0]).toLowerCase() === email) || (ph && digits(v[r][1]) === ph)) { row = r + 1; break; }
  }
  var vals = [email, ph ? "'0" + ph : '', "'" + clean(d.name, 80), n, "'" + clean(d.note, 300), new Date(), d.block ? 'כן' : ''];
  if (row) sh.getRange(row, 1, 1, 7).setValues([vals]); else sh.appendRow(vals);
  return { ok: true, flags: flagList() };
}

/* ---------- עריכת פרטי נרשם (טלפון, יצרן, דגם, מספר רישוי) בכל ההרשמות שלו ובתקנון ---------- */
function adminPerson(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  var email = clean(d.email, 120).toLowerCase(), oldPh = digits(d.oldPhone);
  if (!email && !oldPh) throw new Error('חסר מייל או טלפון');
  var ph = clean(d.phone, 30), make = clean(d.make, 60), model = clean(d.model, 60), plate = clean(d.plate, 20), veh = (make + ' ' + model).trim();
  var ss = SpreadsheetApp.getActiveSpreadsheet(), rs = ss.getSheets()[0], v = rs.getDataRange().getValues(), n = 0;
  for (var r = 0; r < v.length; r++) {
    if (!(v[r][0] instanceof Date)) continue;
    var hit = email ? String(v[r][6]).toLowerCase() === email : digits(v[r][3]) === oldPh; if (!hit) continue;
    if (ph) rs.getRange(r + 1, 4).setValue("'" + ph);
    if (veh) { var pax = String(v[r][4]).match(/ · \d+ מגיעים$/); rs.getRange(r + 1, 5).setValue("'" + veh + (pax ? pax[0] : '')); rs.getRange(r + 1, 10, 1, 2).setValues([["'" + make, "'" + model]]); }
    if (plate) rs.getRange(r + 1, 6).setValue("'" + plate);
    n++;
  }
  if (email) { var ts = termsSheet(), tv = ts.getDataRange().getValues();
    for (var t = 1; t < tv.length; t++) { if (String(tv[t][1]).toLowerCase() !== email) continue;
      if (ph) ts.getRange(t + 1, 4).setValue("'" + ph);
      if (make || model) ts.getRange(t + 1, 5, 1, 2).setValues([["'" + make, "'" + model]]);
      if (plate) ts.getRange(t + 1, 7).setValue("'" + plate); } }
  return { ok: true, rows: n };
}

/* ---------- מחירי מוצרים (מתעדכנים מלוח הניהול) ---------- */
function priceMap() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('PRICES') || '{}'); } catch (e) { return {}; }
}
function adminPrice(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  var link = clean(d.link, 300); if (!/^https:\/\//.test(link)) throw new Error('קישור לא תקין');
  var m = priceMap(), text = clean(d.text, 120);
  if (text) m[link] = { t: text, u: Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'dd.MM.yy') }; else delete m[link];
  PropertiesService.getScriptProperties().setProperty('PRICES', JSON.stringify(m));
  return { ok: true, prices: m };
}

/* ---------- הגדרות קבועות לתכנון ארוחת שטח (לכל הטיולים) ---------- */
// נשמר במאפייני הסקריפט, מחולק לחלקים בגלל מגבלת הגודל לערך
function mealCfg() {
  var pr = PropertiesService.getScriptProperties(), n = Number(pr.getProperty('MEAL_CFG_N') || 0), s = '';
  for (var i = 0; i < n; i++) s += pr.getProperty('MEAL_CFG_' + i) || '';
  try { return s ? JSON.parse(s) : null; } catch (e) { return null; }
}
function adminMeal(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  if (d.cfg !== undefined) {
    var pr = PropertiesService.getScriptProperties(), old = Number(pr.getProperty('MEAL_CFG_N') || 0);
    var s = d.cfg ? JSON.stringify(d.cfg) : '';
    if (s.length > 60000) throw new Error('ההגדרות גדולות מדי');
    var parts = []; for (var i = 0; i < s.length; i += 3000) parts.push(s.slice(i, i + 3000));
    var o = { MEAL_CFG_N: String(parts.length) }; parts.forEach(function (x, i) { o['MEAL_CFG_' + i] = x; });
    pr.setProperties(o);
    for (var j = parts.length; j < old; j++) pr.deleteProperty('MEAL_CFG_' + j);
  }
  return { ok: true, cfg: mealCfg() };
}

/* ---------- פרטי טיול (מפגש, שעות, מסלול, הערות) מלוח הניהול. מוצגים בדף הטיול ובכרטיס לקבוצה ---------- */
var TRIP_FIELDS = { area: 100, foodStop: 2, foodText: 200, spring: 5, meet: 500, gather: 40, depart: 40, food: 200, back: 40, route: 500, gear: 300, level: 40, notes: 1500 };
function tripInfoMap() {
  var all = PropertiesService.getScriptProperties().getProperties(), out = {};
  var min = Utilities.formatDate(new Date(Date.now() - 400 * 864e5), 'Asia/Jerusalem', 'yyyy-MM-dd'); // שנה אחורה, להיסטוריה
  Object.keys(all).forEach(function (k) {
    var m = k.match(/^TRIP_(\d{4}-\d{2}-\d{2})$/); if (!m || m[1] < min) return;
    try { out[m[1]] = JSON.parse(all[k]); } catch (e) {}
  });
  return out;
}
// לציבור (דף הטיול): בלי נקודת מפגש מדויקת, מסלול ומקום עצירה. אלה נשלחים רק לנרשמים
function publicTripInfo() {
  var m = tripInfoMap(), out = {};
  Object.keys(m).forEach(function (k) { var o = {}; Object.keys(m[k]).forEach(function (f) { if (['meet', 'route', 'food'].indexOf(f) < 0) o[f] = m[k][f]; }); out[k] = o; });
  return out;
}
function adminTrip(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  var date = String(d.date || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('תאריך');
  var src = d.info || {}, o = {}, any = false;
  Object.keys(TRIP_FIELDS).forEach(function (k) {
    var v = String(src[k] == null ? '' : src[k]).replace(/\r/g, '').trim().slice(0, TRIP_FIELDS[k]);
    if (k === 'route' && v && !/^https:\/\//.test(v)) throw new Error('קישור המסלול צריך להתחיל ב-https://');
    if (v) { o[k] = v; any = true; }
  });
  var pr = PropertiesService.getScriptProperties();
  if (any) pr.setProperty('TRIP_' + date, JSON.stringify(o)); else pr.deleteProperty('TRIP_' + date);
  return { ok: true, info: tripInfoMap() };
}

/* ---------- שמות תצוגה בלוח הניהול (מפתח: מייל / טלפון / שם מקורי, באותיות קטנות) ---------- */
function nameMap() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('NAMES') || '{}'); } catch (e) { return {}; } }
function adminNames(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  var m = nameMap(), src = d.map || {};
  Object.keys(src).forEach(function (k) {
    var key = String(k).toLowerCase().trim().slice(0, 120), v = String(src[k] == null ? '' : src[k]).trim().slice(0, 60);
    if (!key) return; if (v) m[key] = v; else delete m[key];
  });
  var s = JSON.stringify(m); if (s.length > 8500) throw new Error('יותר מדי שמות');
  PropertiesService.getScriptProperties().setProperty('NAMES', s);
  return { ok: true, names: m };
}

/* ---------- נעילת הרשמה לטיול (כשהשיירה מלאה) ---------- */
function closedTrips() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('CLOSED_TRIPS') || '[]'); } catch (e) { return []; }
}
function adminLock(d) {
  if (verifyUser(d.idToken) !== TO) throw new Error('למנהל בלבד');
  var trip = clean(d.trip, 200); if (!trip) throw new Error('חסר טיול');
  var list = closedTrips().filter(function (t) { return t !== trip; });
  if (d.closed) list.push(trip);
  PropertiesService.getScriptProperties().setProperty('CLOSED_TRIPS', JSON.stringify(list.slice(-20)));
  return { ok: true, closed: list };
}

/* ---------- ביטול הרשמה והיסטוריית טיולים ---------- */
// עמודה H בגיליון ההרשמות: סטטוס. ריק = רשום
function regSheet() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  // בגיליון אין שורת כותרת: מנקה כותרת שנכתבה בטעות על שורת נתונים
  if (sh.getRange(1, 1).getValue() instanceof Date && sh.getRange(1, 8).getValue() === 'סטטוס') sh.getRange(1, 8).clearContent();
  return sh;
}
// תאריך הסיום של הטיול, מתוך שם הטיול (התאריך האחרון בפורמט dd.mm.yyyy)
function tripEnd(trip) {
  var m = String(trip).match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/g);
  if (!m) return null;
  var p = m[m.length - 1].split('.');
  return p[2] + '-' + ('0' + p[1]).slice(-2) + '-' + ('0' + p[0]).slice(-2);
}
function regItem(r) {
  var today = Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyyy-MM-dd');
  var end = tripEnd(r[1]), t = r[0].getTime();
  // בלי תאריך בשם: נחשב כעבר אחרי 60 יום מההרשמה
  var past = end ? end < today : (Date.now() - t > 60 * 864e5);
  return { t: t, trip: String(r[1] || '').replace(/^'/, ''), date: Utilities.formatDate(r[0], 'Asia/Jerusalem', 'dd.MM.yyyy'), status: String(r[7] || '').replace(/^סטטוס$/, ''), past: past, end: end || '' };
}
function findReg(t, email) {
  var sh = regSheet(), v = sh.getDataRange().getValues();
  for (var r = 0; r < v.length; r++) {
    if (v[r][0] instanceof Date && Math.abs(v[r][0].getTime() - Number(t)) < 1000 && (!email || String(v[r][6] || '').toLowerCase() === email)) return { sh: sh, r: r + 1, row: v[r] };
  }
  return null;
}
// המשתמש מבטל את ההרשמה שלו
function cancelReg(d) {
  var email = verifyUser(d.idToken);
  if (!email) throw new Error('צריך להתחבר מחדש');
  var f = findReg(d.t, email); if (!f) throw new Error('ההרשמה לא נמצאה');
  var it = regItem(f.row);
  if (/^בוטל/.test(it.status)) return { ok: true, status: it.status };
  if (it.past) throw new Error('אי אפשר לבטל הרשמה לטיול שכבר התקיים');
  var status = 'בוטל ע"י הנרשם';
  f.sh.getRange(f.r, 8).setValue(status);
  var nm = String(f.row[2]).replace(/^'/, ''), ph = String(f.row[3]).replace(/^'/, '');
  var left = f.sh.getDataRange().getValues().filter(function (r) { return r[0] instanceof Date && String(r[1]).replace(/^'/, '') === it.trip && !/^בוטל/.test(String(r[7] || '')); }).length;
  var locked = closedTrips().indexOf(it.trip) >= 0;
  MailApp.sendEmail({ to: TO, replyTo: email, name: 'אנשי השטח - הרשמה לטיול',
    subject: '❌ ביטול הרשמה: ' + nm + ' | ' + it.trip,
    body: nm + ' (' + email + ') ביטל/ה את ההרשמה לטיול:\n' + it.trip + '\n\nטלפון: ' + ph +
      '\nנשארו רשומים לטיול: ' + left +
      (locked ? '\n\nשים לב: ההרשמה לטיול הזה נעולה (השיירה מלאה). התפנה מקום, אפשר לפתוח אותה מחדש בלוח הניהול:\n' + SITE.replace('market.html', 'admin.html#regs') : '') });
  return { ok: true, status: status };
}
// המנהל מבטל או מחזיר הרשמה, ואפשר לשלוח עדכון במייל לנרשם
function adminReg(d) {
  var me = verifyUser(d.idToken);
  if (me !== TO) throw new Error('למנהל בלבד');
  var f = findReg(d.t); if (!f) throw new Error('ההרשמה לא נמצאה');
  // הרשמה כפולה: מוחקים את השורה לגמרי, כדי שהנרשם לא יראה "בוטלה"
  if (String(d.reason) === 'dup') { f.sh.deleteRow(f.r); return { ok: true, deleted: true }; }
  var it = regItem(f.row), name = String(f.row[2] || '').replace(/^'/, ''), to = String(f.row[6] || '');
  var reason = String(d.reason || ''), note = clean(d.note, 600), status;
  if (reason === 'restore') status = '';
  else if (reason === 'full') status = 'בוטל - אין מקום';
  else status = 'בוטל ע"י המנהל';
  f.sh.getRange(f.r, 8).setValue(status);
  var sent = false;
  // משתמשים לא מקבלים מיילים מהאתר. עדכון לנרשם נשלח מהוואטסאפ של המנהל, מתוך לוח הניהול
  if (false) {
    var first = name.split(' ')[0] || name;
    var msg = reason === 'full'
      ? ['תודה שנרשמת לטיול ' + it.trip + '!', 'הפעם השיירה כבר מלאה, אז לא נצליח לצרף אותך. אם יתפנה מקום, נעדכן אותך.', 'מקווים לראות אותך בטיול הבא!']
      : ['רק רצינו לעדכן שההרשמה שלך לטיול ' + it.trip + ' בוטלה.', 'מקווים לראות אותך בטיול הבא!'];
    if (note) msg.push(note);
    msg.push('יש שאלה? אפשר פשוט לענות למייל הזה.');
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    MailApp.sendEmail({ to: to, replyTo: TO, name: 'אנשי השטח',
      subject: 'לגבי הטיול: ' + it.trip,
      body: 'היי ' + first + ',\n\n' + msg.join('\n\n') + '\n\nלהתראות בשטח,\nאנשי השטח',
      htmlBody: '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#16241A;max-width:560px">' +
        '<p>היי ' + esc(first) + ',</p>' + msg.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '<p>להתראות בשטח,<br><b>אנשי השטח</b></p></div>' });
    sent = true;
  }
  return { ok: true, status: status, sent: sent };
}

/* ---------- משתמשים וסטטיסטיקות ---------- */
// רושם משתמש מחובר: פעם ראשונה, ביקור אחרון ומספר ימי ביקור
function hello(d) {
  var email = verifyUser(d.idToken);
  if (!email) return { ok: false, error: 'not signed in' };
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('משתמשים');
  if (!sh) { sh = ss.insertSheet('משתמשים'); sh.appendRow(['מייל', 'שם', 'נרשם לראשונה', 'ביקור אחרון', 'ימי ביקור', 'דף אחרון']); sh.setFrozenRows(1); }
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var v = sh.getDataRange().getValues(), now = new Date();
    for (var r = 1; r < v.length; r++) {
      if (String(v[r][0]).toLowerCase() === email) {
        sh.getRange(r + 1, 2, 1, 5).setValues([[safe(clean(d.name, 60)) || v[r][1], v[r][2], now, (Number(v[r][4]) || 0) + 1, clean(d.page, 40)]]);
        return { ok: true };
      }
    }
    sh.appendRow([email, safe(clean(d.name, 60)), now, now, 1, clean(d.page, 40)]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}


// ספירת לחיצות (לקנייה, וואטסאפ למוכר, שיתוף): שורה אחת לכל סוג ושם, עם מונה
function logClick(d) {
  var kind = clean(d.kind, 30), item = clean(d.item, 80);
  if (!/^(buy_click|seller_whatsapp)$/.test(kind) || !item) return { ok: false };
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('לחיצות');
  if (!sh) { sh = ss.insertSheet('לחיצות'); sh.appendRow(['סוג', 'שם', 'לחיצות', 'לחיצה אחרונה']); sh.setFrozenRows(1); }
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var v = sh.getDataRange().getValues();
    for (var r = 1; r < v.length; r++) {
      if (v[r][0] === kind && String(v[r][1]) === item) { sh.getRange(r + 1, 3, 1, 2).setValues([[(Number(v[r][2]) || 0) + 1, new Date()]]); return { ok: true }; }
    }
    sh.appendRow([kind, safe(item), 1, new Date()]);
  } finally { lock.releaseLock(); }
  return { ok: true };
}

// סטטיסטיקות למנהל בלבד
function stats(d) {
  var email = verifyUser(d.idToken);
  if (email !== TO) throw new Error('למנהל בלבד');
  var ss = SpreadsheetApp.getActiveSpreadsheet(), now = Date.now(), wk = 7 * 864e5;
  var u = ss.getSheetByName('משתמשים'), users = u ? u.getDataRange().getValues().slice(1) : [];
  var ts = function (x) { return x instanceof Date ? x.getTime() : Date.parse(x) || 0; };
  var fmt = function (x) { return x instanceof Date ? Utilities.formatDate(x, 'Asia/Jerusalem', 'dd.MM HH:mm') : String(x); };
  var ads = sheet().getDataRange().getValues().slice(1), byStatus = {};
  ads.forEach(function (r) { var s = String(r[2] || ''); byStatus[s] = (byStatus[s] || 0) + 1; });
  var regs = ss.getSheets()[0].getDataRange().getValues().filter(function (r) { return r[0] instanceof Date; }), byTrip = {};
  regs = regs.filter(function (r) { return !/^בוטל/.test(String(r[7] || '')); });
  regs.forEach(function (r) { var t = String(r[1] || ''); byTrip[t] = (byTrip[t] || 0) + 1; });
  return {
    ok: true,
    users: users.length,
    newWeek: users.filter(function (r) { return now - ts(r[2]) < wk; }).length,
    activeWeek: users.filter(function (r) { return now - ts(r[3]) < wk; }).length,
    recent: users.sort(function (a, b) { return ts(b[3]) - ts(a[3]); }).slice(0, 15).map(function (r) { return { name: String(r[1] || ''), email: String(r[0]), last: fmt(r[3]), days: Number(r[4]) || 1 }; }),
    ads: byStatus,
    regs: regs.length,
    clicks: (function () { var c = ss.getSheetByName('לחיצות'); if (!c) return []; return c.getDataRange().getValues().slice(1).map(function (r) { return { kind: String(r[0]), item: String(r[1]), n: Number(r[2]) || 0 }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 40); })(),
    trips: Object.keys(byTrip).map(function (k) { return { trip: k, n: byTrip[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 10)
  };
}


/* ---------- לוח ניהול (מנהל בלבד) ---------- */
function adminData(d) {
  var st = stats(d); // בודק שזה המנהל
  var ads = sheet().getDataRange().getValues().slice(1), pending = [], live = [];
  ads.forEach(function (r) {
    var it = toItem(r, true); it.email = String(r[16] || '');
    if (r[2] === 'ממתין') pending.push(it);
    else if (r[2] === 'מאושר') { it.expired = DAYS > 0 && it.days > DAYS; live.push(it); }
  });
  var regs = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getDataRange().getValues()
    .filter(function (r) { return r[0] instanceof Date; })
    .map(function (r) { var it = regItem(r); it.date = Utilities.formatDate(r[0], 'Asia/Jerusalem', 'dd.MM.yy HH:mm'); it.name = String(r[2] || ''); it.phone = String(r[3] || '').replace(/[^\d+]/g, ''); it.vehicle = String(r[4] || ''); it.plate = String(r[5] || ''); it.email = String(r[6] || ''); it.pax = Number(r[8]) || 0; it.make = String(r[9] || ''); it.model = String(r[10] || ''); return it; })
    .sort(function (a, b) { return b.t - a.t; }).slice(0, 600);
  var u = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('משתמשים'), users = [];
  if (u) users = u.getDataRange().getValues().slice(1).map(function (r) {
    var f = function (x) { return x instanceof Date ? Utilities.formatDate(x, 'Asia/Jerusalem', 'dd.MM.yy') : String(x || ''); };
    return { email: String(r[0]), name: String(r[1] || ''), first: f(r[2]), ft: r[2] instanceof Date ? r[2].getTime() : 0, last: f(r[3]), lt: r[3] instanceof Date ? r[3].getTime() : 0, days: Number(r[4]) || 1 };
  }).sort(function (a, b) { return b.lt - a.lt; });
  // שמות תצוגה שהמנהל קבע (למשל בעברית). הנתונים המקוריים בגיליון לא משתנים
  var NM = nameMap();
  function nm(o, keys) { for (var i = 0; i < keys.length; i++) { var k = String(keys[i] || '').toLowerCase().trim(); if (k && NM[k]) { o.orig = o.name; o.name = NM[k]; return; } } }
  regs.forEach(function (r) { nm(r, [r.email, r.phone, r.name]); });
  users.forEach(function (x) { nm(x, [x.email, x.name]); });
  st.names = NM;
  st.pending = pending.reverse(); st.live = live.reverse(); st.regList = regs; st.userList = users; st.closed = closedTrips(); st.mealCfg = mealCfg(); st.tripInfo = tripInfoMap(); st.flags = flagList(); st.dupOk = true;
  return st;
}
function adminSet(d) {
  var email = verifyUser(d.idToken);
  if (email !== TO) throw new Error('למנהל בלבד');
  var status = String(d.status || '');
  if (['מאושר', 'נדחה', 'נמכר', 'נמחק', 'ממתין'].indexOf(status) < 0) throw new Error('סטטוס');
  var f = findRow(clean(d.id, 20)); if (!f) throw new Error('המודעה לא נמצאה');
  f.sh.getRange(f.r, COL.status).setValue(status);
  if (status === 'מאושר') f.sh.getRange(f.r, COL.date).setValue(new Date());
  return { ok: true, status: status };
}

/* ---------- רשימת המודעות לאתר ---------- */
// התמונה הראשונה של מודעה מאושרת, לשיתוף כתמונה בוואטסאפ (הדרייב לא מאפשר לדפדפן להשתמש בה ישירות)
function adImage(id) {
  var f = findRow(String(id || '').replace(/[^\w-]/g, '').slice(0, 40));
  if (!f || f.row[2] !== 'מאושר') return { ok: false };
  var pid = String(f.row[14] || '').split(',').filter(String)[0];
  if (!pid) return { ok: false };
  var cache = CacheService.getScriptCache(), key = 'img' + pid, hit = cache.get(key);
  if (hit) return { ok: true, mime: 'image/jpeg', b64: hit };
  var blob = DriveApp.getFileById(pid).getBlob();
  if (blob.getBytes().length > 1500000) { try { blob = DriveApp.getFileById(pid).getThumbnail(); } catch (e) {} }
  var b64 = Utilities.base64Encode(blob.getBytes());
  if (b64.length < 95000) cache.put(key, b64, 21600);
  return { ok: true, mime: blob.getContentType() || 'image/jpeg', b64: b64 };
}
function listings() {
  var v = sheet().getDataRange().getValues(), out = [];
  for (var r = 1; r < v.length; r++) {
    if (v[r][2] !== 'מאושר') continue;
    var it = toItem(v[r], false);
    if (!(it.days >= 0) || (DAYS > 0 && it.days > DAYS)) continue;
    out.push(it);
  }
  return out;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// להרצה פעם אחת מהעורך: יוצר את הלשונית, התיקייה ומפתח המנהל, ומבקש הרשאות.
function setup() {
  sheet().getRange('C2:C2000').setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['ממתין', 'מאושר', 'נדחה', 'נמכר', 'נמחק'], true).build());
  var sh = sheet(); if (sh.getRange(1, 17).getValue() !== 'מייל') sh.getRange(1, 17).setValue('מייל');
  folder(); adminKey();
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo', { muteHttpExceptions: true }); // מבקש הרשאה לבדיקת כניסה
}

/* ---------- ארכיון תקנונים חתומים בדרייב ---------- */
// כל תקנון שנחתם נשמר גם בתיקייה "אנשי השטח - תקנונים חתומים" (פרטית, רק בדרייב של המנהל)
var TERMS_FOLDER_ID = '1JoUh6VQmN93fUFbPfAjWc1UrZPYTeWXb';
function saveTerms_(pdf, name, email) {
  try {
    var d = Utilities.formatDate(new Date(), 'Asia/Jerusalem', 'yyyy-MM-dd');
    DriveApp.getFolderById(TERMS_FOLDER_ID).createFile(pdf.copyBlob().setName('תקנון - ' + name + ' - ' + email + ' - ' + d + '.pdf'));
  } catch (e) { console.error('saveTerms', e); } // לא עוצר את ההרשמה אם הדרייב לא זמין
}
