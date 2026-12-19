(function(){
function short(k){return k.split('-').reverse().join('.')}
var CAL_ID='43b6922b3142289d04784d35bae7a6c19e2e2d8642f1fad292868012fda7ccca@group.calendar.google.com';
function todayK(){return new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'})}
function label(t){var a=short(t.date);if(t.end&&t.end!==t.date)a=(t.date.slice(0,4)===t.end.slice(0,4)?a.slice(0,5):a)+'–'+short(t.end);return t.name+' · '+a}
function upcoming(trips){var today=todayK();return trips.filter(function(t){return (t.end||t.date)>=today}).sort(function(a,b){return a.date<b.date?-1:1})}
// טעינת הטיולים מהיומן (ואם נכשל, מהרשימה הידנית)
function loadTrips(cal,dbg){
  if(!CALENDAR_KEY) return Promise.resolve(upcoming(TRIPS));
  return fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(cal)+'/events?singleEvents=true&orderBy=startTime&maxResults=20&timeMin='+new Date().toISOString()+'&key='+CALENDAR_KEY+'&_='+Date.now(),{cache:'no-store'})
  .then(function(r){if(!r.ok) throw 0; return r.json()}).then(function(j){
    if(dbg) dbg(j);
    return upcoming((j.items||[]).filter(function(e){return e.start}).map(function(e){
      function day(x){return new Date(x).toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'})}
      var s=e.start.date||day(e.start.dateTime), end=s;
      // באירוע של יום שלם תאריך הסיום ביומן הוא היום שאחרי
      if(e.end&&e.end.date){var d=new Date(e.end.date+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()-1); end=d.toISOString().slice(0,10)}
      else if(e.end&&e.end.dateTime) end=day(new Date(e.end.dateTime).getTime()-1);
      return {ts:e.start.dateTime?new Date(e.start.dateTime).getTime():0,end:end,date:s,name:e.summary||'טיול',place:e.location||''}}));
  }).catch(function(){ if(TRIPS.length) return upcoming(TRIPS); throw 0 });
}

// טיולים שההרשמה אליהם נעולה (השיירה מלאה). נקבע בלוח הניהול
function closedList(){
  if(!window.API_URL) return Promise.resolve([]);
  return fetch(API_URL+'?action=regInfo&_='+Date.now()).then(function(r){return r.json()}).then(function(j){return j.closed||[]}).catch(function(){return []});
}
window.TRIPAPI={load:function(){return loadTrips(CAL_ID)},label:label,closed:closedList};

// בדף ההרשמה: רק הטיול הקרוב, בלי אפשרות לשנות
var field=document.getElementById('d');
if(field){
  field.readOnly=true; field.value=''; field.placeholder='טוען את הטיול הקרוב…'; field.classList.add('locked');
  loadTrips(CAL_ID).then(function(list){
    if(list.length){field.value=label(list[0]); field.classList.remove('bad'); field.placeholder='';
      closedList().then(function(c){ if(c.indexOf(field.value)<0) return;
        var n=document.createElement('div'); n.className='regfull';
        n.innerHTML='<div class="v">🚙</div><h2>השיירה מלאה</h2><p>ההרשמה ל<b></b> נסגרה, כי כל המקומות כבר תפוסים.</p><p>מקווים לראות אתכם בטיול הבא! עדכונים על טיולים חדשים מגיעים קודם בקבוצת הוואטסאפ.</p><a href="https://chat.whatsapp.com/Cq5MzI6njIgBBiydEVZkpB" target="_blank" rel="noopener">לקבוצת הוואטסאפ</a>';
        n.querySelector('b').textContent=field.value;
        var f=document.getElementById('rf'); f.parentNode.insertBefore(n,f); document.body.classList.add('regclosed');
      });
    }
    else field.placeholder='אין כרגע טיול פתוח להרשמה';
  }).catch(function(){field.placeholder='לא הצלחנו לטעון את הטיול. נסו לרענן את הדף.'});
}

// בדף הבית: רשימת הטיולים הקרובים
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
var WX={0:'שמיים בהירים',1:'בהיר ברובו',2:'מעונן חלקית',3:'מעונן',45:'ערפל',48:'ערפל',51:'טפטוף',53:'טפטוף',55:'טפטוף',61:'גשם קל',63:'גשם',65:'גשם חזק',80:'ממטרים',81:'ממטרים',82:'ממטרים חזקים',95:'סופת רעמים',96:'סופת רעמים',99:'סופת רעמים'};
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
function weather(t,today,out){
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
    out.textContent='תחזית ליום הטיול: '+txt;
  }).catch(function(){ if(/[?&]debug=1/.test(location.search)) out.textContent='אין תחזית: לא נמצא מיקום ('+list.join(' / ')+')' });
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
  var go=el('a','הרשמה לטיול'); go.className='join';
  go.href='register.html';
  card.appendChild(go); box.appendChild(card);
  closedList().then(function(c){ if(c.indexOf(label(t))<0) return;
    var full=el('span','השיירה מלאה · ההרשמה סגורה'); full.className='join full'; go.replaceWith(full); });
}
function fail(){ box.textContent='לא הצלחנו לטעון את הטיולים כרגע. נסו לרענן את הדף.' }
loadTrips(CAL, /[?&]debug=1/.test(location.search)?function(j){var pre=el('pre',(j.items||[]).map(function(e){return (e.status||'?')+' | '+(e.summary||'')+' | '+((e.start&&(e.start.date||e.start.dateTime))||'')+' | loc='+(e.location||'-')+' | '+(e.updated||'')}).join('\n')||'(אין אירועים)'); pre.style.cssText='direction:ltr;text-align:left;font-size:12px;white-space:pre-wrap;background:#fff;padding:8px;margin:8px 0'; box.parentNode.appendChild(pre)}:null).then(draw).catch(fail);
})();
