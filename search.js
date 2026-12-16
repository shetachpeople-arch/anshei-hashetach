(function(){
var items=[{"t": "מסלולים", "u": "routes.html", "x": "", "k": "קטגוריה"}, {"t": "מדבר יהודה: מארסאבא", "u": "routes.html", "x": "אנשי שטח", "k": "מסלול"}, {"t": "מעגלי ראש פינה וכפר בלום", "u": "routes.html", "x": "2026", "k": "מסלול"}, {"t": "מגידו, גלבוע, נחל הקיבוצים והמפלים", "u": "routes.html", "x": "מסלול של אנשי השטח", "k": "מסלול"}, {"t": "הר חורשן", "u": "routes.html", "x": "28.8", "k": "מסלול"}, {"t": "קישורים מומלצים", "u": "links.html", "x": "ציוד אביזרים קניות", "k": "קטגוריה"}, {"t": "תאורה", "u": "lights.html", "x": "לד פנסים דגלים מראות", "k": "קטגוריה"}, {"t": "דגלי לד \"בזוקה\", 60 ס\"מ", "u": "lights.html#item1", "x": "זוג מוטות לד באורך 60 ס\"מ עם שליטה בשלט ובאפליקציה. לפי תמונת המוצר, הערכה כוללת חבקים להתקנה וחיווט. לבדוק בקישור מה כלול בדגם שבוחרים.", "k": "תאורה"}, {"t": "זוג תאורות לד עם קיט התקנה", "u": "lights.html#item2", "x": "שני פנסי לד עם צמת חיווט, מתג ונתיכים. יש כמה צבעים לבחירה, והמחיר משתנה לפי הצבע.", "k": "תאורה"}, {"t": "זוג מראות צד עם תאורה", "u": "lights.html#item3", "x": "זוג מראות עם פנסי לד משולבים וחבק לצינור בקוטר \"1.75 או \"2. מדדו את צינור הכלוב לפני ההזמנה.", "k": "תאורה"}, {"t": "אביזרים", "u": "accessories.html", "x": "מטען טעינה טלפון מטף כיבוי אש", "k": "קטגוריה"}, {"t": "מטען מהיר לטלפון, להתקנה קבועה", "u": "accessories.html#item1", "x": "שקע USB-C ו-USB לטעינה מהירה, 12–24 וולט, עם תצוגת מתח ומכסה נגד מים.", "k": "אביזרים"}, {"t": "מטף כיבוי לרכב", "u": "accessories.html#item2", "x": "מטפית כיבוי קצף 0.6 ק\"ג + מתקן תלייה לשליפה נוחה. מטף קצף רב-תכליתי המיועד לשריפות קטנות. קומפקטי וקל לשימוש לבית, למטבח, לרכב, לשטח, סוללות ליתיום וכו'. יעיל במיוחד בכיבוי שריפות שמקורן בשמנים ובדלקים, אופטימלי לאזור המטבח.", "k": "אביזרים"}, {"t": "בישול בשטח", "u": "cooking.html", "x": "גזיה גזייה בישול גז", "k": "קטגוריה"}, {"t": "גזיית שטח עם רגליים (BRS-69)", "u": "cooking.html#item1", "x": "גזייה עם רגליים וצינור חיבור לבלוני הגז הקטנים שנמכרים בתחנות דלק.", "k": "בישול בשטח"}, {"t": "מי אנחנו", "u": "about.html", "x": "קהילה קבוצה", "k": "קטגוריה"}, {"t": "שאלות ותשובות", "u": "faq.html", "x": "שאלה תשובה ילדים ביטוח ציוד עלות ניסיון", "k": "קטגוריה"}, {"t": "תקנון הקבוצה", "u": "rules.html", "x": "תקנון כללים בטיחות פרטיות פרסום", "k": "קטגוריה"}, {"t": "צור קשר", "u": "contact.html", "x": "הצטרפות טופס מייל טלפון", "k": "קטגוריה"}, {"t": "יומן הטיולים", "u": "index.html#join", "x": "טיולים קרובים לוח", "k": "הצטרפות"}, {"t": "קבוצת הוואטסאפ", "u": "index.html#join", "x": "וואצאפ whatsapp הצטרפות", "k": "הצטרפות"}];
var header=document.querySelector('header'); if(!header) return;
var box=document.createElement('div');
box.style.cssText='max-width:1120px;margin:0 auto;padding:0 24px 12px';
box.innerHTML='<input type="search" aria-label="חיפוש באתר" placeholder="🔍 חיפוש באתר..." style="box-sizing:border-box;width:100%;min-height:44px;padding:0 14px;border-radius:6px;border:0;background:#F1F2EC;color:#1B241E;font:inherit;font-size:16px"><div role="region" aria-live="polite"></div>';
header.appendChild(box);
var input=box.querySelector('input'), out=box.lastChild;
function norm(s){return s.toLowerCase().replace(/["'׳״-]/g,'').replace(/וו/g,'ו').replace(/יי/g,'י')}
input.addEventListener('input',function(){
  out.textContent='';
  var words=norm(input.value).split(/\s+/).filter(Boolean); if(!words.length) return;
  var found=items.filter(function(i){var s=norm(i.t+' '+i.x+' '+i.k);return words.every(function(w){return s.indexOf(w)>-1})});
  if(!found.length){var p=document.createElement('p');p.textContent='לא נמצאו תוצאות';p.style.margin='8px 0 0';out.appendChild(p);return}
  found.slice(0,8).forEach(function(i){
    var a=document.createElement('a');a.href=i.u;a.textContent=i.t+' · '+i.k;
    a.style.cssText='display:block;padding:10px 14px;margin-top:4px;border-radius:6px;background:#FFFFFF;color:#1B241E;text-decoration:none';
    a.addEventListener('click',function(){input.value='';out.textContent=''});
    out.appendChild(a);
  });
});
})();
