(function(){
var OLDKEYS=['jp-dept-pages-v1'],KEY='jp-dept-pages-v1-h7k2qz',persist=true,editing=false,timer=0,fail=false;
try{localStorage.setItem('_t','1');localStorage.removeItem('_t')}catch(e){persist=false}
var PAGE=location.pathname.split('/').pop()||'index.html';
var db={shared:{t:{}},pages:{}};
try{var j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&typeof j==='object')db=j;else{j=null;for(var oi=OLDKEYS.length-1;oi>=0&&!j;oi--){var o=JSON.parse(localStorage.getItem(OLDKEYS[oi])||'null');if(o&&typeof o==='object')j=o}if(j){db=j;var ip=db.pages&&db.pages['index.html'];if(ip&&ip.i)delete ip.i['images/hero-baghdad.jpg#1'];try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}}}catch(e){}
db.shared=db.shared||{};db.shared.t=db.shared.t||{};db.pages=db.pages||{};
var pg=db.pages[PAGE]=db.pages[PAGE]||{};pg.t=pg.t||{};pg.i=pg.i||{};pg.r=pg.r||{};
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function btn(label,icon,act,cls){var b=el('button','ev-btn'+(cls?' '+cls:''));b.type='button';b.setAttribute('data-pg',act);if(icon){var i=el('i','fa fa-'+icon);i.setAttribute('aria-hidden','true');b.appendChild(i);if(label)b.appendChild(document.createTextNode(' '))}if(label)b.appendChild(document.createTextNode(label));return b}
var TXT='h1,h2,h3,h4,h5,p,li,small,figcaption,td,th,.event-date-wrap span,.d,.t,.n,.no,.jp-sub,.sample-note,.event-img_date,.badge-top,.meta,.kanji-big,.jp-big,a.btn';
var EXC='.navbar,.pg-bar,.pg-tools,.ev-bar,.ev-ov,.dept-tabs,#this-week,#learned,#past,.owl-item.cloned,.slick-cloned,.about_bg .responsive-logo,#mag-lib,#vid-lib,.mg-bar,#upd-feed';
function ok(e){return !e.closest(EXC)}
function outer(l){return l.filter(function(e){return !l.some(function(o){return o!==e&&o.contains(e)})})}
function texts(root){return outer($$(TXT,root).filter(function(e){return ok(e)&&e.textContent.trim()!==''}))}
function isItem(e){return e.nodeType===1&&(e.matches('.news-card,.mag-item,.art-blk')||(e.matches('[class*="col-"]')&&!!e.querySelector(':scope > .our-teachers-block,:scope > .pillar,:scope > .ct-card')))}
var boxes=[];
$$('.art-body,.news-card,.mag-item,.our-teachers-block,.pillar,.ct-card').filter(function(e){return ok(e)&&!e.closest('.owl-carousel,.slick-slider')}).forEach(function(e){var p;if(e.matches('.art-body'))p=e;else{var it=e.matches('.news-card,.mag-item')?e:e.parentElement;if(!isItem(it))return;p=it.parentElement}if(boxes.indexOf(p)<0)boxes.push(p)});
function boxOf(e){for(var i=0;i<boxes.length;i++)if(boxes[i].contains(e))return i;return -1}
function clean(b){var c=b.cloneNode(true);$$('.pg-tools,.pg-addrow',c).forEach(function(n){n.remove()});$$('[contenteditable]',c).forEach(function(n){n.removeAttribute('contenteditable')});$$('.pg-pick',c).forEach(function(n){n.classList.remove('pg-pick')});return c.innerHTML}
function keys(list,get){var seen={};list.forEach(function(e){var b=get(e);seen[b]=(seen[b]||0)+1;e._k=b+'#'+seen[b]})}
function tget(e){return e.textContent.trim().replace(/\s+/g,' ')}
function iget(e){return e.getAttribute('src')||''}
/* weekly schedule: group each day, so days can be moved, copied and deleted */
var sch=document.querySelector('.event-date-slide'),rs=false;
function dayList(){return sch?$$('.day-item',sch):[]}
function packDays(list){sch.innerHTML='';for(var i=0;i<list.length;i+=2){var r=el('div','row'),c=el('div','col-md-12');c.appendChild(list[i]);if(list[i+1])c.appendChild(list[i+1]);r.appendChild(c);sch.appendChild(r)}}
if(sch){try{if(sch.classList.contains('slick-initialized')&&window.jQuery){jQuery(sch).slick('unslick');rs=true}}catch(e){}
$$('.event_date',sch).forEach(function(d){var n=d.nextElementSibling;if(!n||!n.classList.contains('date-description'))return;var w=el('div','day-item');d.parentNode.insertBefore(w,d);w.appendChild(d);w.appendChild(n)});
$$('hr.event_line',sch).forEach(function(h){h.remove()})}
/* restore */
function bk(i){return (boxes[i].classList.contains('art-body')?'a':'')+i}
Object.keys(pg.r).forEach(function(k){var m=/^(a?)(\d+)$/.exec(k);if(!m)return;var b=boxes[+m[2]];if(b&&!!m[1]===b.classList.contains('art-body')&&typeof pg.r[k]==='string')b.innerHTML=pg.r[k]});
function inBox(e){return boxOf(e)>=0}
var foot=document.querySelector('footer');
var allT=texts(document);
var footT=allT.filter(function(e){return foot&&foot.contains(e)});
var pageT=allT.filter(function(e){return !(foot&&foot.contains(e))&&!inBox(e)});
var pageI=$$('img').filter(function(e){return ok(e)&&!e.closest('.about_bg,footer,.navbar,.foot-logo,.nav-logo')&&!inBox(e)});
keys(footT,tget);keys(pageT,tget);keys(pageI,iget);
footT.forEach(function(e){var v=db.shared.t[e._k];if(typeof v==='string')e.innerHTML=v});
pageT.forEach(function(e){var v=pg.t[e._k];if(typeof v==='string')e.innerHTML=v});
pageI.forEach(function(e){var v=pg.i[e._k];if(typeof v==='string'&&v.indexOf('data:image/')===0){e.removeAttribute('srcset');e.src=v}});
pg.w=pg.w||{};
pageI.forEach(function(e){var p=+pg.w[e._k];if(p>=20&&p<=100)applySize(e,p)});
/* extra pictures added under any page picture */
var X=pg.x=pg.x||{};
var xst=document.createElement('style');xst.textContent='.x-fig{margin:14px 0}.x-fig img{display:block;width:100%;max-width:100%;height:auto;object-fit:cover}.x-tools{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.pg-asp{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.pg-crop canvas{display:block;width:auto;max-width:100%;max-height:50vh;margin:0 auto}';document.head.appendChild(xst);
function xa(a){return !!a._k&&!a.closest('.owl-carousel,.slick-slider,.carousel,.course-img-wrap')}
function topOf(a){return a.closest('a')||a}
function lastOf(a){var l=topOf(a);while(l.nextElementSibling&&l.nextElementSibling.classList.contains('x-fig'))l=l.nextElementSibling;return l}
function mkFig(src){var fg=el('figure','x-fig'),im=el('img','img-fluid');im.src=src;im.alt='صورة';fg.appendChild(im);return fg}
pageI.filter(xa).forEach(function(a){var l=X[a._k];if(!Array.isArray(l))return;l.forEach(function(s){var w=0;if(s&&typeof s==='object'){w=+s.w;s=s.s}if(typeof s!=='string'||s.indexOf('data:image/')!==0)return;var r=lastOf(a),g=mkFig(s);if(w>=20&&w<=100)applySize(g.querySelector('img'),w);r.parentNode.insertBefore(g,r.nextSibling)})});
function saveX(){pageI.filter(xa).forEach(function(a){var l=[],n=topOf(a).nextElementSibling;while(n&&n.classList.contains('x-fig')){var im=n.querySelector('img');if(im){var w=parseFloat(im.style.width);l.push(w?{s:im.src,w:w}:im.src)}n=n.nextElementSibling}if(l.length)X[a._k]=l;else delete X[a._k]});flush()}
function xTools(){pageI.filter(xa).forEach(function(a){var t=el('div','x-tools');t._a=a;t.appendChild(btn('إضافة صورة','picture-o','xadd'));var l=lastOf(a);l.parentNode.insertBefore(t,l.nextSibling)});$$('.x-fig').forEach(function(fg){var t=el('div','x-tools');t.appendChild(btn('حذف الصورة','trash','xdel','dng'));fg.appendChild(t)})}
function addImgs(a){var f=el('input');f.type='file';f.accept='image/*';f.multiple=true;f.onchange=function(){var fs=[].slice.call(f.files||[]),bad=0;if(!fs.length)return;(function next(){var file=fs.shift();if(!file){decorate();enable();saveX();if(bad)dlg('تعذّر فتح بعض الصور','جرّب صوراً بصيغة JPG أو PNG.');return}shrink(file,function(u){if(!u)bad++;else{var r=lastOf(a);r.parentNode.insertBefore(mkFig(u),r.nextSibling)}next()})})()};f.click()}
if(sch){pageT=pageT.filter(function(e){return !sch.contains(e)});if(Array.isArray(pg.s)&&pg.s.length)packDays(pg.s.map(function(h){var d=el('div','day-item');d.innerHTML=h;return d}));if(rs){try{jQuery(sch).slick({arrows:false,dots:true,autoplay:true})}catch(e){}}}
function saveSch(now){pg.s=dayList().map(clean);if(now)flush();else schedule()}
function dayAct(act,it){var l=dayList(),i=l.indexOf(it);if(i<0)return;
if(act==='up'&&i>0){l.splice(i-1,0,l.splice(i,1)[0])}
else if(act==='down'&&i<l.length-1){l.splice(i+1,0,l.splice(i,1)[0])}
else if(act==='dup'){var c=it.cloneNode(true);$$('.pg-tools',c).forEach(function(x){x.remove()});l.splice(i+1,0,c)}
else if(act==='del'){if(l.length<2){dlg('لا يمكن الحذف','هذا آخر يوم بالجدول. أضف يوماً جديداً أو عدّل هذا بدل حذفه.');return}dlg('حذف اليوم','سيُحذف هذا اليوم من جدول هذا الأسبوع.','حذف',function(){var l2=dayList();l2.splice(l2.indexOf(it),1);packDays(l2);decorate();enable();saveSch(true)},1);return}
else return;
packDays(l);decorate();enable();saveSch(true)}
/* card photos: hide / show the writing in the middle of the picture */
pg.h=pg.h||{};
$$('.course-img-wrap').forEach(function(w,i){if(pg.h[i])w.classList.add('txt-off')});
function txtLabel(b,off){b.innerHTML='';var i=el('i','fa fa-'+(off?'eye':'eye-slash'));i.setAttribute('aria-hidden','true');b.appendChild(i);b.appendChild(document.createTextNode(' '+(off?'إظهار الكتابة':'إخفاء الكتابة')))}
function txtBtns(){$$('.course-img-wrap').forEach(function(w){var b=el('button','ev-btn pg-txt');b.type='button';b.setAttribute('data-pg','txt');txtLabel(b,w.classList.contains('txt-off'));w.appendChild(b)})}
/* latest-updates log (shown on the home page) */
var SEC={'news.html':['الأخبار','news.html'],'teachers.html':['الكادر','teachers.html'],'about.html':['عن القسم','about.html'],'contact.html':['تواصل','contact.html'],'university.html':['قسمنا','university.html'],'iraqi-heritage.html':['التراث العراقي','iraqi-heritage.html'],'japanese-heritage.html':['التراث الياباني','japanese-heritage.html']},SELI='.news-card,.our-teachers-block,.pillar,.ct-card';
function feedLog(k,kind,title,href,n,rm){try{var K='jp-dept-feed-v1',l=JSON.parse(localStorage.getItem(K)||'[]'),o;if(!Array.isArray(l))l=[];o=l.filter(function(x){return x.k===k})[0];l=l.filter(function(x){return x.k!==k});if(!rm)l.unshift({k:k,kind:kind,title:title,href:href,n:(n||(o&&o.n))?1:0,t:Date.now()});localStorage.setItem(K,JSON.stringify(l.slice(0,40)))}catch(e){}}
function pgKey(t){var s=SEC[PAGE];if(!s||!t||!t.closest||(foot&&foot.contains(t)))return null;var it=t.closest(SELI)||t.querySelector(SELI),k='pg:'+PAGE,ti='';if(it){var top=it.matches('.news-card')?it:it.parentElement,bx=top.parentElement;k+=':'+[].indexOf.call(bx.children,top);var h=it.querySelector('h4,h3,strong');ti=h?h.textContent.trim():''}return{k:k,kind:s[0],href:s[1],title:ti||'تعديل في الصفحة'}}
function logPage(t,n){var p=pgKey(t);if(p)feedLog(p.k,p.kind,p.title,p.href,n)}
/* saving */
function schedule(){clearTimeout(timer);timer=setTimeout(flush,400);note()}
function flush(){clearTimeout(timer);timer=0;fail=false;try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){fail=true}note()}
function record(t){logPage(t,0);if(sch&&sch.contains(t)){saveSch();return}var bi=boxOf(t);if(bi>=0){pg.r[bk(bi)]=clean(boxes[bi])}else if(t._k){if(foot&&foot.contains(t))db.shared.t[t._k]=t.innerHTML;else pg.t[t._k]=t.innerHTML}schedule()}
function recordImg(img){if(img.closest('.x-fig')){saveX();return}var bi=boxOf(img);if(bi>=0)pg.r[bk(bi)]=clean(boxes[bi]);else if(img._k)pg.i[img._k]=img.src;flush()}
function saveBox(b){var bi=boxes.indexOf(b);if(bi>=0)pg.r[bk(bi)]=clean(b);flush()}
/* dialog */
function closeD(){var o=document.querySelector('.pg-ov');if(o)o.remove();document.removeEventListener('keydown',escD)}
function escD(e){if(e.key==='Escape')closeD()}
function dlg(title,msg,okL,cb,danger){closeD();var ov=el('div','ev-ov pg-ov'),f=el('form','ev-box');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.appendChild(el('h4',0,title));f.appendChild(el('p','ev-msg',msg));var ac=el('div','acts'),s=null;if(okL){s=el('button','ev-btn '+(danger?'dng':'pri'),okL);s.type='submit';ac.appendChild(s)}var c=el('button','ev-btn',okL?'إلغاء':'حسناً');c.type='button';c.onclick=closeD;ac.appendChild(c);f.appendChild(ac);f.onsubmit=function(e){e.preventDefault();closeD();if(cb)cb()};ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeD()});document.body.appendChild(ov);document.addEventListener('keydown',escD);(s||c).focus()}
/* bar */
var bar=el('div','pg-bar'),tg=btn('تعديل الصفحة','pencil','toggle'),rs=btn('استرجاع الأصل','undo','reset'),nt=el('span','ev-note pg-only');
rs.classList.add('pg-only');bar.appendChild(tg);bar.appendChild(rs);bar.appendChild(nt);document.body.appendChild(bar);
function note(){nt.textContent=fail?'تعذّر الحفظ (المساحة ممتلئة أو المتصفح يمنعه)، فالتعديلات تبقى حتى تغلق الصفحة.':'اضغط على أي نص لتعديله، وعلى الصورة مرتين لقصّها. للتحريك وتغيير الحجم والألوان والحذف والإضافة استعمل الشريط الذي ظهر أعلى الصفحة. '+(persist?'تُحفظ تلقائياً في هذا المتصفح فقط.':'التعديلات تبقى حتى تغلق الصفحة.')}
note();
function allTexts(){var l=pageT.concat(footT);if(sch)l=l.concat(texts(sch));boxes.forEach(function(b){l=l.concat(texts(b))});return l}
function allImgs(){var l=pageI.slice().concat($$('.x-fig img'));boxes.forEach(function(b){$$('img',b).forEach(function(i){if(ok(i))l.push(i)})});return l}
function enable(){$$('[contenteditable]').forEach(function(n){n.removeAttribute('contenteditable')});$$('.pg-pick').forEach(function(n){n.classList.remove('pg-pick')});if(!editing)return;allTexts().forEach(function(e){e.setAttribute('contenteditable','true')});allImgs().forEach(function(i){i.classList.add('pg-pick')})}
function items(b){return [].filter.call(b.children,isItem)}
function addRow(){var r=el('div','pg-addrow');[['عنوان فرعي','header','addh'],['فقرة','align-right','addp'],['صورة','picture-o','addi']].forEach(function(x){r.appendChild(btn('إضافة '+x[0],x[1],x[2]))});return r}
function mkTools(){var t=el('div','pg-tools'),u=btn('','arrow-up','up'),d=btn('','arrow-down','down');u.setAttribute('aria-label','تحريك للأعلى');d.setAttribute('aria-label','تحريك للأسفل');t.appendChild(u);t.appendChild(d);t.appendChild(btn('إضافة يوم مثله','plus','dup'));t.appendChild(btn('حذف','trash','del','dng'));return t}
function decorate(){$$('.pg-tools,.pg-txt,.x-tools').forEach(function(n){n.remove()});if(!editing)return;txtBtns();xTools();dayList().forEach(function(it){it.appendChild(mkTools())});boxes.forEach(function(b){items(b).forEach(function(it){var t=el('div','pg-tools'),u=btn('','arrow-up','up'),d=btn('','arrow-down','down');u.setAttribute('aria-label','تحريك للأعلى');d.setAttribute('aria-label','تحريك للأسفل');t.appendChild(u);t.appendChild(d);t.appendChild(btn('إضافة مثله','plus','dup'));t.appendChild(btn('حذف','trash','del','dng'));it.appendChild(t)});if(b.classList.contains('art-body'))b.appendChild(addRow())})}
function slickMode(on){try{var s=window.jQuery&&sch&&jQuery(sch);if(!s||!s.length)return;if(on){if(s.hasClass('slick-initialized'))s.slick('unslick')}else{if(!s.hasClass('slick-initialized'))s.slick({arrows:false,dots:true,autoplay:true})}}catch(e){}}
var snap=null;function setEdit(on){if(on&&!editing){try{snap=JSON.stringify({p:db.pages[PAGE]||{},s:db.shared.t})}catch(x){snap=null}}editing=on;document.body.classList.toggle('pg-editing',on);if(on)slickMode(true);enable();decorate();if(!on)slickMode(false);tg.lastChild.textContent=on?'إنهاء التعديل':'تعديل الصفحة';tg.classList.toggle('on',on);try{if(window.jQuery&&jQuery.fn.carousel)jQuery('.carousel').carousel(on?'pause':'cycle')}catch(e){}var evt=document.querySelector('.ev-bar [data-act="toggle"]');if(evt&&document.body.classList.contains('ev-editing')!==on)evt.click();if(!on&&timer)flush()}
function shrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){try{var w=im.naturalWidth||800,h=im.naturalHeight||600,m=1000,s=Math.min(1,m/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))}catch(e){cb(null)}};im.src=r.result};r.readAsDataURL(file)}
function pickFor(img){var f=el('input');f.type='file';f.accept='image/*';f.onchange=function(){var file=f.files&&f.files[0];if(!file)return;shrink(file,function(url){if(!url){dlg('تعذّر فتح الصورة','جرّب صورة ثانية بصيغة JPG أو PNG.');return}img.removeAttribute('srcset');img.src=url;recordImg(img)})};f.click()}
/* crop / reposition editor for the card photos */
function cropFor(img){closeD();var ov=el('div','ev-ov pg-ov'),f=el('form','ev-box pg-crop');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');
f.appendChild(el('h4',0,'ضبط الصورة'));f.appendChild(el('p','ev-msg','اسحب الصورة لتختار الجزء الذي يظهر، وكبّرها بالشريط لقصّها.'));
var W=800,H=514,cv=el('canvas'),cx=cv.getContext('2d'),zr=el('input'),er=el('div','ev-err'),im=null,iw=0,ih=0,x=0,y=0,z=1,drag=null;
cv.width=W;cv.height=H;cv.setAttribute('aria-label','معاينة الصورة');zr.type='range';zr.min=100;zr.max=400;zr.value=100;zr.setAttribute('dir','ltr');zr.setAttribute('aria-label','تكبير');
function sc(){return Math.max(W/iw,H/ih)*z}
function clamp(){var s=sc();x=Math.min(0,Math.max(W-iw*s,x));y=Math.min(0,Math.max(H-ih*s,y))}
function draw(){if(!im)return;clamp();var s=sc();cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.drawImage(im,x,y,iw*s,ih*s)}
function center(){z=1;zr.value=100;var s=sc();x=(W-iw*s)/2;y=(H-ih*s)/2;draw()}
function load(src){var m=new Image();m.onerror=function(){er.textContent='تعذّر فتح الصورة. جرّب صورة JPG أو PNG.'};m.onload=function(){im=m;iw=m.naturalWidth||W;ih=m.naturalHeight||H;er.textContent='';center()};m.src=src}
cv.addEventListener('pointerdown',function(e){if(!im)return;drag={px:e.clientX,py:e.clientY,x:x,y:y};try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.classList.add('drag');e.preventDefault()});
cv.addEventListener('pointermove',function(e){if(!drag)return;var k=W/cv.getBoundingClientRect().width;x=drag.x+(e.clientX-drag.px)*k;y=drag.y+(e.clientY-drag.py)*k;draw()});
function up(){drag=null;cv.classList.remove('drag')}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
zr.addEventListener('input',function(){if(!im)return;var s=sc(),mx=(W/2-x)/s,my=(H/2-y)/s;z=zr.value/100;s=sc();x=W/2-mx*s;y=H/2-my*s;draw()});
f.appendChild(cv);f.appendChild(zr);f.appendChild(er);
var ac=el('div','acts'),sv=el('button','ev-btn pri','حفظ'),ot=el('button','ev-btn','صورة أخرى'),rt=el('button','ev-btn','إعادة الضبط'),cn=el('button','ev-btn','إلغاء');
sv.type='submit';ot.type=rt.type=cn.type='button';cn.onclick=closeD;rt.onclick=function(){if(im)center()};
ot.onclick=function(){var fi=el('input');fi.type='file';fi.accept='image/*';fi.onchange=function(){var fl=fi.files&&fi.files[0];if(!fl)return;shrink(fl,function(u){if(!u){er.textContent='تعذّر فتح الصورة. جرّب صورة JPG أو PNG.';return}load(u)})};fi.click()};
[sv,ot,rt,cn].forEach(function(b){ac.appendChild(b)});f.appendChild(ac);
f.onsubmit=function(e){e.preventDefault();if(!im)return;var u;try{u=cv.toDataURL('image/jpeg',.85)}catch(_){er.textContent='تعذّر حفظ الصورة. اختر صورة من جهازك بزر «صورة أخرى».';return}img.removeAttribute('srcset');img.src=u;recordImg(img);closeD()};
ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeD()});document.body.appendChild(ov);document.addEventListener('keydown',escD);load(img.currentSrc||img.src);sv.focus()}
/* adjust any picture: crop, zoom, shape and size on the page */
function applySize(im,p){im.style.width=p+'%';im.style.display='block';im.style.marginLeft='auto';im.style.marginRight='auto'}
function recordSize(img){if(img.closest('.x-fig')){saveX();return}var bi=boxOf(img);if(bi>=0){pg.r[bk(bi)]=clean(boxes[bi])}else if(img._k){var w=parseFloat(img.style.width);if(w)pg.w[img._k]=w}flush()}
function adjFor(img){closeD();
var card=!!img.closest('.course-img-wrap'),canSize=!card&&!img.closest('.owl-carousel,.slick-slider,.carousel');
var r=img.getBoundingClientRect(),cur=(r.width>20&&r.height>20)?r.width/r.height:1.6;cur=Math.max(.4,Math.min(3.5,cur));
var W=1000,asp=cur,H=Math.round(W/asp),ov=el('div','ev-ov pg-ov'),f=el('form','ev-box pg-crop');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');
f.appendChild(el('h4',0,'ضبط الصورة'));f.appendChild(el('p','ev-msg','اسحب الصورة لتختار الجزء الذي يظهر، وكبّرها بالشريط لقصّها'+(canSize?'، وغيّر شكل القص وحجم الصورة بالصفحة.':'.')));
var cv=el('canvas'),cx=cv.getContext('2d'),zr=el('input'),er=el('div','ev-err'),im=null,iw=0,ih=0,x=0,y=0,z=1,drag=null,cdirty=false,sdirty=false,sz=null,sl=null,ab=[];
cv.width=W;cv.height=H;cv.setAttribute('aria-label','معاينة الصورة');zr.type='range';zr.min=100;zr.max=400;zr.value=100;zr.setAttribute('dir','ltr');zr.setAttribute('aria-label','تكبير');
function sc(){return Math.max(W/iw,H/ih)*z}
function clamp(){var s=sc();x=Math.min(0,Math.max(W-iw*s,x));y=Math.min(0,Math.max(H-ih*s,y))}
function draw(){if(!im)return;clamp();var s=sc();cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.drawImage(im,x,y,iw*s,ih*s)}
function center(){z=1;zr.value=100;var s=sc();x=(W-iw*s)/2;y=(H-ih*s)/2;draw()}
function load(src,fresh){var m=new Image();m.onerror=function(){er.textContent='تعذّر فتح الصورة. جرّب صورة JPG أو PNG.'};m.onload=function(){im=m;iw=m.naturalWidth||W;ih=m.naturalHeight||H;er.textContent='';if(fresh)cdirty=true;center()};m.src=src}
cv.addEventListener('pointerdown',function(e){if(!im)return;drag={px:e.clientX,py:e.clientY,x:x,y:y};try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.classList.add('drag');e.preventDefault()});
cv.addEventListener('pointermove',function(e){if(!drag)return;var k=W/cv.getBoundingClientRect().width;x=drag.x+(e.clientX-drag.px)*k;y=drag.y+(e.clientY-drag.py)*k;cdirty=true;draw()});
function up(){drag=null;cv.classList.remove('drag')}cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
zr.addEventListener('input',function(){if(!im)return;var s=sc(),mx=(W/2-x)/s,my=(H/2-y)/s;z=zr.value/100;s=sc();x=W/2-mx*s;y=H/2-my*s;cdirty=true;draw()});
f.appendChild(cv);
if(!card){var ar=el('div','pg-asp');[['كما في الصفحة',cur],['16:9',16/9],['4:3',4/3],['1:1',1],['3:4',3/4]].forEach(function(o,i){var b=el('button','ev-btn'+(i?'':' pri'),o[0]);b.type='button';b.onclick=function(){asp=o[1];H=Math.round(W/asp);cv.height=H;ab.forEach(function(q){q.classList.remove('pri')});b.classList.add('pri');cdirty=true;if(im)center()};ab.push(b);ar.appendChild(b)});f.appendChild(el('label',0,'شكل القص'));f.appendChild(ar)}
f.appendChild(el('label',0,'تكبير القص'));f.appendChild(zr);
if(canSize){var pw=(img.parentElement&&img.parentElement.clientWidth)||r.width||1,p0=parseFloat(img.style.width)||Math.round(r.width/pw*100)||100;p0=Math.max(20,Math.min(100,p0));sl=el('label');sz=el('input');sz.type='range';sz.min=20;sz.max=100;sz.value=p0;sz.setAttribute('dir','ltr');sz.setAttribute('aria-label','حجم الصورة');var sT=function(){sl.textContent='حجم الصورة بالصفحة: '+sz.value+'%'};sT();sz.addEventListener('input',function(){sdirty=true;sT()});f.appendChild(sl);f.appendChild(sz)}
f.appendChild(er);
var ac=el('div','acts'),sv=el('button','ev-btn pri','حفظ'),ot=el('button','ev-btn','صورة أخرى'),rt=el('button','ev-btn','إعادة الضبط'),cn=el('button','ev-btn','إلغاء');
sv.type='submit';ot.type=rt.type=cn.type='button';cn.onclick=closeD;rt.onclick=function(){if(im)center()};
ot.onclick=function(){var fi=el('input');fi.type='file';fi.accept='image/*';fi.onchange=function(){var fl=fi.files&&fi.files[0];if(!fl)return;shrink(fl,function(u){if(!u){er.textContent='تعذّر فتح الصورة. جرّب صورة JPG أو PNG.';return}load(u,true)})};fi.click()};
[sv,ot,rt,cn].forEach(function(b){ac.appendChild(b)});f.appendChild(ac);
f.onsubmit=function(e){e.preventDefault();var ch=false;if(cdirty){if(!im)return;var u;try{u=cv.toDataURL('image/jpeg',.85)}catch(_){er.textContent='تعذّر حفظ الصورة. اختر صورة من جهازك بزر «صورة أخرى».';return}img.removeAttribute('srcset');img.src=u;ch=true;if(canSize)img.style.maxHeight='none'}if(sdirty)applySize(img,+sz.value);closeD();if(ch)recordImg(img);if(sdirty)recordSize(img)};
ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeD()});document.body.appendChild(ov);document.addEventListener('keydown',escD);load(img.currentSrc||img.src,false);sv.focus()}
/* events */
document.addEventListener('click',function(e){if(!editing)return;var img=e.target.closest&&e.target.closest('img.pg-pick');if(img){e.preventDefault();e.stopPropagation();adjFor(img);return}var a=e.target.closest&&e.target.closest('a');if(a&&!a.closest('.navbar,.pg-bar,.ev-ov')&&(a.closest('[contenteditable=true]')||a.closest('footer')||a.closest('.courses_box')||a.matches('.btn')))e.preventDefault()},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pg]');if(!b||!document.body.contains(b))return;var act=b.getAttribute('data-pg');
if(act==='toggle'){setEdit(!editing);return}
if(act==='addh'||act==='addp'||act==='addi'){var bx=b.closest('.art-body');if(!bx)return;var nb=el('div','art-blk');if(act==='addh')nb.appendChild(el('h3',0,'عنوان فرعي'));else if(act==='addp')nb.appendChild(el('p',0,'اكتب فقرتك هنا.'));else{var fg=el('figure','art-fig'),pm=el('img');pm.src='images/ph.svg';pm.alt='صورة';fg.appendChild(pm);fg.appendChild(el('figcaption',0,'اكتب تعليقاً على الصورة.'));nb.appendChild(fg)}bx.insertBefore(nb,b.closest('.pg-addrow'));decorate();enable();saveBox(bx);var fe=nb.querySelector('p,h3,figcaption');if(fe&&act!=='addi')fe.focus();nb.scrollIntoView({block:'center',behavior:'smooth'});return}
if(act==='txt'){var w=b.closest('.course-img-wrap');if(!w)return;e.preventDefault();var off=w.classList.toggle('txt-off'),ix=$$('.course-img-wrap').indexOf(w);if(off)pg.h[ix]=1;else delete pg.h[ix];txtLabel(b,off);flush();return}
if(act==='reset'){dlg('استرجاع الأصل','ترجع الصفحة كما كانت قبل أن تضغط «تعديل الصفحة» هذه المرة، وتُلغى فقط تعديلاتك منذ ذلك الوقت. كل ما عدّلته قبلها يبقى.','استرجاع',function(){clearTimeout(timer);timer=0;var o=null;try{o=snap?JSON.parse(snap):null}catch(x){}if(o&&o.p){db.pages[PAGE]=o.p;db.shared.t=o.s||{}}else delete db.pages[PAGE];try{localStorage.setItem(KEY,JSON.stringify(db))}catch(x){}location.reload()},1);return}
var xt=b.closest('.x-tools');if(xt){if(act==='xadd'){addImgs(xt._a)}else if(act==='xdel'){var xf=b.closest('.x-fig');dlg('حذف الصورة','ستُحذف هذه الصورة من الصفحة.','حذف',function(){xf.remove();decorate();enable();saveX()},1)}return}
var tl=b.closest('.pg-tools');if(!tl)return;var it=tl.parentNode,box=it.parentNode;if(it.classList.contains('day-item')){dayAct(act,it);return}
if(act==='up'){var p=it.previousElementSibling;while(p&&!isItem(p))p=p.previousElementSibling;if(p){box.insertBefore(it,p);saveBox(box)}}
else if(act==='down'){var n=it.nextElementSibling;while(n&&!isItem(n))n=n.nextElementSibling;if(n){box.insertBefore(n,it);saveBox(box)}}
else if(act==='dup'){var c=it.cloneNode(true);$$('.pg-tools',c).forEach(function(x){x.remove()});box.insertBefore(c,it.nextSibling);logPage(c,1);decorate();enable();saveBox(box)}
else if(act==='del'){if(items(box).length<2&&!box.classList.contains('art-body')){dlg('لا يمكن الحذف','هذا آخر عنصر بالقسم. أضف عنصراً جديداً أو عدّل هذا بدل حذفه.');return}dlg('حذف العنصر','سيُحذف هذا العنصر من الصفحة.','حذف',function(){var pk=pgKey(it);it.remove();saveBox(box);if(pk)feedLog(pk.k,0,0,0,0,1)},1)}
});
document.addEventListener('input',function(e){var t=e.target.closest&&e.target.closest('[contenteditable=true]');if(t)record(t)});
document.addEventListener('focusout',function(e){var t=e.target;if(editing&&t.matches&&t.matches('.sample-note')&&!t.textContent.trim()){t.innerHTML='';record(t)}});
document.addEventListener('paste',function(e){var t=e.target.closest&&e.target.closest('[contenteditable=true]');if(!t)return;e.preventDefault();var s=(e.clipboardData||window.clipboardData).getData('text');document.execCommand('insertText',false,s)},true);
document.addEventListener('keydown',function(e){if(e.key!=='Enter')return;var t=e.target.closest&&e.target.closest('[contenteditable=true]');if(t&&!t.matches('p,td'))e.preventDefault()});
window.addEventListener('pagehide',function(){if(timer)flush()});
/* full layout freedom (move, resize, colours, add blocks) */
(function(){var s=document.createElement('script');s.src='js/free-edit.js';document.body.appendChild(s)})();
})();
