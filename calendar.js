(function(){
// בדף ההרשמה: שם הטיול מגיע מהקישור
var field=document.getElementById('d');
if(field){var q=new URLSearchParams(location.search).get('trip'); if(q) field.value=q}

// בדף הבית: רשימת הטיולים הקרובים
var box=document.getElementById('triplist'); if(!box) return;
var CAL=box.dataset.cal, sheet;
function el(t,x){var e=document.createElement(t); if(x!==undefined)e.textContent=x; return e}
function nice(k){return new Date(k+'T12:00:00').toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric',year:'numeric'})}
function range(t){return t.end&&t.end!==t.date?'מ'+nice(t.date)+' עד '+nice(t.end):nice(t.date)}
function short(k){return k.split('-').reverse().join('.')}
function open(t){
  if(sheet) sheet.remove();
  sheet=el('div'); sheet.id='tripsheet'; sheet.setAttribute('role','dialog');
  sheet.appendChild(el('div',t.name+' · '+range(t)));
  if(t.place) sheet.appendChild(el('div',t.place));
  var go=el('button','להצטרף לטיול'); go.type='button';
  go.onclick=function(){location.href='register.html?trip='+encodeURIComponent(t.name+' - '+short(t.date)+(t.end&&t.end!==t.date?' עד '+short(t.end):''))};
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
// תחזית לפי המיקום ביומן. אם אין מיקום או שהתחזית לא זמינה, פשוט לא מציגים
function weather(t,today,out){
  var d=dayDiff(t.date,today);
  if(!t.place||d<0||d>14) return;
  fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=he&country_code=IL&name='+encodeURIComponent(t.place.split(',')[0]))
  .then(function(r){return r.json()}).then(function(g){
    var p=g.results&&g.results[0]; if(!p) throw 0;
    return fetch('https://api.open-meteo.com/v1/forecast?latitude='+p.latitude+'&longitude='+p.longitude+'&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FJerusalem&start_date='+t.date+'&end_date='+t.date)
  }).then(function(r){return r.json()}).then(function(w){
    var D=w.daily; if(!D||!D.time||!D.time.length) throw 0;
    var txt=(WX[D.weathercode[0]]||'')+' · '+Math.round(D.temperature_2m_min[0])+'°–'+Math.round(D.temperature_2m_max[0])+'°';
    if(D.precipitation_probability_max&&D.precipitation_probability_max[0]!=null) txt+=' · סיכוי לגשם '+D.precipitation_probability_max[0]+'%';
    out.textContent='תחזית ליום הטיול: '+txt;
  }).catch(function(){});
}
// תחילת היום בשעון ישראל, בלי תלות באזור הזמן של המכשיר
function ilStart(k){
  var g=Date.UTC(+k.slice(0,4),+k.slice(5,7)-1,+k.slice(8,10),0,0,0)-2*36e5;
  var h=+new Date(g).toLocaleString('en-GB',{timeZone:'Asia/Jerusalem',hour:'2-digit',hour12:false});
  return h===1?g-36e5:g; // 01:00 בישראל = שעון קיץ
}
function clock(t){
  var target=t.ts||ilStart(t.date), box=el('div'); box.className='clock'; box.setAttribute('role','timer'); box.setAttribute('aria-label','ספירה לאחור לטיול');
  var parts=[['ימים'],['שעות'],['דקות'],['שניות']], nums=[];
  parts.forEach(function(p){var c=el('div'),n=el('b','0'),l=el('small',p[0]);c.appendChild(n);c.appendChild(l);box.appendChild(c);nums.push(n)});
  function tick(){
    var ms=target-Date.now();
    if(ms<=0){box.textContent='';var n=el('strong','הטיול יצא לדרך!');n.className='go';box.appendChild(n);clearInterval(iv);return}
    var s=Math.floor(ms/1000), v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];
    v.forEach(function(x,i){nums[i].textContent=i?String(x).padStart(2,'0'):x});
  }
  var iv=setInterval(tick,1000); tick(); return box;
}
function draw(trips){
  var today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'});
  trips=trips.filter(function(t){return (t.end||t.date)>=today}).sort(function(a,b){return a.date<b.date?-1:1});
  box.textContent='';
  if(!trips.length){box.appendChild(el('p','עדיין לא נקבע טיול הבא. עקבו אחרינו בוואטסאפ לעדכונים.'));return}
  var t=trips[0], card=el('div'); card.id='nexttrip';
  card.appendChild(el('span','הטיול הבא')).className='lbl';
  card.appendChild(el('strong',t.name));
  card.appendChild(el('span',range(t)+(t.place?' · '+t.place:'')));
  card.appendChild(clock(t));
  var wx=el('span'); wx.className='wx'; card.appendChild(wx); weather(t,today,wx);
  var go=el('a','הרשמה לטיול'); go.className='join';
  go.href='register.html?trip='+encodeURIComponent(t.name+' - '+short(t.date)+(t.end&&t.end!==t.date?' עד '+short(t.end):''));
  card.appendChild(go); box.appendChild(card);
}
function fail(){ if(TRIPS.length) return draw(TRIPS); box.textContent='לא הצלחנו לטעון את הטיולים כרגע. נסו לרענן את הדף.' }
if(!CALENDAR_KEY) return fail();
fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(CAL)+'/events?singleEvents=true&orderBy=startTime&maxResults=20&timeMin='+new Date().toISOString()+'&key='+CALENDAR_KEY)
.then(function(r){if(!r.ok) throw 0; return r.json()}).then(function(j){
  draw((j.items||[]).filter(function(e){return e.start}).map(function(e){
    function day(x){return new Date(x).toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'})}
    var s=e.start.date||day(e.start.dateTime), end=s;
    // באירוע של יום שלם תאריך הסיום ביומן הוא היום שאחרי
    if(e.end&&e.end.date){var d=new Date(e.end.date+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()-1); end=d.toISOString().slice(0,10)}
    else if(e.end&&e.end.dateTime) end=day(new Date(e.end.dateTime).getTime()-1);
    return {ts:e.start.dateTime?new Date(e.start.dateTime).getTime():0,end:end,date:s,name:e.summary||'טיול',place:e.location||''}}));
}).catch(fail);
})();
