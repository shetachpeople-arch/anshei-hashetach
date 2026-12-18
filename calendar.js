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
function draw(trips){
  var today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'});
  trips=trips.filter(function(t){return (t.end||t.date)>=today}).sort(function(a,b){return a.date<b.date?-1:1});
  box.textContent='';
  if(!trips.length){box.appendChild(el('p','עדיין לא נקבע טיול הבא. עקבו אחרינו בוואטסאפ לעדכונים.'));return}
  var t=trips[0], card=el('div'); card.id='nexttrip';
  card.appendChild(el('span','הטיול הבא')).className='lbl';
  card.appendChild(el('strong',t.name));
  card.appendChild(el('span',range(t)+(t.place?' · '+t.place:'')));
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
    return {end:end,date:s,name:e.summary||'טיול',place:e.location||''}}));
}).catch(fail);
})();
