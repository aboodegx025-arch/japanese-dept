(function(){
var KEY='jp-dept-lang',L=['ar','en','ja'],lang='ar';
try{var s=localStorage.getItem(KEY);if(L.indexOf(s)>-1)lang=s}catch(e){}
var D={};
(window.LANG_D||[]).forEach(function(r){D[norm(r[0])]=r});
function norm(s){return String(s).replace(/\s+/g,' ').trim()}
function idx(){return lang==='en'?1:2}
/* ---- dates and mixed strings that are not in the dictionary ---- */
var MON=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
var MEN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
var WEN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var WJA=['日','月','火','水','木','金','土'];
var MR='(كانون الثاني|كانون الأول|تشرين الأول|تشرين الثاني|شباط|آذار|نيسان|أيار|حزيران|تموز|آب|أيلول)',DG='([0-9٠-٩]{1,2})',YR='([0-9٠-٩]{4})',WR='(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)';
function wd(x){return String(x).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632})}
function mi(m){return MON.indexOf(m)}
var RW=new RegExp('^من '+WR+' '+DG+' إلى '+WR+' '+DG+' '+MR+' '+YR+'$'),
RB=new RegExp(DG+' '+MR+' – '+DG+' '+MR+' '+YR,'g'),
RA=new RegExp(DG+' – '+DG+' '+MR+' '+YR,'g'),
RC=new RegExp(DG+' '+MR+' '+YR,'g'),
RD=new RegExp(DG+' '+MR,'g');
function dates(s){var en=lang==='en';
s=s.replace(RB,function(m,a,m1,b,m2,y){a=wd(a);b=wd(b);y=wd(y);var i=mi(m1)+1,j=mi(m2)+1;return en?a+' '+MEN[i-1]+' – '+b+' '+MEN[j-1]+' '+y:y+'年'+i+'月'+a+'日〜'+j+'月'+b+'日'});
s=s.replace(RA,function(m,a,b,mo,y){a=wd(a);b=wd(b);y=wd(y);var i=mi(mo)+1;return en?a+' – '+b+' '+MEN[i-1]+' '+y:y+'年'+i+'月'+a+'日〜'+b+'日'});
s=s.replace(RC,function(m,a,mo,y){a=wd(a);y=wd(y);var i=mi(mo)+1;return en?a+' '+MEN[i-1]+' '+y:y+'年'+i+'月'+a+'日'});
s=s.replace(RD,function(m,a,mo){a=wd(a);var i=mi(mo)+1;return en?a+' '+MEN[i-1]:i+'月'+a+'日'});
return s}
function seg(x){x=norm(x);var e=D[x];if(e&&e[idx()])return e[idx()];return fb(x)||x}
function fb(n){var en=lang==='en',m;
if((m=RW.exec(n))){var a=WD.indexOf(m[1]),b=WD.indexOf(m[3]),mo=mi(m[5])+1,y=wd(m[6]),d1=wd(m[2]),d2=wd(m[4]);
return en?'From '+WEN[a]+' '+d1+' to '+WEN[b]+' '+d2+' '+MEN[mo-1]+' '+y:y+'年'+mo+'月'+d1+'日（'+WJA[a]+'）〜'+d2+'日（'+WJA[b]+'）'}
if((m=/^أخبار الأسبوع الماضي: (.*?)\. تبقى هنا حتى الأحد القادم ثم تُحذف نهائياً\.$/.exec(n)))
return en?'News of last week: '+dates(m[1])+'. It stays here until next Sunday, then is permanently deleted.':'先週のニュース：'+dates(m[1])+'。次の日曜日までここに残り、その後完全に削除されます。';
if((m=/^أخبار الأسبوع الماضي \((.*)\)$/.exec(n)))return en?'News of last week ('+dates(m[1])+')':'先週のニュース（'+dates(m[1])+'）';
if((m=/^أخبار الأسبوع: (.*)$/.exec(n)))return en?'News of the week: '+dates(m[1]):'今週のニュース：'+dates(m[1]);
var sp=/ \| /.test(n)?' | ':/ · /.test(n)?' · ':'';
if(sp)return n.split(sp).map(seg).join(sp);
var d=dates(n);return d!==n?d:null}
var NAV={en:{'الرئيسية':'Home','عن القسم':'About','الكادر التدريسي':'Staff','الفعاليات الأسبوعية':'Activities','أخبار الأسبوع':'News','المزيد':'More'},ja:{'أخبار الأسبوع':'ニュース'}};
function navtr(n,p){if(lang==='ar'||!p||!p.closest||!p.classList.contains('nav-link')||!p.closest('.navbar-nav'))return null;var m=NAV[lang];return m&&m[norm(n)]||null}
function tr(o){if(lang==='ar')return o;var n=norm(o),e=D[n],r;
if(e&&e[idx()])r=e[idx()];else r=fb(n);
if(!r||r===n)return o;return o.match(/^\s*/)[0]+r+o.match(/\s*$/)[0]}
function proc(n){
var p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;
if(p&&p.closest&&p.closest('#lang-bar'))return;
var v=n.nodeValue,o=v;
if(n._t!==undefined&&v===n._t){if(n._l===lang)return;o=n._o}
var r=navtr(o,p)?o.match(/^\s*/)[0]+navtr(o,p)+o.match(/\s*$/)[0]:tr(o);n._o=o;n._l=lang;n._t=r;if(r!==v)n.nodeValue=r}
function attrs(el){['alt','title','placeholder'].forEach(function(a){if(!el.hasAttribute||!el.hasAttribute(a))return;var v=el.getAttribute(a),k='_a'+a;if(el[k]===undefined||v!==el[k+'t'])el[k]=v;var r=tr(el[k]);el[k+'t']=r;if(r!==v)el.setAttribute(a,r)})}
function walk(root){
if(root.nodeType===3){proc(root);return}
if(root.nodeType!==1)return;
if(root.id==='lang-bar')return;
attrs(root);
var w=document.createTreeWalker(root,5,null),n;
while((n=w.nextNode())){if(n.nodeType===3)proc(n);else attrs(n)}}
var T0=document.title;
function title(){document.title=T0.split(' | ').map(function(x){return tr(x)}).join(' | ')}
function apply(){
document.documentElement.lang=lang;
document.documentElement.setAttribute('data-lang',lang);
walk(document.body);title();
[].forEach.call(document.querySelectorAll('#lang-bar button[data-l]'),function(b){b.setAttribute('aria-pressed',b.getAttribute('data-l')===lang?'true':'false')});setN()}
var NK='jp-dept-night',night=false,nb=document.createElement('button');
try{night=localStorage.getItem(NK)==='1'}catch(e){}
var NL={ar:'الوضع الليلي',en:'Night mode',ja:'ナイトモード'};
function setN(){document.documentElement.setAttribute('data-night',night?'on':'off');nb.setAttribute('aria-pressed',night?'true':'false');nb.innerHTML='<i class="fa fa-moon-o" aria-hidden="true"></i>'+NL[lang]}
var st=document.createElement('style');
st.textContent='#lang-bar{background:#171c2b;padding:6px 10px;text-align:center;position:relative;z-index:1100;direction:ltr;font-family:Cairo,"Noto Sans JP",sans-serif}#lang-bar i{color:#cbb58b;margin-right:8px;font-size:14px}#lang-bar button{background:transparent;border:1px solid rgba(203,181,139,.5);color:#cbb58b;font:600 13px/1 Cairo,"Noto Sans JP",sans-serif;padding:6px 14px;margin:0 3px;border-radius:3px;cursor:pointer}#lang-bar button:hover{border-color:#cbb58b}#lang-bar button[aria-pressed=true]{background:#cbb58b;color:#171c2b;border-color:#cbb58b}html[data-lang=en] :is(p,h1,h2,h3,h4,h5,li,td,th,small,label),html[data-lang=ja] :is(p,h1,h2,h3,h4,h5,li,td,th,small,label){unicode-bidi:plaintext}@media(min-width:992px){html[data-lang=en] .navbar-nav>li>a,html[data-lang=ja] .navbar-nav>li>a{white-space:nowrap}}html[data-lang=en] .navbar-nav .dropdown-menu,html[data-lang=ja] .navbar-nav .dropdown-menu{left:0;right:auto;text-align:left}html[data-lang]{-webkit-text-size-adjust:100%;text-size-adjust:100%}';
document.head.appendChild(st);
var bar=document.createElement('div');bar.id='lang-bar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Language');
var g=document.createElement('i');g.className='fa fa-globe';g.setAttribute('aria-hidden','true');bar.appendChild(g);
[['ar','العربية'],['en','English'],['ja','日本語']].forEach(function(x){var b=document.createElement('button');b.type='button';b.setAttribute('data-l',x[0]);b.textContent=x[1];b.onclick=function(){if(lang===x[0])return;lang=x[0];try{localStorage.setItem(KEY,lang)}catch(e){}apply();try{window.dispatchEvent(new Event('resize'))}catch(e){}};bar.appendChild(b)});
nb.type='button';nb.setAttribute('data-n','1');nb.style.marginLeft='16px';nb.onclick=function(){night=!night;try{localStorage.setItem(NK,night?'1':'0')}catch(e){}setN()};bar.appendChild(nb);
document.body.insertBefore(bar,document.body.firstChild);
apply();
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData'){proc(m.target)}else{[].forEach.call(m.addedNodes,function(n){walk(n)})}})}).observe(document.body,{childList:true,subtree:true,characterData:true});
if(window.matchMedia)setTimeout(function(){try{window.dispatchEvent(new Event('resize'))}catch(e){}},50);
})();
