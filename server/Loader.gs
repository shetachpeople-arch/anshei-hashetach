// אנשי השטח - טוען הסקריפט. זה הקוד היחיד שמודבק ב-Apps Script, פעם אחת.
// הקוד האמיתי נמצא באתר: server/Code.gs בריפו. הטוען קורא אותו (עם זיכרון של 5 דקות),
// כך שכל עדכון שנדחף לאתר נכנס לשרת לבד, בלי העתק-הדבק ובלי "פריסה".
// אם GitHub לא זמין, משתמשים בעותק האחרון שנשמר בדרייב.
var LOADER = 'loader-1';
var CODE_URL = 'https://raw.githubusercontent.com/shetachpeople-arch/anshei-hashetach/main/server/Code.gs';
var CACHE_MIN = 5;

function doGet(e) { return app_().doGet(e); }
function doPost(e) { return app_().doPost(e); }

var APP_ = null;
function app_() {
  if (APP_) return APP_;
  var code = source_();
  APP_ = new Function(code + '\n;return { doGet: doGet, doPost: doPost, VERSION: VERSION };')();
  return APP_;
}

function ok_(code) { return code && code.indexOf('function doPost') >= 0 && code.indexOf('function doGet') >= 0 && code.length > 20000; }

function source_() {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get('code_n') || 0);
  if (n) {
    var parts = cache.getAll(Array.apply(null, Array(n)).map(function (_, i) { return 'code_' + i; }));
    var c = ''; for (var i = 0; i < n; i++) c += parts['code_' + i] || '';
    if (ok_(c)) return c;
  }
  var code = '';
  try {
    var r = UrlFetchApp.fetch(CODE_URL + '?t=' + Date.now(), { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) code = r.getContentText();
  } catch (err) { console.error(err); }
  if (ok_(code)) {
    var put = { code_n: '' }, size = 90000, k = 0;
    for (var p = 0; p < code.length; p += size) put['code_' + (k++)] = code.slice(p, p + size);
    put.code_n = String(k);
    cache.putAll(put, CACHE_MIN * 60);
    backup_(code);
    return code;
  }
  var b = backup_(); if (ok_(b)) return b;
  throw new Error('לא הצלחנו לטעון את קוד השרת');
}

// עותק גיבוי בדרייב (קובץ אחד, מתעדכן רק כשהקוד משתנה)
function backup_(code) {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('CODE_BACKUP'), f = null;
  try { if (id) f = DriveApp.getFileById(id); } catch (e) { f = null; }
  if (code == null) return f ? f.getBlob().getDataAsString('UTF-8') : '';
  if (f) { if (f.getBlob().getDataAsString('UTF-8') !== code) f.setContent(code); }
  else { f = DriveApp.createFile('anshei-hashetach-server-backup.js', code, 'text/plain'); props.setProperty('CODE_BACKUP', f.getId()); }
  return code;
}

// להרצה ידנית מהעורך: בודק שהטעינה עובדת ומנקה טריגרים ישנים של העדכון העצמי
function testLoader() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'selfUpdate') ScriptApp.deleteTrigger(t); });
  CacheService.getScriptCache().remove('code_n');
  var v = app_().VERSION;
  console.log('loaded ' + v);
  return v;
}
