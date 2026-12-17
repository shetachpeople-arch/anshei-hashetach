(function(){
var box=document.getElementById('tripcal'); if(!box) return;
var CAL='43b6922b3142289d04784d35bae7a6c19e2e2d8642f1fad292868012fda7ccca@group.calendar.google.com', trips=TRIPS.slice(), view=new Date(); view.setDate(1);
function el(t,x,c){var e=document.createElement(t); if(x!==undefined)e.textContent=x; if(c)e.className=c; return e}
function key(y,m,d){return y+'-'+('0'+(m+1)).slice(-2)+'-'+('0'+d).slice(-2)}
function nice(k){return k.split('-').reverse().join('.')}
var sheet;
function open(list){
  if(sheet) sheet.remove();
  sheet=el('div'); sheet.id='tripsheet'; sheet.setAttribute('role','dialog');
  list.forEach(function(t){
    sheet.appendChild(el('div',t.name+' · '+nice(t.date)+(t.place?' · '+t.place:'')));
    var b=el('button','להרשמה לטיול'); b.type='button';
    b.onclick=function(){document.getElementById('d').value=t.name+' - '+nice(t.date); sheet.remove(); document.getElementById('rf').scrollIntoView({behavior:'smooth'}); document.getElementById('n').focus({preventScroll:true})};
    sheet.appendChild(b);
  });
  var c=el('button','סגירה'); c.type='button'; c.onclick=function(){sheet.remove()}; sheet.appendChild(c);
  document.body.appendChild(sheet);
}
function draw(){
  var y=view.getFullYear(), m=view.getMonth(); box.textContent='';
  var bar=el('div',undefined,'bar');
  function nav(txt,label,step){var b=el('button',txt); b.type='button'; b.setAttribute('aria-label',label); b.onclick=function(){view.setMonth(view.getMonth()+step); draw()}; return b}
  bar.appendChild(nav('›','החודש הקודם',-1)); bar.appendChild(el('span',view.toLocaleDateString('he-IL',{month:'long',year:'numeric'}))); bar.appendChild(nav('‹','החודש הבא',1));
  box.appendChild(bar);
  var g=el('div',undefined,'days'); ['א','ב','ג','ד','ה','ו','ש'].forEach(function(d){g.appendChild(el('span',d))});
  for(var i=0;i<view.getDay();i++) g.appendChild(el('span'));
  var n=new Date(y,m+1,0).getDate(), any=false;
  for(var d=1;d<=n;d++){(function(d){
    var k=key(y,m,d), list=trips.filter(function(t){return t.date===k});
    if(!list.length){g.appendChild(el('span',d));return}
    any=true; var b=el('button',d); b.type='button'; b.setAttribute('aria-label',list[0].name+' '+nice(k)); b.onclick=function(){open(list)}; g.appendChild(b);
  })(d)}
  box.appendChild(g);
  box.appendChild(el('p',any?'לחצו על תאריך מסומן להרשמה':'אין טיולים מסומנים בחודש הזה. אפשר למלא את הטופס ידנית.'));
}
draw();
if(CALENDAR_KEY){
  fetch('https://www.googleapis.com/calendar/v3/calendars/'+encodeURIComponent(CAL)+'/events?singleEvents=true&orderBy=startTime&maxResults=100&timeMin='+new Date().toISOString()+'&key='+CALENDAR_KEY)
  .then(function(r){return r.json()}).then(function(j){
    if(!j.items) return;
    trips=j.items.filter(function(e){return e.start}).map(function(e){
      var s=e.start.date||new Date(e.start.dateTime).toLocaleDateString('en-CA',{timeZone:'Asia/Jerusalem'});
      return {date:s,name:e.summary||'טיול',place:e.location||''}});
    draw();
  }).catch(function(){});
}
})();
