// תכנון ארוחת שטח: לפי מספר כלים ואנשים בכלי, מחשב רשימת קניות, ציוד ותוכנית עבודה. כל פעם תפריט אחר (שניצל / שווארמה)
(function(){
// pp = כמות לאדם. step = עיגול כלפי מעלה ליחידת קנייה. min = מינימום. per = "1 לכל X אנשים"
var DRINKS=[
  {c:'שתייה',n:'מים (שישיות 1.5 ליטר)',pp:1.5/9,u:'שישיות',step:1,min:1},
  {c:'שתייה',n:'שתייה קלה (בקבוקי 1.5 ליטר)',pp:0.5/1.5,u:'בקבוקים',step:1,min:2}];
var DISPOSABLE=[
  {c:'חד־פעמי',n:'צלחות',pp:1.5,u:'יח\'',pack:50},
  {c:'חד־פעמי',n:'כוסות',pp:2,u:'יח\'',pack:50},
  {c:'חד־פעמי',n:'מפיות',pp:3,u:'יח\'',pack:100},
  {c:'חד־פעמי',n:'סכו"ם (מזלגות וסכינים)',pp:1,u:'סטים',pack:50},
  {c:'חד־פעמי',n:'שקיות זבל גדולות',per:8,u:'יח\'',min:3}];
var MENUS={
  schnitzel:{name:'ארוחת שניצל',ic:'🍗',
    items:[
      {c:'בשר',n:'חזה עוף פרוס דק לשניצל',pp:0.25,u:'ק"ג',step:0.5,buf:1.1},
      {c:'ציפוי',n:'ביצים',pp:0.5,u:'ביצים',pack:12,min:12},
      {c:'ציפוי',n:'קמח',pp:0.03,u:'ק"ג',step:1,min:1},
      {c:'ציפוי',n:'פירורי לחם / פנקו',pp:0.07,u:'ק"ג',step:0.5,min:1},
      {c:'ציפוי',n:'תבלינים: מלח, פפריקה, שום גבישי',fixed:1,u:'סט'},
      {c:'טיגון',n:'שמן לטיגון',pp:0.12,u:'ליטר',step:1,min:2},
      {c:'לחם',n:'פיתות',pp:2,u:'פיתות',pack:10,buf:1.1},
      {c:'תוספות',n:'חומוס',pp:0.08,u:'ק"ג',step:0.5,min:0.5},
      {c:'תוספות',n:'טחינה מוכנה',pp:0.04,u:'ק"ג',step:0.5,min:0.5},
      {c:'תוספות',n:'קטשופ ומיונז',per:10,u:'בקבוקים',min:2},
      {c:'ירקות',n:'עגבניות',pp:0.12,u:'ק"ג',step:0.5,min:1},
      {c:'ירקות',n:'מלפפונים',pp:0.12,u:'ק"ג',step:0.5,min:1},
      {c:'ירקות',n:'בצל',pp:0.03,u:'ק"ג',step:0.5,min:0.5},
      {c:'ירקות',n:'לימונים',per:6,u:'יח\'',min:2}],
    gear:function(P,B){return [['קערות לציפוי (קמח, ביצה, פירורים)',3],['מגשים לשניצלים מוכנים',Math.max(2,B)],['נייר סופג (גלילים)',Math.max(2,Math.ceil(P/15))],['מלקחיים',B*2]]},
    rate:{per:6,min:7,label:'זמן טיגון משוער',unit:'שניצלים'},
    plan:[
      'ערב לפני: לחבוט את החזה דק, לתבל ולצפות (קמח, ביצה, פירורים). לשמור במגשים סגורים בצידנית עם קרח.',
      'לחתוך ירקות לסלט בבית ולשמור בקופסה סגורה. מתבלים בשטח, לא לפני.',
      'בשטח: להעמיד את הגזיות במקום ישר ומוגן מרוח, רחוק מהכלים. מטף ליד.',
      'לחמם שמן (בערך 1 ס"מ במחבת). לטגן 3 עד 4 דקות לכל צד, עד שזהוב.',
      'שניים על כל מחבת: אחד מטגן, אחד מעביר לנייר סופג ומגיש.',
      'בסוף: לתת לשמן להתקרר לגמרי לפני שמחזירים לבקבוק. לא שופכים בשטח.']},
  shawarma:{name:'ארוחת שווארמה',ic:'🌯',
    items:[
      {c:'בשר',n:'פרגיות (ירכי עוף בלי עצם)',pp:0.3,u:'ק"ג',step:0.5,buf:1.1},
      {c:'תיבול',n:'תבלין שווארמה',pp:0.012,u:'ק"ג',step:0.1,min:0.1},
      {c:'תיבול',n:'שמן',pp:0.03,u:'ליטר',step:1,min:1},
      {c:'תיבול',n:'בצל לטיגון עם הבשר',pp:0.08,u:'ק"ג',step:0.5,min:1},
      {c:'לחם',n:'פיתות',pp:2,u:'פיתות',pack:10,buf:1.1},
      {c:'תוספות',n:'חומוס',pp:0.08,u:'ק"ג',step:0.5,min:0.5},
      {c:'תוספות',n:'טחינה מוכנה',pp:0.05,u:'ק"ג',step:0.5,min:0.5},
      {c:'תוספות',n:'עמבה',per:12,u:'צנצנות',min:1},
      {c:'תוספות',n:'חמוצים',pp:0.05,u:'ק"ג',step:0.5,min:0.5},
      {c:'ירקות',n:'עגבניות',pp:0.1,u:'ק"ג',step:0.5,min:1},
      {c:'ירקות',n:'מלפפונים',pp:0.1,u:'ק"ג',step:0.5,min:1},
      {c:'ירקות',n:'בצל סגול',pp:0.03,u:'ק"ג',step:0.5,min:0.5},
      {c:'ירקות',n:'כרוב',pp:0.05,u:'ק"ג',step:0.5,min:0.5},
      {c:'ירקות',n:'לימונים',per:8,u:'יח\'',min:2}],
    gear:function(P,B){return [['קופסאות סגורות לבשר המושרה',Math.max(2,Math.ceil(P/10))],['מרית רחבה / מלקחיים',B*2],['שקיות לחימום פיתות',2]]},
    rate:{per:1.5,min:12,label:'זמן צלייה משוער',unit:'ק"ג בשר',kg:true},
    plan:[
      'ערב לפני: לפרוס את הפרגיות לרצועות דקות, לערבב עם תבלין שווארמה, שמן ובצל פרוס. להשרות לילה במקרר.',
      'להעביר לקופסאות סגורות ולצידנית עם קרח. בשר לא נשאר בחוץ בשמש.',
      'בשטח: להעמיד את הגזיות במקום ישר ומוגן מרוח, רחוק מהכלים. מטף ליד.',
      'פלנצ\'ה או מחבת גדולה על אש גבוהה. לא להעמיס: שכבה אחת, 12 עד 15 דקות, להפוך מדי פעם עד שמשחים.',
      'בזמן הצלייה: לחמם פיתות בצד הפלנצ\'ה ולסדר שולחן תוספות שכל אחד ירכיב לעצמו.',
      'בסוף: לנקות את הפלנצ\'ה כשהיא עוד חמה, לאסוף את כל הזבל. משאירים את השטח נקי.']}
};
var LBL={schnitzel:'שניצל',shawarma:'שווארמה'};
function fmt(x){return (Math.round(x*10)/10).toString()}
function calc(it,P){
  var q;
  if(it.fixed!=null) return it.fixed+' '+it.u;
  if(it.per){q=Math.max(it.min||1,Math.ceil(P/it.per));return q+' '+it.u}
  q=it.pp*P*(it.buf||1);
  if(it.pack){var n=Math.max(it.min||0,Math.ceil(q));var packs=Math.ceil(n/it.pack);return packs+' חבילות ('+packs*it.pack+' '+it.u+')'}
  q=Math.max(it.min||0,Math.ceil(q/it.step-1e-9)*it.step);
  return fmt(q)+' '+it.u;
}
function load(){try{return JSON.parse(localStorage.getItem('mealLast'))||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem('mealLast',JSON.stringify(o))}catch(e){}}
var ST=null;
window.MEAL={
  init:function(next,sum){
    if(ST&&ST.trip===next) return ST;
    var last=load(), v=sum&&sum.v||10, known=sum?sum.v-sum.unk:0, avg=known>0?Math.round(sum.p/known):2;
    var menu=last.trip===next?last.menu:(last.menu==='schnitzel'?'shawarma':'schnitzel');
    ST={trip:next,v:v,avg:Math.min(5,Math.max(1,avg||2)),menu:menu,prev:last.trip&&last.trip!==next?last.menu:'',fromRegs:!!(sum&&sum.v)};
    if(next) save({trip:next,menu:menu}); // כך בטיול הבא יוצע התפריט השני
    return ST;
  },
  view:function(esc){
    var s=ST;
    return '<div class="card meal"><h2>🍳 תכנון ארוחת שטח</h2>'+
      (s.fromRegs?'<p class="m mhint">מולא לפי ההרשמות לטיול הקרוב. אפשר לשנות.</p>':'')+
      '<div class="mgrid"><label>כמה כלים בטיול?<input type="number" inputmode="numeric" min="1" max="80" id="mV" value="'+s.v+'"></label>'+
      '<label>כמה אנשים בכלי (בממוצע)?<select id="mA">'+[1,2,3,4,5].map(function(n){return '<option'+(n===s.avg?' selected':'')+'>'+n+'</option>'}).join('')+'</select></label></div>'+
      '<div class="mseg" role="radiogroup">'+Object.keys(MENUS).map(function(k){return '<button type="button" role="radio" aria-checked="'+(k===s.menu)+'" data-menu="'+k+'">'+MENUS[k].ic+' '+MENUS[k].name+'</button>'}).join('')+'</div>'+
      (s.prev?'<p class="m mhint">בטיול הקודם הייתה ארוחת '+LBL[s.prev]+', לכן הפעם מוצעת '+LBL[s.prev==='schnitzel'?'shawarma':'schnitzel']+'.</p>':'')+
      '</div><div id="mealOut">'+this.out(esc)+'</div>';
  },
  out:function(esc){
    var s=ST, M=MENUS[s.menu], P=Math.max(1,s.v*s.avg), B=Math.max(1,Math.ceil(P/10)), groups={}, order=[];
    M.items.concat(DRINKS,DISPOSABLE).forEach(function(it){if(!groups[it.c]){groups[it.c]=[];order.push(it.c)}groups[it.c].push([it.n,calc(it,P)])});
    var gear=[['גזיות / כיריים',B],['מחבתות גדולות או פלנצ\'ות',B],['בלוני גז מלאים (אחד לכל גזייה + רזרבי)',B+1]].concat(M.gear(P,B),[['צידניות עם קרח',Math.max(1,Math.ceil(P/15))],['קרש חיתוך וסכין',2],['שולחן מתקפל',P>20?2:1],['ג\'ריקן מים לשטיפת ידיים',1],['מטף כיבוי ליד הבישול',1]]);
    var r=M.rate, amount=r.kg?(M.items[0].pp*P*1.1):(2*P), mins=Math.ceil(amount/(r.per*B))*r.min;
    s.text=M.ic+' '+M.name+' · '+P+' אנשים ('+s.v+' כלים)\n\n🛒 קניות:\n'+order.map(function(c){return groups[c].map(function(x){return '• '+x[0]+': '+x[1]}).join('\n')}).join('\n')+
      '\n\n🔧 ציוד:\n'+gear.map(function(g){return '• '+g[0]+': '+g[1]}).join('\n')+
      '\n\n🚙 מי מביא מה:\n'+split(gear,s.v,B).join('\n');
    return '<div class="card"><div class="msum"><b>'+P+'</b> אנשים · <b>'+s.v+'</b> כלים · '+B+' עמדות בישול · '+r.label+': כ-'+mins+' דק\'</div>'+
      '<h2>🛒 רשימת קניות</h2>'+order.map(function(c){return '<h3 class="mcat">'+esc(c)+'</h3>'+groups[c].map(function(x){return '<div class="row"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>'}).join('')}).join('')+
      '<p class="m mhint">הכמויות כוללות בערך 10% רזרבה בבשר ובפיתות.</p></div>'+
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
