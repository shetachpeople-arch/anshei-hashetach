(function(){
function short(k){return k.split('-').reverse().join('.')}
var CAL_ID='43b6922b3142289d04784d35bae7a6c19e2e2d8642f1fad292868012fda7ccca@group.calendar.google.com';
function todayK(){return new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'})}
function label(t){var a=short(t.date);if(t.end&&t.end!==t.date)a=(t.date.slice(0,4)===t.end.slice(0,4)?a.slice(0,5):a)+'–'+short(t.end);return t.name+' · '+a}
function upcoming(trips){var today=todayK();return trips.filter(function(t){return (t.end||t.date)>=today}).sort(function(a,b){return a.date<b.date?-1:1})}
function mapEv(e){
  function day(x){return new Date(x).toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'})}
  var s=e.start.date||day(e.start.dateTime), end=s;
  // באירוע של יום שלם תאריך הסיום ביומן הוא היום שאחרי
  if(e.end&&e.end.date){var d=new Date(e.end.date+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()-1); end=d.toISOString().slice(0,10)}
  else if(e.end&&e.end.dateTime) end=day(new Date(e.end.dateTime).getTime()-1);
  return {ts:e.start.dateTime?new Date(e.start.dateTime).getTime():0,end:end,date:s,name:e.summary||'טיול',place:e.location||'',desc:e.description||''}}
// טיולים שכבר היו (להיסטוריה בלוח הניהול), החדש קודם
function loadPast(days){
  if(!CALENDAR_KEY) return Promise.resolve([]);
  var from=new Date(Date.now()-(days||365)*864e5).toISOString(), today=todayK();
  return fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(CAL_ID)+'/events?singleEvents=true&orderBy=startTime&maxResults=100&timeMin='+from+'&timeMax='+new Date().toISOString()+'&key='+CALENDAR_KEY+'&_='+Date.now(),{cache:'no-store'})
    .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){return (j.items||[]).filter(function(e){return e.start}).map(mapEv).filter(function(t){return (t.end||t.date)<today}).sort(function(a,b){return a.date<b.date?1:-1})})
    .catch(function(){return []});
}
// אפשרויות לבחירת טיול: קרובים ואחר כך טיולים קודמים
function tripOptions(list,sel,esc){var today=todayK(),up='',past='';
  list.forEach(function(t,i){var o='<option value="'+i+'"'+(i===sel?' selected':'')+'>'+esc(label(t))+'</option>';if((t.end||t.date)>=today)up+=o;else past+=o});
  return (up?'<optgroup label="טיולים קרובים">'+up+'</optgroup>':'')+(past?'<optgroup label="טיולים קודמים">'+past+'</optgroup>':'')}
// טעינת הטיולים מהיומן (ואם נכשל, מהרשימה הידנית)
function loadTrips(cal,dbg){
  if(!CALENDAR_KEY) return Promise.resolve(upcoming(TRIPS));
  return fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(cal)+'/events?singleEvents=true&orderBy=startTime&maxResults=20&timeMin='+new Date().toISOString()+'&key='+CALENDAR_KEY+'&_='+Date.now(),{cache:'no-store'})
  .then(function(r){if(!r.ok) throw 0; return r.json()}).then(function(j){
    if(dbg) dbg(j);
    return upcoming((j.items||[]).filter(function(e){return e.start}).map(mapEv));
  }).catch(function(){ if(TRIPS.length) return upcoming(TRIPS); throw 0 });
}

// טיולים שההרשמה אליהם נעולה (השיירה מלאה). נקבע בלוח הניהול
var RI=null;
function regInfo(){
  if(!window.API_URL) return Promise.resolve({});
  if(!RI) RI=fetch(API_URL+'?action=regInfo&_='+Date.now()).then(function(r){return r.json()}).catch(function(){RI=null;return {}});
  return RI;
}
function closedList(){return regInfo().then(function(j){return j.closed||[]})}
// פרטי טיול שנשמרו בלוח הניהול (לפי תאריך): meet, gather, depart, food, back, route, gear, level, notes
function infoMap(){return regInfo().then(function(j){return j.info||{}})}
// כל טיול סגור להרשמה עד שהמנהל פותח אותו (נשמר כ"פתוח: <טיול>"), גם כשהוא הופך לטיול הקרוב.
// מעבר: כל עוד לא נפתח אף טיול בשיטה החדשה, הטיול הקרוב נשאר פתוח כמו קודם
var OPENP='פתוח: ';
function isOpen(t,i,closed){var L=label(t);if(closed.indexOf(L)>=0)return false;if(closed.indexOf(OPENP+L)>=0)return true;
  return i===0&&!closed.some(function(x){return x.indexOf(OPENP)===0})}
// עזרים לפרטי טיול: נקודת מפגש (טקסט ו/או קישור וויז), מה להביא (כולל טבילה במעיין), טקסט לפי אזור
var GEAR_DEF='מים אישיים לכל היושבים בכלי, ביגוד בהתאם לעונה';
var SPRING_GEAR='מגבת, בגד ים, כפכפים ובגדים להחלפה';
var FUEL='להגיע מתודלקים ומוכנים ליציאה';
function meetParts(m){m=String(m||'');var u=(m.match(/https?:\/\/\S+/)||[])[0]||'',t=m.replace(u,'').replace(/[\s:–-]+$/,'').trim();return {text:t,url:u}}
function gearText(v){var g=(v.gear||'').trim();if(v.spring)g=g?g.replace(/[,.\s]+$/,'')+', '+SPRING_GEAR:SPRING_GEAR;return g}
var REGIONS=[
  [/צאלים|חלוצה|ניצנה|חולות/,'טיול בחולות המערביים של הנגב, באזור צאלים: דיונות חול רכות, נחלים רחבים ונופי מדבר פתוחים. בחול נוסעים עם לחץ אוויר נמוך בצמיגים ובקצב רגוע, וכדאי מדחס להחזרת הלחץ בסוף היום.'],
  [/גולן|קצרין|כנרת/,'טיול ברמת הגולן: דרכי עפר בין שדות בזלת, תצפיות על הכנרת והעמקים, ובחורף הרבה ירוק, פלגי מים ובוץ. השטח סלעי, אז נוסעים לאט ושומרים על הצמיגים.'],
  [/בן שמן/,'טיול ביער בן שמן: שבילי יער מוצלים בין עצי אורן, עליות וירידות קצרות ושבילים מתפתלים. קרוב למרכז ומתאים לבוקר קליל. ביער יש גם רוכבי אופניים והולכי רגל, אז נוסעים בזהירות.'],
  [/כרמל/,'טיול בהר הכרמל: שבילי חורש ויער, עליות תלולות ונוף לים ולעמק. בחלק מהשבילים יש אבנים ומדרגות סלע, אז נוסעים לאט. הכרמל רגיש לשריפות: לא מבעירים אש מחוץ למקומות המותרים.'],
  [/גוברין|לכיש/,'טיול באזור בית גוברין: גבעות גיר לבנות, שדות ויערות קק"ל, ומערות עתיקות כמעט בכל פינה. שבילים רחבים ונוחים עם נקודות תצפית יפות.'],
  [/שפלה|כרמי יוסף|לטרון|בית שמש/,'טיול בשפלת יהודה, באזור כרמי יוסף: גבעות רכות, כרמים, שדות ויערות קק"ל, עם נוף פתוח עד מישור החוף. מסלול נעים ונוח, ובחורף הכל ירוק.'],
  [/מדבר יהודה|ים המלח|ערד/,'טיול במדבר יהודה: נחלים יבשים, מצוקים ותצפיות על ים המלח. השטח פתוח וחם גם בחורף, אז מביאים הרבה מים.'],
  [/רמון|מצפה|ערבה|אילת|נגב/,'טיול במדבר הנגב: מכתשים, ואדיות רחבים ונופי מדבר עוצרי נשימה. מרחקים גדולים בין נקודות, אז מגיעים עם מיכל מלא והרבה מים.'],
  [/גליל|מירון|צפת/,'טיול בגליל: יערות, דרכי עפר בין כפרים ותצפיות על הרים ועמקים. בחורף יש בוץ ומים בשבילים.']];
function regionText(t){var s=((t&&t.name)||'')+' '+((t&&t.place)||'');for(var i=0;i<REGIONS.length;i++)if(REGIONS[i][0].test(s))return REGIONS[i][1];
  var p=t&&t.place?t.place.replace(/,\s*ישראל$/,''):'';return 'טיול שטח של אנשי השטח'+(p?' באזור '+p:'')+': דרכי עפר, נופים פתוחים וחברה טובה. נוסעים בשיירה, שומרים מרחק ומשאירים את השטח נקי.'}
// עצירת אוכל: foodStop '0' = אין (עוצרים בדרך). אחרת יש, עם טקסט קצר
var FOOD_YES='נעשה עצירה להכנת ארוחת שטח שנביא מראש, כמיטב המסורת 🍳', FOOD_NO='אין עצירת אוכל מאורגנת. נעצור בעגלת קפה או פודטראק על הדרך ☕';
function foodStopText(v){return v.foodStop==='0'?FOOD_NO:((v.foodText||'').trim()||FOOD_YES)}
// אזור כללי לפרסום לפני ההרשמה (בלי נקודת מפגש מדויקת)
function areaOf(t,v){if(v&&v.area)return v.area;var p=t&&t.place?t.place.replace(/,\s*ישראל$/,'').trim():'';return p?(/^אזור/.test(p)?p:'אזור '+p):''}
window.TRIPAPI={load:function(){return loadTrips(CAL_ID)},past:loadPast,tripOptions:tripOptions,label:label,closed:closedList,info:infoMap,foodStopText:foodStopText,areaOf:areaOf,FOOD_YES:FOOD_YES,FOOD_NO:FOOD_NO,meetParts:meetParts,gearText:gearText,regionText:regionText,GEAR_DEF:GEAR_DEF,FUEL:FUEL,SPRING_GEAR:SPRING_GEAR,isOpen:isOpen,OPENP:OPENP,today:todayK};

// בדף ההרשמה: רק הטיול הקרוב, בלי אפשרות לשנות
var field=document.getElementById('d');
if(field){
  field.readOnly=true; field.value=''; field.placeholder='טוען את הטיול הקרוב…'; field.classList.add('locked');
  loadTrips(CAL_ID).then(function(list){
    if(list.length){
      var q=new URLSearchParams(location.search).get('t'), idx=0;
      list.forEach(function(t,i){if(q&&t.date===q&&!idx)idx=i});
      var t=list[idx]; field.value=label(t); field.classList.remove('bad'); field.placeholder='';
      closedList().then(function(c){ if(isOpen(t,idx,c)) return;
        var full=c.indexOf(field.value)>=0, n=document.createElement('div'); n.className='regfull';
        n.innerHTML=full?'<div class="v">🚙</div><h2>השיירה מלאה</h2><p>ההרשמה ל<b></b> נסגרה, כי כל המקומות כבר תפוסים.</p><p>מקווים לראות אתכם בטיול הבא! עדכונים על טיולים חדשים מגיעים קודם בקבוצת הוואטסאפ.</p><a href="https://chat.whatsapp.com/Cq5MzI6njIgBBiydEVZkpB" target="_blank" rel="noopener">לקבוצת הוואטסאפ</a>'
          :'<div class="v">🗓️</div><h2>ההרשמה עוד לא נפתחה</h2><p>ההרשמה ל<b></b> תיפתח בהמשך.</p><p>נעדכן בקבוצת הוואטסאפ ברגע שהיא נפתחת.</p><a href="https://chat.whatsapp.com/Cq5MzI6njIgBBiydEVZkpB" target="_blank" rel="noopener">לקבוצת הוואטסאפ</a>';
        n.querySelector('b').textContent=field.value;
        var f=document.getElementById('rf'); f.parentNode.insertBefore(n,f); document.body.classList.add('regclosed');
      });
    }
    else field.placeholder='אין כרגע טיול פתוח להרשמה';
  }).catch(function(){field.placeholder='לא הצלחנו לטעון את הטיול. נסו לרענן את הדף.'});
}

// בדף הבית: רשימת הטיולים הקרובים
var WX={0:'שמיים בהירים',1:'בהיר ברובו',2:'מעונן חלקית',3:'מעונן',45:'ערפל',48:'ערפל',51:'טפטוף',53:'טפטוף',55:'טפטוף',61:'גשם קל',63:'גשם',65:'גשם חזק',80:'ממטרים',81:'ממטרים',82:'ממטרים חזקים',95:'סופת רעמים',96:'סופת רעמים',99:'סופת רעמים'};
window.TRIPAPI.weather=weather; window.TRIPAPI.locate=function(t){var list=candidates(t);function next(i){if(i>=list.length)return Promise.resolve(null);var c=list[i];return (typeof c==='object'?Promise.resolve(c):geo(c)).then(function(p){return p||next(i+1)})}return next(0)};
var box=document.getElementById('triplist'); if(!box) return;
var CAL=box.dataset.cal||CAL_ID, sheet;
function el(t,x){var e=document.createElement(t); if(x!==undefined)e.textContent=x; return e}
function nice(k){return new Date(k+'T12:00:00').toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric',year:'numeric'})}
function range(t){return t.end&&t.end!==t.date?'מ'+nice(t.date)+' עד '+nice(t.end):nice(t.date)}
function open(t){
  if(sheet) sheet.remove();
  sheet=el('div'); sheet.id='tripsheet'; sheet.setAttribute('role','dialog');
  sheet.appendChild(el('div',t.name+' · '+range(t)));
  if(t.place) sheet.appendChild(el('div',t.place));
  var go=el('button','להצטרף לטיול'); go.type='button';
  go.onclick=function(){location.href='register.html'};
  var x=el('button','סגירה'); x.type='button'; x.onclick=function(){sheet.remove()};
  sheet.appendChild(go); sheet.appendChild(x); document.body.appendChild(sheet);
}
function dayDiff(a,b){return Math.round((new Date(a+'T12:00:00Z')-new Date(b+'T12:00:00Z'))/864e5)}
function countdown(t,today){
  var d=dayDiff(t.date,today);
  if(d>1) return 'עוד '+d+' ימים לטיול';
  if(d===1) return 'הטיול מחר!';
  return 'הטיול מתקיים היום!';
}
// תחזית לפי המיקום שכתוב באירוע (או שם יישוב מהכותרת). בלי מיקום שנמצא, לא מוצגת תחזית
function geo(q){
  return fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=he&country_code=IL&name='+encodeURIComponent(q))
  .then(function(r){return r.json()}).then(function(g){
    var p=g.results&&g.results[0]; if(p) return {lat:p.latitude,lon:p.longitude};
    return fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=il&accept-language=he&q='+encodeURIComponent(q))
    .then(function(r){return r.json()}).then(function(n){return n[0]?{lat:+n[0].lat,lon:+n[0].lon}:null});
  }).catch(function(){return null});
}
function candidates(t){
  var c=[], m=(t.place||'').match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if(m) return [{lat:+m[1],lon:+m[2]}];
  (t.place||'').split(/[,|\u2013\u2014]|\s-\s/).forEach(function(x){x=x.trim(); if(x.length>1&&x!=='ישראל') c.push(x)});
  (t.name||'').split(/\s+/).forEach(function(w){if(/^(טיול|אנשי|השטח|בדיקה)$/.test(w)) return; if(w.length>3) w=w.replace(/^ל/,''); if(w.length>2) c.push(w)});
  return c.slice(0,6);
}
function weather(t,today,out,pre){
  var d=dayDiff(t.date,today);
  if(d<0||d>14) return;
  var list=candidates(t);
  function next(i){
    if(i>=list.length) return Promise.reject(0);
    var c=list[i]; return (typeof c==='object'?Promise.resolve(c):geo(c)).then(function(p){return p||next(i+1)});
  }
  next(0).then(function(p){
    return fetch('https://api.open-meteo.com/v1/forecast?latitude='+p.lat+'&longitude='+p.lon+'&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FJerusalem&start_date='+t.date+'&end_date='+t.date)
  }).then(function(r){return r.json()}).then(function(w){
    var D=w.daily; if(!D||!D.time||!D.time.length) throw 0;
    var txt=(WX[D.weathercode[0]]||'')+' · '+Math.round(D.temperature_2m_min[0])+'°–'+Math.round(D.temperature_2m_max[0])+'°';
    if(D.precipitation_probability_max&&D.precipitation_probability_max[0]!=null) txt+=' · סיכוי לגשם '+D.precipitation_probability_max[0]+'%';
    out.textContent=(pre==null?'תחזית ליום הטיול: ':pre)+txt;
  }).catch(function(){ if(pre!=null) out.textContent=''; if(/[?&]debug=1/.test(location.search)) out.textContent='אין תחזית: לא נמצא מיקום ('+list.join(' / ')+')' });
}
function draw(trips){
  var today=todayK(); trips=upcoming(trips);
  box.textContent='';
  if(!trips.length){box.appendChild(el('p','עדיין לא נקבע טיול הבא. עקבו אחרינו בוואטסאפ לעדכונים.'));return}
  var t=trips[0], card=el('div'); card.id='nexttrip';
  card.appendChild(el('span','הטיול הבא')).className='lbl';
  card.appendChild(el('strong',t.name));
  card.appendChild(el('span',range(t)+(t.place?' · '+t.place:'')));
  var cd=el('span',countdown(t,today)); cd.className='cd'; card.appendChild(cd);
  var wx=el('span'); wx.className='wx'; card.appendChild(wx); weather(t,today,wx);
  // הכפתור מתעדכן אחרי שבודקים אם ההרשמה פתוחה ואם מולאו פרטי טיול
  var go=el('span','…'); go.className='join full';
  card.appendChild(go);
  box.appendChild(card);
  // שלושת הטיולים שאחריו
  var more=trips.slice(1,4), btns=[];
  if(more.length){
    var sec=el('div'); sec.className='moretrips'; sec.appendChild(el('h3','הטיולים הבאים'));
    more.forEach(function(m){
      var c=el('div'); c.className='mtrip';
      var info=el('div'); info.className='mlink'; info.appendChild(el('strong',m.name));
      var sm=function(k){return new Date(k+'T12:00:00').toLocaleDateString('he-IL',{weekday:'short',day:'numeric',month:'numeric'})};
      info.appendChild(el('span',sm(m.date)+(m.end&&m.end!==m.date?' עד '+sm(m.end):'')+(m.place?' · '+m.place:'')));
      c.appendChild(info);
      var st=el('span','הרשמה בקרוב'); st.className='soon'; c.appendChild(st); btns.push([m,st,info]);
      sec.appendChild(c);
    });
    box.appendChild(sec);
  }
  // פתוח + מולאו פרטים: לדף פרטי הטיול וההרשמה. פתוח בלי פרטים: ישר להרשמה. סגור: בלי קישור
  function dest(x,info){return info[x.date]&&Object.keys(info[x.date]).length?'trip.html?t='+x.date:'register.html?t='+x.date}
  regInfo().then(function(j){var c=j.closed||[], info=j.info||{};
    if(c.indexOf(label(t))>=0){var full=el('span','השיירה מלאה · ההרשמה סגורה'); full.className='join full'; go.replaceWith(full)}
    else if(!isOpen(t,0,c)){var soon=el('span','ההרשמה תיפתח בקרוב'); soon.className='join full'; go.replaceWith(soon)}
    else{var hasD=dest(t,info).indexOf('trip.html')===0, a=el('a',hasD?'פרטי הטיול והרשמה':'הרשמה לטיול'); a.className='join'; a.href=dest(t,info); go.replaceWith(a)}
    btns.forEach(function(x,i){ if(!isOpen(x[0],i+1,c)) return;
      var u=dest(x[0],info), a=el('a',u.indexOf('trip.html')===0?'פרטים והרשמה':'הרשמה'); a.className='mjoin'; a.href=u; x[1].replaceWith(a);
      if(u.indexOf('trip.html')===0){var l=el('a');l.className='mlink';l.href=u;while(x[2].firstChild)l.appendChild(x[2].firstChild);x[2].replaceWith(l)} });
  });
}
function fail(){ box.textContent='לא הצלחנו לטעון את הטיולים כרגע. נסו לרענן את הדף.' }
loadTrips(CAL, /[?&]debug=1/.test(location.search)?function(j){var pre=el('pre',(j.items||[]).map(function(e){return (e.status||'?')+' | '+(e.summary||'')+' | '+((e.start&&(e.start.date||e.start.dateTime))||'')+' | loc='+(e.location||'-')+' | '+(e.updated||'')}).join('\n')||'(אין אירועים)'); pre.style.cssText='direction:ltr;text-align:left;font-size:12px;white-space:pre-wrap;background:#fff;padding:8px;margin:8px 0'; box.parentNode.appendChild(pre)}:null).then(draw).catch(fail);
})();
