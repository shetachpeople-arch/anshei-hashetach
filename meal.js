// תכנון ארוחת שטח: לפי מספר כלים ואנשים בכלי, מחשב רשימת קניות, ציוד ותוכנית עבודה. כל פעם תפריט אחר (שניצל / שווארמה)
(function(){
// pp = כמות לאדם. step = עיגול כלפי מעלה ליחידת קנייה. min = מינימום. per = "1 לכל X אנשים"
// הנתונים: לפי הרשימות שבנינו (כמות, "לכל X אנשים" / "לסט של 6" / "לטיול", עיגול, יחידה, קטגוריה, מחיר משוער ליחידה ב-₪)
// b: 'p' = לאדם (q לכל n אנשים), 's6' = לכל סט של 6 אנשים, 't' = פעם אחת לטיול. r: 0.5 = עיגול לחצי, 1 = יחידה שלמה
function I(n,q,b,per,r,u,c,cost){return {n:n,q:q,b:b,per:per||1,r:r,u:u,c:c,cost:cost}}
var BREAD='__bread__';
var MENUS={
  shawarma:{name:'ארוחת שווארמה',ic:'🌯',
    items:[
      I('בשר שווארמה',0.3,'p',1,0.5,'ק"ג','בשר / עוף',60),
      I(BREAD,2,'p',1,1,'יח\'','לחמניות / פיתות',2),
      I('בצל',1,'p',2,1,'יח\'','ירקות',2),
      I('עגבניות',1,'p',3,1,'יח\'','ירקות',2),
      I('מלפפונים',0.5,'p',1,1,'יח\'','ירקות',1.5),
      I('פלפל חריף',1,'p',4,1,'יח\'','ירקות',0.5),
      I('תבלין שווארמה',1,'p',12,1,'חבילות','סופר',8),
      I('מלח',1,'t',1,1,'שקיות','סופר',5),
      I('פלפל שחור',1,'t',1,1,'שקיות','סופר',8),
      I('טחינה',1,'t',1,1,'קופסאות','סופר',12),
      I('עמבה',1,'t',1,1,'קופסאות','סופר',10),
      I('חמוצים',1,'s6',1,1,'קופסאות','סופר',10),
      I('חומוס חצי קילו (אפשר במקום 2 חצאים קילו אחד)',1,'s6',1,1,'יח\'','סופר',10),
      I('תבניות אלומיניום',1,'t',1,1,'יח\'','סופר',10),
      I('כרוב אדום',1,'t',1,1,'יח\'','סלטים מוכנים',10),
      I('מטבוחה',1,'t',1,1,'יח\'','סלטים מוכנים',10)],
    gear:function(P,B){return [['קופסאות סגורות לבשר המושרה',Math.max(2,Math.ceil(P/10))],['מרית רחבה / מלקחיים',B*2],['שקיות לחימום פיתות',2]]},
    rate:{per:1.5,min:12,label:'זמן צלייה משוער',kg:true},
    plan:[
      'ערב לפני: לפרוס את הבשר לרצועות דקות, לערבב עם תבלין שווארמה, מלח, פלפל שחור, מעט שמן ובצל פרוס. להשרות לילה במקרר.',
      'להעביר לקופסאות סגורות ולצידנית עם קרח. בשר לא נשאר בחוץ בשמש.',
      'בשטח: להעמיד את הגזיות במקום ישר ומוגן מרוח, רחוק מהכלים.',
      'פלנצ\'ה או מחבת גדולה על אש גבוהה. לא להעמיס: שכבה אחת, 12 עד 15 דקות, להפוך מדי פעם עד שמשחים.',
      'בזמן הצלייה: לחמם את המאפה בצד הפלנצ\'ה ולסדר שולחן סלטים ותוספות שכל אחד ירכיב לעצמו.',
      'בסוף: לנקות את הפלנצ\'ה כשהיא עוד חמה, לאסוף את כל הזבל. משאירים את השטח נקי.']},
  schnitzel:{name:'ארוחת שניצל',ic:'🍗',
    items:[
      I('חזה עוף',0.25,'p',1,0.5,'ק"ג','בשר / עוף',45),
      I('ביצים',1,'p',3,1,'יח\'','בשר / עוף',1.5),
      I('פירורי לחם',1,'t',1,1,'חבילות','סופר',8),
      I('מלפפונים',1,'p',3,1,'יח\'','ירקות',1.5),
      I('עגבניות',1,'p',3,1,'יח\'','ירקות',2),
      I('גמבה',1,'p',5,1,'יח\'','ירקות',3),
      I('בצל סגול',1,'p',3,1,'יח\'','ירקות',2),
      I('פלפל חריף',1,'p',2,1,'יח\'','ירקות',0.5),
      I('חצילים',1,'p',4,1,'יח\'','ירקות',3),
      I('לימון',1,'p',6,1,'יח\'','ירקות',1.5),
      I(BREAD,1.5,'p',1,1,'יח\'','לחמניות / פיתות',2.5),
      I('חומוס גדול',0.07,'p',1,1,'קופסאות','סלטים מוכנים',20),
      I('מטבוחה גדולה',0.08,'p',1,1,'קופסאות','סלטים מוכנים',20),
      I('כרוב סגול גדול',0.08,'s6',1,1,'קופסאות','סלטים מוכנים',20),
      I('מלפפון חמוץ',1,'s6',1,1,'קופסאות','סלטים מוכנים',12),
      I('מלח',1,'t',1,1,'שקיות','סופר',5),
      I('פלפל שחור',1,'t',1,1,'שקיות','סופר',8),
      I('פיצוחים מגוון',1,'t',1,1,'יח\'','סופר',50)],
    gear:function(P,B){return [['קערות לציפוי (ביצה, פירורים)',2],['מגשים לשניצלים מוכנים',Math.max(2,B)],['נייר סופג (גלילים)',Math.max(2,Math.ceil(P/15))],['מלקחיים',B*2]]},
    rate:{per:6,min:7,label:'זמן טיגון משוער'},
    plan:[
      'החזה, הביצים ופירורי הלחם נוסעים בצידנית עם קרח. השניצלים מוכנים בשטח.',
      'בשטח: להעמיד את הגזיות במקום ישר ומוגן מרוח, רחוק מהכלים.',
      'עמדת ציפוי: קערה עם ביצים טרופות (עם מלח ופלפל), קערה עם פירורי לחם. טובלים בביצה, אחר כך בפירורים, ומניחים במגש.',
      'בזמן שמצפים, מישהו אחר חותך ירקות לסלט.',
      'לחמם שמן במחבת (בערך 1 ס"מ). לטגן 3 עד 4 דקות לכל צד, עד שזהוב.',
      'שניים על כל מחבת: אחד מטגן, אחד מעביר לנייר סופג ומגיש.',
      'בסוף: לתת לשמן להתקרר לגמרי לפני שמחזירים לבקבוק. לא שופכים בשטח.']}
};
var BREADS=['פיתות','לאפות','לחמניות','באגטים'];
var LBL={schnitzel:'שניצל',shawarma:'שווארמה'};
function fmt(x){return (Math.round(x*100)/100).toString()}
// כמות לקנייה לפי מספר האנשים
function qty(it,P){
  var raw=it.b==='t'?it.q:it.b==='s6'?it.q*Math.ceil(P/6):it.q*P/it.per;
  return Math.max(it.r,Math.ceil(raw/it.r-1e-9)*it.r);
}
function money(x){return '₪'+Math.round(x).toLocaleString('he-IL')}
function load(){try{return JSON.parse(localStorage.getItem('mealLast'))||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem('mealLast',JSON.stringify(o))}catch(e){}}
var ST=null;
window.MEAL={
  init:function(next,sum){
    if(ST&&ST.trip===next) return ST;
    var last=load(), v=sum&&sum.v||10, known=sum?sum.v-sum.unk:0, avg=known>0?Math.round(sum.p/known):2;
    var menu=last.trip===next?last.menu:(last.menu==='schnitzel'?'shawarma':'schnitzel');
    ST={trip:next,v:v,avg:Math.min(5,Math.max(1,avg||2)),menu:menu,prev:last.trip&&last.trip!==next?last.menu:'',fromRegs:!!(sum&&sum.v),bread:'פיתות'};
    if(next) save({trip:next,menu:menu}); // כך בטיול הבא יוצע התפריט השני
    return ST;
  },
  view:function(esc){
    var s=ST;
    return '<div class="card meal"><h2>🍳 תכנון ארוחת שטח</h2>'+
      (s.fromRegs?'<p class="m mhint">מולא לפי ההרשמות לטיול הקרוב. אפשר לשנות.</p>':'')+
      '<div class="mgrid"><label>כמה כלים בטיול?<input type="number" inputmode="numeric" min="1" max="80" id="mV" value="'+s.v+'"></label>'+
      '<label>כמה אנשים בכלי (בממוצע)?<select id="mA">'+[1,2,3,4,5].map(function(n){return '<option'+(n===s.avg?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label></div>'+
      '<label class="mbread">איזה מאפה?<select id="mB">'+BREADS.map(function(b){return '<option'+(b===s.bread?' selected':'')+'>'+b+'</option>'}).join('')+'</select></label>'+
      '<div class="mseg" role="radiogroup">'+Object.keys(MENUS).map(function(k){return '<button type="button" role="radio" aria-checked="'+(k===s.menu)+'" data-menu="'+k+'">'+MENUS[k].ic+' '+MENUS[k].name+'</button>'}).join('')+'</div>'+
      (s.prev?'<p class="m mhint">בטיול הקודם הייתה ארוחת '+LBL[s.prev]+', לכן הפעם מוצעת '+LBL[s.prev==='schnitzel'?'shawarma':'schnitzel']+'.</p>':'')+
      '</div><div id="mealOut">'+this.out(esc)+'</div>';
  },
  out:function(esc){
    var s=ST, M=MENUS[s.menu], P=Math.max(1,s.v*s.avg), B=Math.max(1,Math.ceil(P/10)), groups={}, order=[], total=0;
    M.items.forEach(function(it){var q=qty(it,P), c=q*it.cost, n=it.n===BREAD?s.bread:it.n; total+=c;
      if(!groups[it.c]){groups[it.c]=[];order.push(it.c)} groups[it.c].push([n,fmt(q)+' '+it.u,money(c)])});
    var gear=[['גזיות / כיריים',B],['מחבתות גדולות או פלנצ\'ות',B],['בלוני גז מלאים (אחד לכל גזייה + רזרבי)',B+1]].concat(M.gear(P,B),[['צידניות עם קרח',Math.max(1,Math.ceil(P/15))],['קרש חיתוך וסכין',2],['שולחן מתקפל',P>20?2:1],['ג\'ריקן מים לשטיפת ידיים',1]]);
    var r=M.rate, amount=r.kg?qty(M.items[0],P):2*P, mins=Math.ceil(amount/(r.per*B))*r.min;
    var perP=total/P, perV=total/s.v;
    s.text=M.ic+' '+M.name+' · '+P+' אנשים ('+s.v+' כלים)\n💰 עלות משוערת: '+money(total)+' · '+money(perP)+' לאדם · '+money(perV)+' לכלי\n\n🛒 קניות:\n'+
      order.map(function(c){return groups[c].map(function(x){return '• '+x[0]+': '+x[1]}).join('\n')}).join('\n')+
      '\n\n🔧 ציוד:\n'+gear.map(function(g){return '• '+g[0]+': '+g[1]}).join('\n')+
      '\n\n🚙 מי מביא מה:\n'+split(gear,s.v,B).join('\n');
    return '<div class="card"><div class="msum"><b>'+P+'</b> אנשים · <b>'+s.v+'</b> כלים · '+B+' עמדות בישול · '+r.label+': כ-'+mins+' דק\'</div>'+
      '<div class="mcost"><div><b>'+money(total)+'</b><span>עלות משוערת</span></div><div><b>'+money(perP)+'</b><span>לאדם</span></div><div><b>'+money(perV)+'</b><span>לכלי</span></div></div>'+
      '<h2>🛒 רשימת קניות</h2>'+order.map(function(c){return '<h3 class="mcat">'+esc(c)+'</h3>'+groups[c].map(function(x){return '<div class="row"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+' <small class="mprice">'+x[2]+'</small></b></div>'}).join('')}).join('')+
      '<p class="m mhint">המחירים משוערים, לפי מה שהיה ברשימות שלך.</p></div>'+
      '<div class="card"><h2>🔧 ציוד</h2>'+gear.map(function(g){return '<div class="row"><span>'+esc(g[0])+'</span><b>'+g[1]+'</b></div>'}).join('')+'</div>'+
      '<div class="card"><h2>🚙 חלוקת ציוד בין הכלים</h2>'+split(gear,s.v,B).map(function(l){return '<p class="mline">'+esc(l)+'</p>'}).join('')+'</div>'+
      '<div class="card"><h2>📋 תוכנית עבודה</h2><ol class="mplan">'+M.plan.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol></div>'+
      '<button type="button" class="b-ok mcopy" id="mCopy">העתקת הרשימה לוואטסאפ</button>';
  },
  wire:function(app,esc,toast){
    var self=this;
    function upd(){var o=app.querySelector('#mealOut');if(o){o.innerHTML=self.out(esc);wireCopy()}}
    function wireCopy(){var b=app.querySelector('#mCopy');if(b)b.onclick=function(){var t=ST.text;(navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast('✓ הרשימה הועתקה. אפשר להדביק בוואטסאפ')}).catch(function(){window.prompt('העתיקו את הרשימה:',t)})}}
    var v=app.querySelector('#mV'), a=app.querySelector('#mA'); if(!v) return;
    v.oninput=function(){var n=parseInt(v.value,10);if(n>0&&n<=80){ST.v=n;upd()}};
    a.onchange=function(){ST.avg=+a.value;upd()};
    var br=app.querySelector('#mB'); if(br) br.onchange=function(){ST.bread=br.value;upd()};
    [].forEach.call(app.querySelectorAll('[data-menu]'),function(b){b.onclick=function(){ST.menu=b.dataset.menu;save({trip:ST.trip,menu:ST.menu});
      [].forEach.call(app.querySelectorAll('[data-menu]'),function(x){x.setAttribute('aria-checked',String(x===b))});upd()}});
    wireCopy();
  }
};
// חלוקת הציוד בין הכלים: כל עמדת בישול שלמה (גזייה, מחבת, בלון גז, מלקחיים) אצל כלי אחד, ושאר הציוד מתחלק בין הכלים הבאים
var STATION=/^(גזיות|מחבתות|בלוני גז|מלקחיים|מרית)/;
function split(gear,V,B){
  V=Math.max(1,V); var by={}, gas=0, rest=[];
  gear.forEach(function(g){ if(/^בלוני גז/.test(g[0])) gas=g[1]; else if(!STATION.test(g[0])) for(var i=0;i<g[1];i++) rest.push(g[0]) });
  function add(k,u){(by[k]=by[k]||{});by[k][u]=(by[k][u]||0)+1}
  for(var i=0;i<B;i++){var k=(i%V)+1; add(k,'עמדת בישול (גזייה + מחבת/פלנצ\'ה + 2 מלקחיים)'); if(gas>0){add(k,'בלון גז');gas--}}
  var k0=B%V; for(;gas>0;gas--) add((k0++%V)+1,'בלון גז רזרבי');
  rest.forEach(function(u,i){add(((B+i)%V)+1,u)});
  return Object.keys(by).sort(function(a,b){return a-b}).map(function(k){return 'כלי '+k+': '+Object.keys(by[k]).map(function(u){return u+(by[k][u]>1?' ×'+by[k][u]:'')}).join(', ')});
}
})();
