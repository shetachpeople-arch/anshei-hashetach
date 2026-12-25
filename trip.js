// דף טיול: פרטים מתוך האירוע ביומן (מיקום, תיאור) + כפתור הרשמה. trip.html?t=YYYY-MM-DD, ובלי פרמטר: הטיול הקרוב
(function(){
var box=document.getElementById('trip'); if(!box||!window.TRIPAPI) return;
var WA='https://chat.whatsapp.com/Cq5MzI6njIgBBiydEVZkpB';
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nice(k){return new Date(k+'T12:00:00').toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric',year:'numeric'})}
function range(t){return t.end&&t.end!==t.date?'מ'+nice(t.date)+' עד '+nice(t.end):nice(t.date)}
function dayDiff(a,b){return Math.round((new Date(a+'T12:00:00Z')-new Date(b+'T12:00:00Z'))/864e5)}
function isFri(k){return new Date(k+'T12:00:00Z').getUTCDay()===5}

// התיאור ביומן: שורות "מפגש: ...", "התכנסות: 07:30", "עצירת אוכל: ...", "חזרה: 15:00", "מסלול: קישור". כל שורה אחרת היא הערה
var KEYS=[['meet',/^(נקודת\s*מפגש|מפגש|מקום\s*מפגש)$/],['gather',/^(התכנסות|שעת\s*התכנסות)$/],['depart',/^(יציאה|שעת\s*יציאה|זינוק)$/],
  ['food',/^(עצירת\s*אוכל|עצירה|אוכל|ארוחה)$/],['back',/^(חזרה|סיום|חזרה\s*משוערת|סיום\s*משוער)$/],['route',/^(מסלול|קישור\s*למסלול)$/],['gear',/^(ציוד|להביא|מה\s*להביא)$/]];
function parse(desc){
  var t=document.createElement('textarea');
  t.innerHTML=String(desc||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li)>/gi,'\n').replace(/<[^>]+>/g,'');
  var out={notes:[]};
  t.value.split('\n').map(function(l){return l.trim()}).filter(Boolean).forEach(function(l){
    var m=l.match(/^[^\wא-ת]*([א-ת][א-ת\s"']{1,20}?)\s*[:：]\s*(.+)$/), k=null;
    if(m) KEYS.forEach(function(x){if(!k&&x[1].test(m[1].trim()))k=x[0]});
    if(k) out[k]=m[2].trim(); else out.notes.push(l);
  });
  return out;
}

function row(list,ic,label,val,href){
  var r=el('div','tp-row'); r.appendChild(el('span','tp-ic',ic));
  var b=el('div'); b.appendChild(el('small',null,label));
  var v=el(href?'a':'b',null,val); if(href){v.href=href;v.target='_blank';v.rel='noopener'} b.appendChild(v);
  r.appendChild(b); list.appendChild(r); return r;
}

function render(t,idx,closed,info){
  var today=TRIPAPI.today(), L=TRIPAPI.label(t), d=parse(t.desc);
  // פרטים מלוח הניהול גוברים על מה שכתוב ביומן
  var I=(info||{})[t.date]||{}; ['gather','depart','back','gear','level','spring','foodStop','foodText','area'].forEach(function(k){if(I[k])d[k]=I[k]});
  if(I.notes) d.notes=I.notes.split('\n').map(function(x){return x.trim()}).filter(Boolean);
  var open=TRIPAPI.isOpen(t,idx,closed), full=closed.indexOf(L)>=0;
  document.title=t.name.trim()+' | אנשי השטח';
  box.textContent='';
  // כותרת
  var hero=el('section','tp-hero');
  hero.appendChild(el('span','tp-lbl','טיול של אנשי השטח'));
  hero.appendChild(el('h1',null,t.name.trim()));
  hero.appendChild(el('p','tp-when',range(t)+(t.place?' · '+t.place.replace(/,\s*ישראל$/,''):'')));
  var dd=dayDiff(t.date,today);
  if(dd>=0) hero.appendChild(el('p','tp-cd',dd===0?'הטיול היום!':dd===1?'הטיול מחר!':'עוד '+dd+' ימים'));
  box.appendChild(hero);

  // הרשמה
  var cta=el('div','tp-cta');
  if(open){var a=el('a','tp-join','להרשמה לטיול'); a.href='register.html?t='+t.date; cta.appendChild(a); cta.appendChild(el('p',null,'המקומות בשיירה מוגבלים. הרשמה פעם אחת, תוך דקה.'))}
  else cta.appendChild(el('p','tp-soon',full?'🚙 השיירה מלאה, ההרשמה נסגרה':'🗓️ ההרשמה לטיול הזה עוד לא נפתחה. נעדכן בקבוצה כשהיא נפתחת.'));
  box.appendChild(cta);

  // פרטים
  var card=el('section','tp-card'); card.appendChild(el('h2',null,'פרטי הטיול'));
  var list=el('div','tp-list'); card.appendChild(list);
  // דף ציבורי: רק אזור כללי. נקודת המפגש המדויקת והמסלול נשלחים לנרשמים
  var hasI=Object.keys(I).length>0, area=TRIPAPI.areaOf(t,d), meet='', mp={};
  if(area) row(list,'📍','אזור',area);
  if(d.gather) row(list,'⏰','התכנסות',d.gather);
  if(d.depart) row(list,'🚦','יציאה לשטח',d.depart);
  if(d.back) row(list,'🏁','חזרה משוערת',d.back);
  if(d.gather||d.depart) row(list,'⛽','לפני היציאה',TRIPAPI.FUEL);
  if(d.spring) row(list,'💦','טבילה במעיין','יש טבילה במעיין בטיול הזה');
  if(hasI) row(list,d.foodStop==='0'?'☕':'🍳','עצירת אוכל',TRIPAPI.foodStopText(d));
  if(d.level) row(list,'⛰️','רמת קושי',d.level);
  var gt=TRIPAPI.gearText(d); if(gt) row(list,'🎒','מה להביא',gt);
  var fri=isFri(t.date)||(t.end&&isFri(t.end));
  var shab=fri?row(list,'🕯️','לפני שבת','משתדלים לסיים ולחזור הביתה לפני כניסת השבת'):null;
  var wx=row(list,'🌤️','תחזית',''); wx.hidden=true;
  if(!d.gather&&!d.depart&&!d.back) list.insertBefore(el('p','tp-later','השעות יפורסמו כאן לפני הטיול.'),list.firstChild);
  row(list,'🔒','נקודת מפגש ומסלול','יישלחו לנרשמים לפני הטיול');
  // פרטי הטיול מוצגים רק אחרי שההרשמה נפתחה וגם מילאת אותם בלוח הניהול
  var show=open&&hasI;
  if(show) box.appendChild(card);
  else box.appendChild(el('p','tp-later',open?'פרטי הטיול יפורסמו כאן בקרוב.':'פרטי הטיול יפורסמו כאן כשההרשמה תיפתח.'));

  // שעת כניסת שבת ותחזית, לפי המיקום
  TRIPAPI.locate({place:meet||t.place,name:t.name}).then(function(p){
    if(!p) return;
    if(shab){
      var k=isFri(t.date)?t.date:t.end, y=k.split('-');
      fetch('https://www.hebcal.com/shabbat?cfg=json&latitude='+p.lat+'&longitude='+p.lon+'&tzid=Asia/Jerusalem&M=on&gy='+y[0]+'&gm='+(+y[1])+'&gd='+(+y[2]))
      .then(function(r){return r.json()}).then(function(j){
        var c=(j.items||[]).filter(function(x){return x.category==='candles'&&String(x.date).slice(0,10)===k})[0]; if(!c) return;
        var hm=new Date(c.date).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jerusalem'});
        shab.querySelector('b').textContent='כניסת שבת ב-'+hm+'. משתדלים לסיים ולחזור הביתה לפני כן';
      }).catch(function(){});
    }
  });
  var wxb=wx.querySelector('b'); TRIPAPI.weather(t,today,{set textContent(v){if(v){wxb.textContent=v.replace(/^תחזית ליום הטיול:\s*/,'');wx.hidden=false}}});

  // הערות חופשיות מהיומן
  if(show&&d.notes.length){var n=el('section','tp-card'); n.appendChild(el('h2',null,'עוד דברים שכדאי לדעת')); d.notes.forEach(function(x){n.appendChild(el('p',null,x))}); box.appendChild(n)}

  // לא גוף רשמי
  var note=el('section','tp-note');
  note.appendChild(el('b',null,'חשוב לדעת'));
  note.appendChild(el('p',null,'אנחנו קבוצת חברים שאוהבים לצאת לשטח יחד, לא עסק, לא חברת טיולים ולא גוף רשמי. אין כאן מדריך בתשלום: כל אחד נוהג באחריותו, עם כלי תקין, רישוי וביטוח בתוקף, כמו שכתוב בתקנון.'));
  box.appendChild(note);

  // שיתוף
  var sh=el('button','tp-share','שיתוף הטיול'); sh.type='button';
  sh.onclick=function(){var url=location.origin+location.pathname+'?t='+t.date, txt=t.name.trim()+' · '+range(t)+'\nכל הפרטים והרשמה:';
    if(navigator.share){navigator.share({title:t.name.trim(),text:txt,url:url}).catch(function(){});return}
    window.open('https://wa.me/?text='+encodeURIComponent(txt+'\n'+url),'_blank','noopener')};
  box.appendChild(sh);
  var more=el('p','tp-more'); var a2=el('a',null,'לכל הטיולים הקרובים'); a2.href='index.html#triplist'; more.appendChild(a2);
  var a3=el('a',null,'לקבוצת הוואטסאפ'); a3.href=WA; a3.target='_blank'; a3.rel='noopener'; more.appendChild(document.createTextNode(' · ')); more.appendChild(a3);
  box.appendChild(more);
}

box.appendChild(el('p','tp-loading','טוען את פרטי הטיול…'));
TRIPAPI.load().then(function(list){
  if(!list.length){box.textContent='';box.appendChild(el('p','tp-loading','עדיין לא נקבע טיול הבא. עדכונים בקבוצת הוואטסאפ.'));return}
  var q=new URLSearchParams(location.search).get('t'), idx=0;
  list.forEach(function(t,i){if(q&&t.date===q&&!idx)idx=i});
  return Promise.all([TRIPAPI.closed(),TRIPAPI.info?TRIPAPI.info():{}]).then(function(r){render(list[idx],idx,r[0],r[1])});
}).catch(function(){box.textContent='';box.appendChild(el('p','tp-loading','לא הצלחנו לטעון את הטיול. נסו לרענן את הדף.'))});
})();
