(function(){
function fix(){
var ul=document.querySelector('.navbar-nav');if(!ul)return;
var li=[].slice.call(ul.children),i=-1;
li.forEach(function(x,n){if(x.classList.contains('nav-logo'))i=n;x.style.removeProperty('padding-left');x.style.removeProperty('padding-right')});
if(i<1||i>=li.length-1)return;
if(!window.matchMedia('(min-width:992px)').matches)return;
function ow(x){var c=getComputedStyle(x);return x.getBoundingClientRect().width+(parseFloat(c.marginLeft)||0)+(parseFloat(c.marginRight)||0)}
var R=0,L=0;
li.forEach(function(x,n){if(n<i)R+=ow(x);else if(n>i)L+=ow(x)});
var d=R-L;
if(d>1)li[li.length-1].style.setProperty('padding-left',d+'px','important');
else if(d<-1)li[0].style.setProperty('padding-right',(-d)+'px','important');
}
window.addEventListener('load',fix);
window.addEventListener('resize',fix);
document.addEventListener('DOMContentLoaded',fix);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fix);
(function(){
var T={'index.html':'الفعالية الرئيسية وجدول الأسبوع وأهم الأخبار','about.html':'تعريف بقسم اللغة اليابانية: من نحن، وما ندرّسه من محادثة وقواعد وكتابة وترجمة، مع رؤية القسم ورسالته وأهدافه في بناء جسر ثقافي بين العراق واليابان','teachers.html':'أساتذة القسم وتخصصاتهم','activities.html':'فعاليات هذا الأسبوع وما تعلمناه','news.html':'أهم أخبار الأسبوع','magazine.html':'المجلة الرسمية للقسم','dialogues.html':'حوارات للتمثيل بالياباني مع النطق والمعنى','contact.html':'طرق التواصل والمشاركة في الموقع','university.html':'نبذة عن الجامعة والقسم وصور منهما','iraqi-heritage.html':'جوانب من حضارة العراق وفنونه وتقاليده','japanese-heritage.html':'جوانب من ثقافة اليابان وتقاليدها'};
var st=document.createElement('style');
st.textContent='.nav-tip{position:fixed;z-index:3000;max-width:300px;padding:9px 15px;border-radius:4px;background:#171c2b;color:#cbb58b;border:1px solid rgba(203,181,139,.45);font:600 16px/1.6 Cairo,sans-serif;text-align:center;direction:rtl;pointer-events:none;opacity:0;transform:translateY(-4px);transition:opacity .15s,transform .15s;box-shadow:0 4px 14px rgba(0,0,0,.25)}.nav-tip.on{opacity:1;transform:none}';
document.head.appendChild(st);
var tip=document.createElement('div');tip.className='nav-tip';tip.setAttribute('role','tooltip');document.body.appendChild(tip);
function show(a){var t=T[a.getAttribute('href')];if(!t)return;tip.textContent=t;tip.classList.add('on');var r=a.getBoundingClientRect(),w=tip.offsetWidth,x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(x,window.innerWidth-w-8));tip.style.left=x+'px';tip.style.top=(r.bottom+8)+'px'}
function hide(){tip.classList.remove('on')}
[].slice.call(document.querySelectorAll('.navbar-nav a.nav-link, .navbar-nav a.dropdown-item')).forEach(function(a){if(!T[a.getAttribute('href')])return;a.addEventListener('mouseenter',function(){show(a)});a.addEventListener('mouseleave',hide);a.addEventListener('focus',function(){show(a)});a.addEventListener('blur',hide);a.addEventListener('click',hide)});
})();
})();
