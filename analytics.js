// מדידת ביקורים ולחיצות: Google Tag Manager (GTM-NG5LKSNS) ואירועים לגוגל אנליטיקס.
// לא נשלחים פרטים אישיים (לא מייל ולא טלפון), רק סוג הלחיצה ושם המוצר או הדף.
(function(){
var ID='GTM-NG5LKSNS';
window.dataLayer=window.dataLayer||[];
window.gtag=window.gtag||function(){dataLayer.push(arguments)};
dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
gtag('js',new Date());
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+ID;
(document.head||document.documentElement).appendChild(s);

var page=(location.pathname.split('/').pop()||'index.html').replace('.html','');
// שליחת אירוע: גם בפורמט gtag (לתג של גוגל) וגם כאירוע dataLayer (לטריגרים ב-Tag Manager)
window.track=function(name,params){
  params=Object.assign({page:page},params||{});
  try{gtag('event',name,params);dataLayer.push(Object.assign({event:'site_'+name},params))}catch(e){}
};
function txt(el){return (el&&el.textContent||'').replace(/\s+/g,' ').trim().slice(0,80)}
document.addEventListener('click',function(e){
  var el=e.target.closest&&e.target.closest('a,button'); if(!el)return;
  var href=el.getAttribute('href')||'', id=el.id||'';
  if(/s\.click\.aliexpress|link\.amazon|amzn\.|ksp\.co\.il/.test(href)||/sponsored/.test(el.getAttribute('rel')||'')){
    var card=el.closest('article'); track('buy_click',{item_name:txt(card&&card.querySelector('h2'))||txt(el),store:(href.match(/\/\/([^/]+)/)||[])[1]||''});return}
  if(/chat\.whatsapp\.com/.test(href)){track('join_group');return}
  if(/wa\.me\/972555707434/.test(href)){track('contact_admin_whatsapp');return}
  if(/off-road\.io|mapeak/.test(href)){track('route_open',{route:txt(el.closest('.route')&&el.closest('.route').querySelector('div div'))});return}
  if(/calendar\.google\.com|webcal:/.test(href)){track('calendar_add');return}
  if(/tiktok|facebook|instagram/.test(href)){track('social_click',{network:(href.match(/(tiktok|facebook|instagram)/)||[])[1]});return}
  if(id==='dWa'){track('seller_whatsapp',{item_name:txt(document.getElementById('dT'))});return}
  if(id==='dShare'){track('share_ad',{item_name:txt(document.getElementById('dT'))});return}
  if(el.classList.contains('sharebtn')){track('share_page');return}
  if(id==='openPost'){track('post_ad_start');return}
  if(/register\.html/.test(href)){track('register_start',{trip:decodeURIComponent((href.split('trip=')[1]||'')).slice(0,60)});return}
  if(id==='acctChip'){track('account_chip');return}
},true);
})();
