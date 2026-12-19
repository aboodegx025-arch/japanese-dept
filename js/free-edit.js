/* free-edit.js : full layout freedom inside "تعديل الصفحة"
   select any element, move it, resize it, recolour it, copy / delete it, add new blocks.
   Changes are saved in this browser (localStorage) as a list of small operations. */
(function(){
if(window.__feLoaded)return;window.__feLoaded=1;
var OLDKEYS=['jp-dept-free-v1'],KEY='jp-dept-free-v1-r4m9xc',PAGE=location.pathname.split('/').pop()||'index.html',B=document.body;
var db={pages:{}};try{var jj=JSON.parse(localStorage.getItem(KEY)||'null');if(jj&&typeof jj==='object'&&jj.pages)db=jj;else{jj=null;for(var oi=OLDKEYS.length-1;oi>=0&&!jj;oi--){var oo=JSON.parse(localStorage.getItem(OLDKEYS[oi])||'null');if(oo&&typeof oo==='object'&&oo.pages&&typeof oo.pages==='object')jj=oo}if(jj){db=jj;var ix=db.pages['index.html'];if(Array.isArray(ix)){ix=ix.filter(function(o){return !(o&&/^(style|mv|mvto)$/.test(o.a)&&Array.isArray(o.p)&&o.p[0]===0)});if(ix.length)db.pages['index.html']=ix;else delete db.pages['index.html']}try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}}}catch(e){}
var ops=Array.isArray(db.pages[PAGE])?db.pages[PAGE]:[];
function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function cs(e){return getComputedStyle(e)}
function px(v){return parseFloat(v)||0}
function save(){try{if(ops.length)db.pages[PAGE]=ops;else delete db.pages[PAGE];localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){toast('تعذّر الحفظ: المساحة ممتلئة. جرّب صوراً أصغر أو امسح بعض التعديلات.');return false}}

/* ---------- which elements count ---------- */
var UIS='.fe-ui,.pg-bar,.pg-tools,.pg-addrow,.x-tools,.pg-txt,.mg-tools,.ev-ov,.pg-ov,.ev-bar,.mg-bar,#lang-bar,.slick-cloned,.owl-item.cloned';
var LOCK='.navbar,.nav-menu,'+UIS+',#this-week,#learned,#past,#mag-lib,#vid-lib,#upd-feed,.event-date-slide,.dept-tabs';
var EXCO='.navbar,.pg-bar,.pg-tools,.ev-bar,.ev-ov,.dept-tabs,#this-week,#learned,#past,.owl-item.cloned,.slick-cloned,.about_bg .responsive-logo,#mag-lib,#vid-lib,.mg-bar,#upd-feed';
var SKIPT={SCRIPT:1,STYLE:1,LINK:1,NOSCRIPT:1,TEMPLATE:1,META:1};
var INL={SPAN:1,B:1,I:1,STRONG:1,EM:1,SMALL:1,U:1,BR:1,FONT:1,SUP:1,SUB:1,MARK:1};
function isUI(n){return !!SKIPT[n.tagName]||n.matches(UIS)}
function kids(p){return [].filter.call(p.children,function(c){return !isUI(c)})}
function pathOf(e){var a=[];while(e&&e!==B&&e.parentElement){a.unshift(kids(e.parentElement).indexOf(e));e=e.parentElement}return a}
function byPath(a){var e=B;for(var i=0;i<a.length;i++){e=kids(e)[a[i]];if(!e)return null}return e}
function sig(e){var c=(typeof e.className==='string'?e.className:'').split(/\s+/).filter(function(x){return x&&!/^(fe-|pg-|slick|owl|active|show|in$|collapse)/.test(x)})[0]||'';return e.tagName+'.'+c}
/* items the older editor (site-edit.js) keeps in its own snapshots */
function isItem(e){return e.nodeType===1&&(e.matches('.news-card,.mag-item,.art-blk')||(e.matches('[class*="col-"]')&&!!e.querySelector(':scope > .our-teachers-block,:scope > .pillar,:scope > .ct-card')))}
var boxes=[];
function calcBoxes(){boxes=[];$$('.art-body,.news-card,.mag-item,.our-teachers-block,.pillar,.ct-card').filter(function(e){return !e.closest(EXCO)&&!e.closest('.owl-carousel,.slick-slider')}).forEach(function(e){var p;if(e.matches('.art-body'))p=e;else{var it=e.matches('.news-card,.mag-item')?e:e.parentElement;if(!isItem(it))return;p=it.parentElement}if(boxes.indexOf(p)<0)boxes.push(p)})}
function boxFor(e){for(var i=0;i<boxes.length;i++)if(boxes[i]!==e&&boxes[i].contains(e))return boxes[i];return null}
function isBoxed(e){return !!boxFor(e)}
function touchBox(b){if(!b)return;var t=b.querySelector('[contenteditable=true]');if(t)t.dispatchEvent(new Event('input',{bubbles:true}))}
function pick(t){if(t&&t.nodeType!==1)t=t.parentElement;if(!t||t===B||t===document.documentElement||t.closest(LOCK))return null;var e=t,sl=t.closest('.carousel-caption')?null:e.closest('.carousel,.owl-carousel,.slick-slider');if(sl)e=sl;while(INL[e.tagName]&&e.parentElement&&e.parentElement!==B)e=e.parentElement;return(e.tagName==='HEADER'||e===B||e.parentElement===document.documentElement)?null:e}
function topOf(e){while(e.parentElement&&e.parentElement!==B)e=e.parentElement;return e}
/* a card that is the only thing in its column moves, copies and deletes together with that column */
function unit(e){while(e.parentElement&&e.parentElement!==B&&/(^|\s)col-/.test(e.parentElement.className)&&kids(e.parentElement).length===1)e=e.parentElement;return e}
function nm(e){var t=e.tagName,c=typeof e.className==='string'?e.className:'';
if(t==='SECTION')return 'قسم';if(t==='FOOTER')return 'التذييل';if(t==='IMG'||t==='FIGURE')return 'صورة';if(/^H[1-6]$/.test(t))return 'عنوان';if(t==='P')return 'فقرة';
if(t==='A')return /btn/.test(c)?'زر':'رابط';if(t==='BUTTON')return 'زر';if(t==='UL'||t==='OL')return 'قائمة';if(t==='LI')return 'عنصر';if(t==='HR')return 'فاصل';if(t==='IFRAME'||t==='VIDEO'||/fe-video/.test(c))return 'فيديو';
if(/carousel|slick|owl/.test(c))return 'عرض صور';if(/courses_box/.test(c))return 'بطاقة';if(/news-card/.test(c))return 'خبر';if(/(^|\s)row(\s|$)/.test(c))return 'صف';if(/col-/.test(c))return 'عمود';if(/container/.test(c))return 'حاوية';if(/fe-space/.test(c))return 'مسافة';if(t==='TABLE')return 'جدول';return 'مربع'}

/* ---------- safe content ---------- */
function safeUrl(u,k){u=String(u||'').trim();if(!u)return false;if(/^\s*(javascript|vbscript)/i.test(u))return false;if(/^data:/i.test(u))return k==='src'&&/^data:image\/(png|jpe?g|gif|webp|svg\+xml);/i.test(u);if(/^[a-z][a-z0-9+.-]*:/i.test(u))return /^(https?:|mailto:|tel:)/i.test(u)&&(k!=='src'||/^https?:/i.test(u));return true}
function san(h){var t=document.createElement('template');t.innerHTML=h;$$('script,iframe,object,embed,style,link,meta,base,form',t.content).forEach(function(n){n.remove()});$$('*',t.content).forEach(function(n){[].slice.call(n.attributes).forEach(function(at){var k=at.name.toLowerCase();if(k.indexOf('on')===0||k==='contenteditable'||((k==='href'||k==='src')&&!safeUrl(at.value,k)))n.removeAttribute(at.name)})});var d=document.createElement('div');d.appendChild(t.content);return d.innerHTML}
function vidInfo(u){u=(u||'').trim();var m;if((m=/(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(u)))return{k:'yt',id:m[1]};if((m=/vimeo\.com\/(?:video\/)?(\d+)/.exec(u)))return{k:'vm',id:m[1]};if(/^https:\/\/[^\s"'<>]+\.(mp4|webm|ogg)(\?[^\s"'<>]*)?$/i.test(u))return{k:'file',u:u};return null}
function build(t,d){var n,i;
if(t==='h')n=el('h2','fe-new',d.text||'عنوان جديد');
else if(t==='p')n=el('p','fe-new',d.text||'اكتب النص هنا.');
else if(t==='img'){if(!safeUrl(d.src,'src'))return null;n=el('figure','fe-new fe-fig');i=el('img','img-fluid');i.alt=d.alt||'صورة';i.src=d.src;n.appendChild(i)}
else if(t==='video'){n=el('div','fe-new fe-video');var f;if(d.k==='yt'&&/^[\w-]{11}$/.test(d.id||'')){f=el('iframe');f.src='https://www.youtube.com/embed/'+d.id}else if(d.k==='vm'&&/^\d+$/.test(d.id||'')){f=el('iframe');f.src='https://player.vimeo.com/video/'+d.id}else if(d.k==='file'&&/^https:\/\//.test(d.u||'')){f=el('video');f.controls=true;f.preload='metadata';f.src=d.u}else return null;if(f.tagName==='IFRAME'){f.setAttribute('allowfullscreen','');f.setAttribute('loading','lazy');f.title='فيديو'}n.appendChild(f)}
else if(t==='btn'){n=el('a','fe-new btn fe-btn',d.text||'زر');n.setAttribute('href',safeUrl(d.href,'href')?d.href:'#')}
else if(t==='hr')n=el('hr','fe-new fe-hr');
else if(t==='sp'){n=el('div','fe-new fe-space');n.style.height='40px'}
else if(t==='sec'){n=el('section','fe-new fe-sec');var c=el('div','container');c.appendChild(el('h2',0,'عنوان القسم'));c.appendChild(el('p',0,'اكتب نص القسم هنا. يمكنك إضافة صور وفيديو وأزرار تحت هذا القسم من زر «إضافة».'));n.appendChild(c)}
return n||null}
function strip(c){$$('.pg-tools,.pg-addrow,.x-tools,.pg-txt,.mg-tools,.fe-ui',c).forEach(function(n){n.remove()});[c].concat($$('*',c)).forEach(function(n){n.removeAttribute('contenteditable');n.classList.remove('pg-pick');n.removeAttribute('id')});return c}

/* ---------- operations (the same code runs live and when the page loads) ---------- */
var lastNew=null;
/* hero text: tablets/phones and desktop keep separate layouts. An op made on a narrow screen carries m:1 and only applies on narrow screens; older ops apply on wide screens */
var NARROW=window.matchMedia?window.matchMedia('(max-width:991px)'):null;
function heroTxt(e){return !!e.closest&&!!e.closest('.slider_img .carousel-caption')}
function heroF(e){var h=e.closest&&e.closest('.slider_img');if(!h||!heroTxt(e))return 1;var z=parseFloat(getComputedStyle(h).getPropertyValue('--hs'));return z>0?z:1}
function apply(o,e,T){var v=o.v||{},a=o.a,p,nx;lastNew=null;
if(a==='style'){var pr={},inh=e.classList.contains('fe-inh'),skip=!!NARROW&&heroTxt(e)&&(!!o.m!==NARROW.matches);Object.keys(v).forEach(function(k){if(skip)return;pr[k]=[e.style.getPropertyValue(k),e.style.getPropertyPriority(k)];if(v[k]==='')e.style.removeProperty(k);else e.style.setProperty(k,v[k],'important')});if('color' in v)e.classList.toggle('fe-inh',!!v.color);
 return function(){Object.keys(pr).forEach(function(k){if(pr[k][0]==='')e.style.removeProperty(k);else e.style.setProperty(k,pr[k][0],pr[k][1])});e.classList.toggle('fe-inh',inh);if(!e.getAttribute('style'))e.removeAttribute('style')}}
if(a==='del'){p=e.parentNode;nx=e.nextSibling;p.removeChild(e);return function(){p.insertBefore(e,nx)}}
if(a==='dup'){var c=strip(e.cloneNode(true));e.parentNode.insertBefore(c,e.nextSibling);lastNew=c;return function(){c.remove()}}
if(a==='mv'){p=e.parentNode;var l=kids(p),i=l.indexOf(e),j=i+v.d;if(i<0||j<0||j>=l.length)return null;nx=e.nextSibling;p.insertBefore(e,v.d<0?l[j]:l[j].nextSibling);return function(){p.insertBefore(e,nx)}}
if(a==='mvto'){if(!T||T===e||e.contains(T))return null;p=e.parentNode;nx=e.nextSibling;if(v.pos==='before')T.parentNode.insertBefore(e,T);else T.parentNode.insertBefore(e,T.nextSibling);return function(){p.insertBefore(e,nx)}}
if(a==='html'){var h0=e.innerHTML;e.innerHTML=san(v.h||'');return function(){e.innerHTML=h0}}
if(a==='attr'){var q={};Object.keys(v).forEach(function(k){q[k]=e.getAttribute(k);var x=v[k];if(x===null)e.removeAttribute(k);else if((k==='href'||k==='src')&&!safeUrl(x,k))return;else e.setAttribute(k,x)});return function(){Object.keys(q).forEach(function(k){if(q[k]===null)e.removeAttribute(k);else e.setAttribute(k,q[k])})}}
if(a==='add'){var n=build(v.t,v.d||{});if(!n)return null;var w=n;if(e.parentNode===B&&v.t!=='sec'){w=el('section','fe-sec');var ct=el('div','container');ct.appendChild(n);w.appendChild(ct)}if(v.pos==='before')e.parentNode.insertBefore(w,e);else e.parentNode.insertBefore(w,e.nextSibling);lastNew=n;return function(){w.remove()}}
return null}

/* ---------- history ---------- */
var stack=[],redoS=[];
function act(a,e,v,opt){opt=opt||{};var bx=boxFor(e),boxed=!!bx,o={a:a,v:v||{}};if(a==='style'&&NARROW&&NARROW.matches&&heroTxt(e))o.m=1;
 if(!boxed){o.p=pathOf(e);o.g=sig(e)}
 if(a==='mvto'){if(isBoxed(opt.T))return null;o.v.to=pathOf(opt.T)}
 if(boxed&&/^(mv|mvto|dup|del|add)$/.test(a))return null;
 var last=stack[stack.length-1];
 if(opt.merge&&last&&last.mk===opt.merge&&last.e===e&&Date.now()-last.t<900){var u2=apply({a:a,v:v,m:o.m},e);if(u2){for(var k in v)last.v[k]=v[k];last.t=Date.now();if(bx)touchBox(bx);else save();refresh();return e}}
 var undo=apply(o,e,opt.T);if(!undo)return null;
 var ent={o:boxed?null:o,v:o.v,e:e,T:opt.T,mk:opt.merge||0,t:Date.now(),bx:bx,undo:undo};
 ent.redo=function(){var u=apply({a:a,v:ent.v,m:o.m},e,ent.T);if(u){ent.undo=u;if(ent.o)ops.push(ent.o)}};
 if(!boxed)ops.push(o);
 stack.push(ent);redoS.length=0;
 if(bx)touchBox(bx);else save();
 var nn=lastNew;lastNew=null;if(a==='dup'||a==='add'){select(nn)}else if(a==='del'&&sel&&(sel===e||e.contains(sel)))select(null);else refresh();
 return nn||e}
function undo(){var ent=stack.pop();if(!ent)return;ent.undo();if(ent.o){var i=ops.lastIndexOf(ent.o);if(i>=0)ops.splice(i,1)}redoS.push(ent);if(ent.bx)touchBox(ent.bx);else save();if(sel&&!sel.isConnected)select(null);else refresh()}
function redo(){var ent=redoS.pop();if(!ent)return;ent.redo();stack.push(ent);if(ent.bx)touchBox(ent.bx);else save();refresh()}

/* ---------- UI ---------- */
var active=false,sel=null,hov=null,ui,bar,crumb,tools,out,hv,hb,hbTag,hMove,hOrd,rz,drop,spacer,toastEl,btns={},popEl=null,editEl=null,editH='',wasSel=false,colIn,bgIn,toastT=0;
var G=[
[['up','level-up','تحديد العنصر الأب','الأب'],['mvb','arrow-up','قبل (أعلى أو يمين)'],['mva','arrow-down','بعد (أسفل أو يسار)'],['dup','clone','نسخ العنصر','نسخ'],['del','trash','حذف العنصر','حذف','dng']],
[['edit','pencil','تحرير النص (أو اضغط مرتين على العنصر)','نص']],
[['fsm','minus','تصغير الخط'],['fbg','plus','تكبير الخط'],['bold','bold','عريض'],['alr','align-right','محاذاة لليمين'],['alc','align-center','توسيط'],['all','align-left','محاذاة لليسار']],
[['col','font','لون النص'],['bgc','paint-brush','لون الخلفية']],
[['wid','arrows-h','عرض العنصر','عرض'],['spc','arrows-v','المسافات','مسافات'],['rad','circle-o','حواف دائرية','حواف'],['rst','eraser','إلغاء تنسيقي على هذا العنصر','تصفير']],
[['lnk','link','تعديل الرابط','رابط'],['img','picture-o','استبدال الصورة','صورة']],
[['add','plus-circle','إضافة عنصر جديد','إضافة']],
[['undo','undo','تراجع'],['redo','repeat','إعادة'],['clr','refresh','مسح كل تعديلات التحرير الحر بهذه الصفحة']]];
function ico(n){var i=el('i','fa fa-'+n);i.setAttribute('aria-hidden','true');return i}
function fb(act,icon,title,label,cls){var b=el('button','fe-b'+(cls?' '+cls:''));b.type='button';b.setAttribute('data-fe',act);b.title=title;b.setAttribute('aria-label',title);b.appendChild(ico(icon));if(label)b.appendChild(document.createTextNode(label));return b}
function toast(m){if(!toastEl)return;toastEl.textContent=m;toastEl.style.display='block';clearTimeout(toastT);toastT=setTimeout(function(){toastEl.style.display='none'},4500)}
function buildUI(){if(ui)return;
var st=el('style');st.textContent=CSS;document.head.appendChild(st);
ui=el('div','fe-ui');ui.setAttribute('dir','rtl');
bar=el('div','fe-bar');crumb=el('div','fe-crumb');tools=el('div','fe-tools');
G.forEach(function(g){var d=el('div','fe-g');g.forEach(function(x){var b=fb(x[0],x[1],x[2],x[3],x[4]);b._t=x[2];btns[x[0]]=b;d.appendChild(b)});tools.appendChild(d)});
colIn=el('input');colIn.type='color';colIn.className='fe-hide';bgIn=el('input');bgIn.type='color';bgIn.className='fe-hide';
toastEl=el('div','fe-toast');bar.appendChild(crumb);bar.appendChild(tools);bar.appendChild(colIn);bar.appendChild(bgIn);bar.appendChild(toastEl);
out=el('div','fe-out');hv=el('div','fe-hov');
hb=el('div','fe-hb');hbTag=el('span','tag');hMove=el('button','fe-hd');hMove.type='button';hMove.title='اسحب لتحريك العنصر بحرية';hMove.appendChild(ico('arrows'));
hOrd=el('button','fe-hd');hOrd.type='button';hOrd.title='اسحب لنقل العنصر لمكان آخر بالصفحة';hOrd.appendChild(ico('exchange'));hOrd.firstChild.style.transform='rotate(90deg)';
hb.appendChild(hbTag);hb.appendChild(hMove);hb.appendChild(hOrd);
rz=el('button','fe-rz');rz.type='button';rz.title='اسحب لتغيير الحجم';
drop=el('div','fe-drop');spacer=el('div','fe-ui fe-sp');
[bar,out,hv,hb,rz,drop].forEach(function(n){ui.appendChild(n)});B.appendChild(ui);B.insertBefore(spacer,B.firstChild);
if(window.ResizeObserver)new ResizeObserver(fit).observe(bar);
bar.addEventListener('click',onBar);
colIn.addEventListener('input',function(){liveCol(colIn,'color')});colIn.addEventListener('change',function(){endCol(colIn,'color')});
bgIn.addEventListener('input',function(){liveCol(bgIn,'background-color')});bgIn.addEventListener('change',function(){endCol(bgIn,'background-color')});
hMove.addEventListener('pointerdown',moveStart);rz.addEventListener('pointerdown',sizeStart);hOrd.addEventListener('pointerdown',ordStart)}
function fit(){if(!spacer||!active)return;spacer.style.height=bar.offsetHeight+'px';place()}

/* ---------- selection ---------- */
function select(e){if(editEl)endEdit();closePop();sel=e||null;refresh();place();if(sel)loop()}
function chain(e){var a=[];while(e&&e!==B){if(e.tagName==='HEADER')break;a.unshift(e);e=e.parentElement}return a}
function hex(c){var m=/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(c||'');if(!m||(m[4]!==undefined&&+m[4]===0))return '#ffffff';return '#'+[1,2,3].map(function(i){return('0'+(+m[i]).toString(16)).slice(-2)}).join('')}
function refresh(){if(!ui)return;var has=!!sel,boxed=has&&isBoxed(unit(sel)),T=has?sel.tagName:'';
crumb.innerHTML='';if(has){var ch=chain(sel);ch.slice(-7).forEach(function(n,i,arr){var b=el('button','fe-cr'+(n===sel?' on':''),nm(n));b.type='button';b.onclick=function(){select(n)};crumb.appendChild(b);if(i<arr.length-1)crumb.appendChild(el('span','sep','›'))});crumb.scrollLeft=-9999;crumb.scrollLeft=0}else{crumb.appendChild(el('span','hint','اضغط على أي عنصر بالصفحة لتحديده، وبعدها حرّكه أو غيّر حجمه وألوانه أو احذفه. «إضافة» تضيف نصاً أو صورة أو فيديو أو زراً جديداً.'))}
var img=has&&imgOf(sel),a=has&&sel.closest('a');
function en(k,v,why){var b=btns[k];if(!b)return;b.disabled=!v;b.title=(!v&&why)?why:b._t}
['up','dup','del','mvb','mva','edit','fsm','fbg','bold','alr','alc','all','col','bgc','wid','spc','rad','rst'].forEach(function(k){en(k,has)});
if(has){var why='هذا العنصر له أزرار ترتيب وحذف خاصة به، تظهر فوقه عند تفعيل التعديل.';['mvb','mva','dup','del'].forEach(function(k){en(k,!boxed,why)});en('up',!!pick(sel.parentElement)&&sel.parentElement!==B)}
en('lnk',!!a,'حدّد رابطاً أو زراً لتعديل وجهته.');en('img',!!img,'حدّد صورة لاستبدالها.');en('add',true);en('undo',stack.length>0);en('redo',redoS.length>0);en('clr',true);
btns.bold.classList.toggle('on',has&&+cs(sel).fontWeight>=600)}
function imgOf(e){return e.tagName==='IMG'?e:(e.querySelector&&e.querySelector('img'))}
var lr='',lastSel=null;
function place(){if(!ui||!active)return;
if(!sel||!sel.isConnected){out.style.display=hb.style.display=rz.style.display='none';return}
var r=sel.getBoundingClientRect(),H=bar.offsetHeight,key=[r.left,r.top,r.width,r.height,H,innerWidth,innerHeight].join();
if(r.width<1&&r.height<1){out.style.display=hb.style.display=rz.style.display='none';return}
if(key===lr&&lastSel===sel)return;lr=key;lastSel=sel;
out.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
hbTag.textContent=nm(sel);hb.style.display='flex';
var hy=Math.max(H+4,Math.min(r.top-34,innerHeight-40)),hx=Math.max(4,Math.min(r.left,innerWidth-150));hb.style.left=hx+'px';hb.style.top=hy+'px';
var rtl=cs(sel).direction==='rtl',rx=rtl?r.left-10:r.right-12,ry=r.bottom-12;rx=Math.max(4,Math.min(innerWidth-26,rx));ry=Math.max(H+4,Math.min(innerHeight-26,ry));rz.style.display='block';rz.style.left=rx+'px';rz.style.top=ry+'px';rz.style.cursor=rtl?'nesw-resize':'nwse-resize'}
var looping=false;function loop(){if(looping)return;looping=true;(function f(){if(!sel||!active){looping=false;return}place();requestAnimationFrame(f)})()}
function hover(e){if(e===hov)return;hov=e;if(!e||e===sel||!e.isConnected){hv.style.display='none';return}var r=e.getBoundingClientRect();hv.style.cssText='display:block;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'}

/* ---------- popovers, dialogs ---------- */
function closePop(){if(popEl){popEl.remove();popEl=null}}
function pop(anchor,fill){var same=popEl&&popEl._a===anchor;closePop();if(same)return;var p=el('div','fe-pop');p._a=anchor;fill(p);ui.appendChild(p);var r=anchor.getBoundingClientRect();p.style.top=(r.bottom+6)+'px';var w=p.offsetWidth;p.style.left=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2))+'px';popEl=p}
function pbtn(label,fn,cls){var b=el('button','fe-b'+(cls?' '+cls:''),label);b.type='button';b.onclick=function(){fn(b)};return b}
function closeM(){var o=document.querySelector('.fe-mo');if(o)o.remove();document.removeEventListener('keydown',escM)}
function escM(e){if(e.key==='Escape')closeM()}
function modal(title,msg,fields,okL,cb,danger){closeM();var ov=el('div','ev-ov fe-ui fe-mo'),f=el('form','ev-box');f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.noValidate=true;ov.setAttribute('dir','rtl');
f.appendChild(el('h4',0,title));if(msg)f.appendChild(el('p','ev-msg',msg));
(fields||[]).forEach(function(F){f.appendChild(el('label',0,F.label));var i;if(F.t==='textarea'){i=el('textarea');i.rows=3}else if(F.t==='select'){i=el('select');F.o.forEach(function(x){var op=el('option',0,x[1]);op.value=x[0];i.appendChild(op)})}else{i=el('input');i.type=F.t||'text';if(F.t==='file')i.accept='image/*'}if(F.v!=null)i.value=F.v;if(F.ph)i.placeholder=F.ph;if(F.t==='url'||F.t==='text'&&F.ltr)i.setAttribute('dir','ltr');F.i=i;f.appendChild(i);if(F.hint)f.appendChild(el('small',0,F.hint))});
var er=el('div','ev-err');f.appendChild(er);var ac=el('div','acts'),s=el('button','ev-btn '+(danger?'dng':'pri'),okL||'حسناً');s.type='submit';ac.appendChild(s);if(okL){var c=el('button','ev-btn','إلغاء');c.type='button';c.onclick=closeM;ac.appendChild(c)}f.appendChild(ac);
f.onsubmit=function(ev){ev.preventDefault();if(!okL||!cb){closeM();return}var vals={};(fields||[]).forEach(function(F){vals[F.k]=F.t==='file'?(F.i.files&&F.i.files[0]):F.i.value});s.disabled=true;cb(vals,closeM,function(m){er.textContent=m||'';s.disabled=false})};
ov.appendChild(f);ov.addEventListener('mousedown',function(e){if(e.target===ov)closeM()});B.appendChild(ov);document.addEventListener('keydown',escM);var first=f.querySelector('input,textarea,select')||s;first.focus()}
function shrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){try{var w=im.naturalWidth||800,h=im.naturalHeight||600,s=Math.min(1,1000/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))}catch(e){cb(null)}};im.src=r.result};r.readAsDataURL(file)}

/* ---------- toolbar actions ---------- */
function stepStyle(prop,d,min,max,mk){var c=px(cs(sel)[prop.replace(/-([a-z])/g,function(_,x){return x.toUpperCase()})]);var n=Math.max(min,Math.min(max,Math.round(c+d)));var v={};v[prop]=n+'px';act('style',sel,v,{merge:mk||prop})}
function alignTo(side){var v={'text-align':side},img=/^(IMG|VIDEO|IFRAME)$/.test(sel.tagName)||sel.style.width||/fe-video|fe-fig/.test(sel.className);if(img){if(cs(sel).display==='inline'||cs(sel).display==='inline-block')v.display='block';v['margin-left']=side==='left'?'0':'auto';v['margin-right']=side==='right'?'0':'auto'}act('style',sel,v)}
function setWidth(p){var v={width:p?p+'%':''};if(/^(IMG|VIDEO)$/.test(sel.tagName))v.height=p?'auto':'';if(p&&cs(sel).display==='inline')v.display='inline-block';act('style',sel,v,{merge:'w'})}
function colorStart(inp,prop){var e=sel;inp._base={e:e,prev:e.style.getPropertyValue(prop),pr:e.style.getPropertyPriority(prop),inh:e.classList.contains('fe-inh'),bg:e.style.getPropertyValue('background-image'),bgp:e.style.getPropertyPriority('background-image'),img:cs(e).backgroundImage!=='none'};inp.value=hex(cs(e)[prop==='color'?'color':'backgroundColor']);inp.click()}
function liveCol(inp,prop){var b=inp._base;if(!b)return;b.e.style.setProperty(prop,inp.value,'important');if(prop==='color')b.e.classList.add('fe-inh');if(prop==='background-color'&&b.img)b.e.style.setProperty('background-image','none','important');place()}
function endCol(inp,prop){var b=inp._base;if(!b)return;inp._base=null;var e=b.e,val=inp.value;
if(b.prev==='')e.style.removeProperty(prop);else e.style.setProperty(prop,b.prev,b.pr);e.classList.toggle('fe-inh',b.inh);
if(b.bg==='')e.style.removeProperty('background-image');else e.style.setProperty('background-image',b.bg,b.bgp);
var v={};v[prop]=val;if(prop==='background-color'&&b.img)v['background-image']='none';act('style',e,v)}
function openLink(){var a=sel.closest('a');if(!a)return;modal('تعديل الرابط','',[{k:'u',label:'وجهة الرابط',t:'url',v:a.getAttribute('href')||'',ph:'https://… أو اسم صفحة مثل news.html',ltr:1},{k:'n',label:'طريقة الفتح',t:'select',o:[['','بنفس الصفحة'],['_blank','بنافذة جديدة']],v:a.getAttribute('target')||''}],'حفظ',function(v,close,fail){if(!safeUrl(v.u,'href')){fail('الرابط غير صالح.');return}var at={href:v.u.trim(),target:v.n||null};if(v.n)at.rel='noopener';close();act('attr',a,at)})}
function replaceImg(){var im=imgOf(sel);if(!im)return;if(im.classList.contains('pg-pick')){modal('استبدال الصورة','هذه الصورة لها نافذة ضبط خاصة: اضغط عليها مرة ثانية وهي محددة لتقصّها أو تستبدلها.',[],null);return}
modal('استبدال الصورة','',[{k:'f',label:'اختر صورة من جهازك',t:'file'}],'استبدال',function(v,close,fail){if(!v.f){fail('اختر صورة أولاً.');return}shrink(v.f,function(u){if(!u){fail('تعذّر فتح الصورة. جرّب JPG أو PNG.');return}close();act('attr',im,{src:u,srcset:null})})})}
function addMenu(btn){pop(btn,function(p){[['h','header','عنوان'],['p','align-right','فقرة نص'],['img','picture-o','صورة'],['video','youtube-play','فيديو'],['btn','hand-pointer-o','زر برابط'],['sec','th-large','قسم كامل'],['hr','minus','خط فاصل'],['sp','arrows-v','مسافة فارغة']].forEach(function(x){var b=pbtn('',function(){closePop();addNew(x[0])});b.className='fe-b wide';b.appendChild(ico(x[1]));b.appendChild(document.createTextNode(' '+x[2]));p.appendChild(b)})})}
function target(t){var ref=sel,pos='after';if(!ref||isBoxed(ref)||ref.tagName==='HEADER'||ref===B){ref=document.querySelector('footer')||kids(B).pop();pos='before'}else if(ref.tagName==='FOOTER')pos='before';if(t==='sec'&&ref!==document.querySelector('footer')){ref=topOf(ref);pos=ref.tagName==='FOOTER'?'before':'after'}return{ref:ref,pos:pos}}
function addNew(t){var tg=target(t);function go(d){var n=act('add',tg.ref,{t:t,d:d||{},pos:tg.pos});if(n&&n.scrollIntoView)n.scrollIntoView({block:'center',behavior:'smooth'});if(n&&(t==='h'||t==='p')){setTimeout(function(){startEdit(n)},350)}}
var where=sel&&tg.ref===sel?'بعد العنصر المحدد.':'قبل التذييل (نهاية الصفحة).';
if(t==='img')modal('إضافة صورة','ستُضاف '+where,[{k:'f',label:'اختر صورة من جهازك',t:'file'},{k:'a',label:'وصف الصورة (اختياري)',t:'text'}],'إضافة',function(v,close,fail){if(!v.f){fail('اختر صورة أولاً.');return}shrink(v.f,function(u){if(!u){fail('تعذّر فتح الصورة. جرّب JPG أو PNG.');return}close();go({src:u,alt:v.a||''})})});
else if(t==='video')modal('إضافة فيديو','ستُضاف '+where,[{k:'u',label:'رابط الفيديو',t:'url',ph:'https://www.youtube.com/watch?v=…',ltr:1,hint:'يدعم يوتيوب وفيميو، أو رابط ملف mp4 مباشر.'}],'إضافة',function(v,close,fail){var m=vidInfo(v.u);if(!m){fail('الرابط غير مدعوم. استعمل رابط يوتيوب أو فيميو أو ملف mp4 يبدأ بـ https.');return}close();go(m)});
else if(t==='btn')modal('إضافة زر','ستُضاف '+where,[{k:'t',label:'كتابة الزر',t:'text',v:'اضغط هنا'},{k:'u',label:'وجهة الزر',t:'url',ph:'https://… أو news.html',ltr:1}],'إضافة',function(v,close,fail){if(v.u&&!safeUrl(v.u,'href')){fail('الرابط غير صالح.');return}close();go({text:v.t||'زر',href:v.u||'#'})});
else go({})}
function startEdit(e){if(!e||!e.isConnected)return;if(e.isContentEditable||e.querySelector('[contenteditable=true]')){toast('هذا النص يُعدَّل مباشرة: اضغط عليه واكتب.');return}
var okc=!/^(IMG|HR|IFRAME|VIDEO|SECTION|FOOTER|TABLE|UL|OL)$/.test(e.tagName)&&[].every.call(e.children,function(c){return INL[c.tagName]||c.tagName==='A'||c.tagName==='IMG'});if(!okc){toast('حدّد النص نفسه (فقرة أو عنوان) ثم اضغط «نص».');return}
editEl=e;editH=e.innerHTML;e.setAttribute('contenteditable','true');e.focus();try{var r=document.createRange();r.selectNodeContents(e);if(!/^(اكتب النص هنا\.|عنوان جديد|عنوان القسم|زر)$/.test(e.textContent.trim()))r.collapse(false);var s=getSelection();s.removeAllRanges();s.addRange(r)}catch(x){}
e.addEventListener('blur',function f(){e.removeEventListener('blur',f);endEdit()})}
function endEdit(){var e=editEl;if(!e)return;editEl=null;e.removeAttribute('contenteditable');var h=san(e.innerHTML);if(h===san(editH)){e.innerHTML=editH;return}e.innerHTML=editH;act('html',e,{h:h})}
function onBar(ev){var b=ev.target.closest('[data-fe]');if(!b||b.disabled)return;var k=b.getAttribute('data-fe');if(k!=='wid'&&k!=='spc'&&k!=='rad'&&k!=='add')closePop();
switch(k){
case 'up':if(sel&&sel.parentElement)select(pick(sel.parentElement)||sel);break;
case 'mvb':act('mv',unit(sel),{d:-1});break;case 'mva':act('mv',unit(sel),{d:1});break;
case 'dup':act('dup',unit(sel),{});break;case 'del':act('del',unit(sel),{});break;
case 'edit':startEdit(sel);break;
case 'fsm':stepStyle('font-size',-2,8,160,'fs');break;case 'fbg':stepStyle('font-size',2,8,160,'fs');break;
case 'bold':act('style',sel,{'font-weight':+cs(sel).fontWeight>=600?'400':'700'});break;
case 'alr':alignTo('right');break;case 'alc':alignTo('center');break;case 'all':alignTo('left');break;
case 'col':colorStart(colIn,'color');break;case 'bgc':colorStart(bgIn,'background-color');break;
case 'wid':pop(b,function(p){var g=el('div','fe-row');[25,33,50,66,75,100].forEach(function(n){g.appendChild(pbtn(n+'%',function(){setWidth(n)}))});g.appendChild(pbtn('تلقائي',function(){setWidth(0)}));p.appendChild(el('div','lab','عرض العنصر (نسبة من المكان الذي هو فيه)'));p.appendChild(g);p.appendChild(el('div','lab','أو اسحب المربع الصغير بزاوية العنصر لتغيير الحجم بحرية.'))});break;
case 'spc':pop(b,function(p){[['مسافة فوق العنصر','margin-top',0],['مسافة تحت العنصر','margin-bottom',0],['حشوة داخل العنصر (عمودية)','padding-top',1],['حشوة داخل العنصر (أفقية)','padding-left',2]].forEach(function(x){var r=el('div','fe-row');r.appendChild(el('span','lab',x[0]));r.appendChild(pbtn('−',function(){spStep(x,-8)}));r.appendChild(pbtn('+',function(){spStep(x,8)}));p.appendChild(r)})});break;
case 'rad':pop(b,function(p){var r=el('div','fe-row');r.appendChild(pbtn('−',function(){stepStyle('border-radius',-8,0,400,'br')}));r.appendChild(pbtn('+',function(){stepStyle('border-radius',8,0,400,'br')}));r.appendChild(pbtn('دائري',function(){act('style',sel,{'border-radius':'50%',overflow:'hidden'})}));r.appendChild(pbtn('حاد',function(){act('style',sel,{'border-radius':'0'})}));p.appendChild(el('div','lab','استدارة حواف العنصر'));p.appendChild(r)});break;
case 'rst':act('style',sel,{translate:'',width:'','min-height':'',height:'','margin-top':'','margin-bottom':'','margin-left':'','margin-right':'','padding-top':'','padding-bottom':'','padding-left':'','padding-right':'',color:'','background-color':'','font-size':'','font-weight':'','text-align':'','border-radius':'',overflow:'','background-image':'',display:''});break;
case 'lnk':openLink();break;case 'img':replaceImg();break;
case 'add':addMenu(b);break;
case 'undo':undo();break;case 'redo':redo();break;
case 'clr':modal('مسح تعديلات التحرير الحر','يُمسح كل ما حرّكته أو غيّرته أو أضفته بأدوات هذا الشريط في هذه الصفحة وتعود كما كانت. تعديلات النصوص والصور الأخرى تبقى.',[],'مسح',function(v,close){delete db.pages[PAGE];try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}location.reload()},1);break}}
function spStep(x,d){var p=x[1],cur=px(cs(sel)[p.replace(/-([a-z])/g,function(_,c){return c.toUpperCase()})]),n=Math.max(0,Math.min(400,Math.round(cur+d))),v={};if(x[2]===1){v['padding-top']=n+'px';v['padding-bottom']=n+'px'}else if(x[2]===2){v['padding-left']=n+'px';v['padding-right']=n+'px'}else v[p]=n+'px';act('style',sel,v,{merge:'sp'+p})}

/* ---------- dragging ---------- */
function dragStart(ev,mv,end){ev.preventDefault();ev.stopPropagation();var sx=ev.clientX,sy=ev.clientY;ui.classList.add('fe-pass');
function m(e){mv(e.clientX-sx,e.clientY-sy,e)}
function u(e){window.removeEventListener('pointermove',m);window.removeEventListener('pointerup',u);window.removeEventListener('pointercancel',u);ui.classList.remove('fe-pass');end(e.clientX-sx,e.clientY-sy,e,e.type==='pointercancel')}
window.addEventListener('pointermove',m);window.addEventListener('pointerup',u);window.addEventListener('pointercancel',u)}
function parseT(s){var m=String(s||'').match(/-?[\d.]+/g)||[];return[parseFloat(m[0])||0,parseFloat(m[1])||0]}
var cg,cbd,cgT=0;
function cgShow(e){if(!cg){cg=el('div','fe-cg');cbd=el('div','fe-cb');ui.appendChild(cg);ui.appendChild(cbd)}var r=e.getBoundingClientRect(),pc=document.documentElement.clientWidth/2,d=r.left+r.width/2-pc,ok=Math.abs(d)<1.5;cg.style.left=pc+'px';cg.style.display='block';cg.classList.toggle('ok',ok);cbd.classList.toggle('ok',ok);cbd.style.top=(bar.offsetHeight+10)+'px';cbd.style.display='block';cbd.textContent=ok?'في وسط الصفحة تماماً':'يبعد عن الوسط '+Math.round(Math.abs(d))+' بكسل إلى '+(d>0?'اليمين':'اليسار');return d}
function cgHide(){if(cg){cg.style.display='none';cbd.style.display='none'}}
function moveStart(ev){if(!sel)return;var adj=0,e=sel,f=heroF(sel),prev=e.style.getPropertyValue('translate'),pp=e.style.getPropertyPriority('translate'),b=parseT(prev||cs(e).translate);
dragStart(ev,function(dx,dy,m){dx/=f;dy/=f;adj=0;e.style.setProperty('translate',(b[0]+dx)+'px '+(b[1]+dy)+'px','important');var d=cgShow(e);if(!m.altKey&&Math.abs(d)<=8&&Math.abs(d)>=1.5){adj=-d/f;e.style.setProperty('translate',(b[0]+dx+adj)+'px '+(b[1]+dy)+'px','important');cgShow(e)}place()},function(dx,dy,_,cancel){dx/=f;dy/=f;cgHide();if(prev==='')e.style.removeProperty('translate');else e.style.setProperty('translate',prev,pp);if(cancel||(Math.abs(dx)<2&&Math.abs(dy)<2))return;act('style',e,{translate:Math.round(b[0]+dx+adj)+'px '+Math.round(b[1]+dy)+'px'})})}
function sizeStart(ev){if(!sel)return;var e=sel,r=e.getBoundingClientRect(),pw=(e.parentElement&&e.parentElement.clientWidth)||r.width||1,rtl=cs(e).direction==='rtl',media=/^(IMG|VIDEO|IFRAME)$/.test(e.tagName),w0=r.width,h0=r.height,keep={};['width','min-height','height','display'].forEach(function(k){keep[k]=[e.style.getPropertyValue(k),e.style.getPropertyPriority(k)]});
var inl=cs(e).display==='inline';
function calc(dx,dy){var nw=Math.max(30,w0+(rtl?-dx:dx)),v={width:(Math.round(Math.min(100,nw/pw*100)*10)/10)+'%'};if(media)v.height='auto';else if(Math.abs(dy)>3)v['min-height']=Math.max(20,Math.round(h0+dy))+'px';if(inl)v.display='inline-block';return v}
dragStart(ev,function(dx,dy){var v=calc(dx,dy);Object.keys(v).forEach(function(k){e.style.setProperty(k,v[k],'important')});place()},function(dx,dy,_,cancel){Object.keys(keep).forEach(function(k){if(keep[k][0]==='')e.style.removeProperty(k);else e.style.setProperty(k,keep[k][0],keep[k][1])});if(cancel||(Math.abs(dx)<2&&Math.abs(dy)<2))return;act('style',e,calc(dx,dy))})}
function ordStart(ev){if(!sel)return;var e=unit(sel);if(isBoxed(e)){toast('هذا العنصر يُرتَّب بأزرار الأسهم التي تظهر فوقه.');return}var T=null,pos='after';
dragStart(ev,function(dx,dy,m){var t=pick(document.elementFromPoint(m.clientX,m.clientY));while(t&&isBoxed(t))t=pick(t.parentElement);if(t){var sm=null;for(var x=t;x&&x!==B;x=x.parentElement){if(x.parentElement===e.parentElement){sm=x;break}}t=sm||unit(t)}if(!t||t===e||e.contains(t)){T=null;drop.style.display='none';return}
 var r=t.getBoundingClientRect(),par=t.parentElement,ps=par?cs(par):null,hz=ps&&((/flex/.test(ps.display)&&/^row/.test(ps.flexDirection))||/(^|\s)row(\s|$)/.test(par.className)||ps.display==='grid'),rtl=cs(t).direction==='rtl';
 if(hz){var mid=r.left+r.width/2,bf=rtl?m.clientX>mid:m.clientX<mid;pos=bf?'before':'after';var edge=(bf===rtl)?r.right:r.left;drop.style.cssText='display:block;left:'+(edge-2)+'px;top:'+r.top+'px;width:4px;height:'+r.height+'px'}
 else{var bf2=m.clientY<r.top+r.height/2;pos=bf2?'before':'after';drop.style.cssText='display:block;left:'+r.left+'px;top:'+((bf2?r.top:r.bottom)-2)+'px;width:'+r.width+'px;height:4px'}T=t},
 function(dx,dy,_,cancel){drop.style.display='none';if(cancel||!T)return;act('mvto',e,{pos:pos},{T:T})})}

/* ---------- events ---------- */
function inUI(t){return !!(t.closest&&t.closest('.fe-ui,.ev-ov,.pg-ov,.pg-bar'))}
window.addEventListener('mousedown',function(e){if(!active||inUI(e.target))return;closePop();var p=pick(e.target);wasSel=(p&&p===sel);if(p!==sel){if(editEl&&editEl!==p)endEdit();select(p)}},true);
window.addEventListener('click',function(e){if(!active||inUI(e.target))return;var t=e.target;var im=t.closest&&t.closest('img.pg-pick');if(im){if(wasSel&&sel===im){return}e.preventDefault();e.stopImmediatePropagation();return}
var a=t.closest&&t.closest('a');if(a&&!a.closest('.navbar,#lang-bar,.pg-bar,.ev-ov,.pg-ov,.ev-bar,.fe-ui'))e.preventDefault()},true);
window.addEventListener('dblclick',function(e){if(!active||inUI(e.target)||!sel)return;if(!sel.isContentEditable&&!(e.target.closest&&e.target.closest('img')))startEdit(sel)},true);
window.addEventListener('mousemove',function(e){if(!active||ui.classList.contains('fe-pass'))return;hover(inUI(e.target)?null:pick(e.target))});
window.addEventListener('keydown',function(e){if(!active)return;var t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
if((e.ctrlKey||e.metaKey)&&!typing&&(e.key==='z'||e.key==='Z')){e.preventDefault();e.shiftKey?redo():undo();return}
if((e.ctrlKey||e.metaKey)&&!typing&&(e.key==='y'||e.key==='Y')){e.preventDefault();redo();return}
if(typing||document.querySelector('.fe-mo,.pg-ov'))return;
if(e.key==='Escape'){select(null);return}
if(!sel)return;
if(e.key==='Delete'&&!isBoxed(unit(sel))){e.preventDefault();act('del',unit(sel),{});return}
if(e.altKey&&/^Arrow/.test(e.key)){e.preventDefault();var s=e.shiftKey?10:1,b=parseT(cs(sel).translate),dx=e.key==='ArrowLeft'?-s:e.key==='ArrowRight'?s:0,dy=e.key==='ArrowUp'?-s:e.key==='ArrowDown'?s:0;act('style',sel,{translate:(b[0]+dx)+'px '+(b[1]+dy)+'px'},{merge:'nudge'});cgShow(sel);clearTimeout(cgT);cgT=setTimeout(cgHide,1400)}});
window.addEventListener('scroll',function(){closePop()},true);
window.addEventListener('resize',function(){lr='';fit()});

/* ---------- on / off with the page's edit mode ---------- */
function setActive(on){if(on===active)return;active=on;B.classList.toggle('fe-on',on);if(window.jQuery){try{window.jQuery('.carousel').carousel(on?'pause':'cycle')}catch(x){}}if(on){buildUI();ui.style.display='block';spacer.style.display='block';calcBoxes();refresh();fit()}else{if(editEl)endEdit();closePop();closeM();select(null);hover(null);if(ui){ui.style.display='none';spacer.style.display='none'}}}
function watch(){var f=function(){setActive(B.classList.contains('pg-editing'))};new MutationObserver(f).observe(B,{attributes:true,attributeFilter:['class']});f()}
function go(){calcBoxes();var bad=0;ops.forEach(function(o){var ok=false;try{var e=byPath(o.p);if(e&&(!o.g||sig(e)===o.g)){var T=o.a==='mvto'?byPath(o.v.to):null;ok=!!apply(o,e,T)}}catch(x){}if(!ok)bad++});lastNew=null;window.__feBad=bad;if(bad&&active)toast('تعذّر تطبيق '+bad+' من التعديلات القديمة لأن الصفحة تغيّرت.');watch()}
if(document.readyState==='complete')setTimeout(go,30);else window.addEventListener('load',function(){setTimeout(go,30)});

var CSS='.fe-ui{font-family:inherit}.fe-hide{position:absolute;opacity:0;pointer-events:none;width:1px;height:1px}'
+'.fe-bar{position:fixed;top:0;left:0;right:0;z-index:1960;background:#fff;border-bottom:2px solid var(--gold,#cbb58b);box-shadow:0 4px 18px rgba(0,0,0,.2);color:#1b2238;font-size:14px;line-height:1.4}'
+'.fe-crumb{display:flex;align-items:center;gap:4px;padding:6px 10px 0;overflow-x:auto;white-space:nowrap;font-size:12.5px;min-height:30px}.fe-crumb .hint{color:#6b6250}.fe-crumb .sep{color:#aaa}'
+'.fe-cr{border:0;background:#f3eee2;border-radius:10px;padding:1px 9px;font:inherit;cursor:pointer;color:#1b2238}.fe-cr.on{background:#1b2238;color:var(--gold,#cbb58b)}'
+'.fe-tools{display:flex;flex-wrap:wrap;gap:6px 4px;padding:6px 10px 8px;align-items:center}.fe-g{display:flex;gap:3px;padding-inline-end:8px;margin-inline-end:2px;border-inline-end:1px solid #e6dfd0}.fe-g:last-child{border:0}'
+'.fe-b{min-width:34px;height:34px;border:1px solid #d8cfba;background:#fff;border-radius:8px;cursor:pointer;font:inherit;font-size:13px;color:#1b2238;padding:0 9px;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}.fe-b:hover:not(:disabled){background:rgba(203,181,139,.28)}.fe-b:disabled{opacity:.33;cursor:not-allowed}.fe-b.on{background:#1b2238;color:var(--gold,#cbb58b);border-color:#1b2238}.fe-b.dng{color:#b3261e;border-color:#e3b3af}.fe-b.wide{width:100%;justify-content:flex-start}'
+'.fe-toast{display:none;position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:8px;background:#1b2238;color:#fff;padding:7px 16px;border-radius:10px;font-size:13px;max-width:92vw;box-shadow:0 6px 20px rgba(0,0,0,.3)}'
+'.fe-out{position:fixed;z-index:1940;pointer-events:none;border:2px solid var(--gold,#cbb58b);box-shadow:0 0 0 1px rgba(27,34,56,.55);display:none}.fe-hov{position:fixed;z-index:1939;pointer-events:none;border:1px dashed #1b2238;display:none}'
+'.fe-hb{position:fixed;z-index:1945;display:none;align-items:center;gap:4px}.fe-hb .tag{background:#1b2238;color:var(--gold,#cbb58b);font-size:12px;padding:3px 10px;border-radius:12px;pointer-events:none}'
+'.fe-hd{width:30px;height:30px;border-radius:50%;background:var(--gold,#cbb58b);color:#1b2238;border:2px solid #1b2238;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;padding:0;font-size:14px}'
+'.fe-rz{position:fixed;z-index:1945;width:22px;height:22px;border-radius:6px;background:var(--gold,#cbb58b);border:2px solid #1b2238;touch-action:none;display:none;padding:0}'
+'.fe-drop{position:fixed;z-index:1950;background:#d32f2f;pointer-events:none;display:none;border-radius:2px}.fe-pass .fe-hb,.fe-pass .fe-rz{pointer-events:none}'
+'.fe-pop{position:fixed;z-index:1970;background:#fff;border:1px solid var(--gold,#cbb58b);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:10px;display:flex;flex-direction:column;gap:7px;min-width:190px;max-width:92vw;color:#1b2238}.fe-pop .lab{font-size:12.5px;color:#6b6250}.fe-pop .fe-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.fe-pop .fe-row .lab{flex:1}'
+'body.fe-on .fe-video iframe,body.fe-on .fe-video video{pointer-events:none}body.fe-on .fe-space{outline:1px dashed var(--gold,#cbb58b);background:rgba(203,181,139,.1)}'
+'.fe-inh,.fe-inh *{color:inherit !important}.fe-fig{margin:14px 0}.fe-fig img{display:block;max-width:100%;height:auto;margin:0 auto}'
+'.fe-btn{display:inline-block;background:var(--gold,#cbb58b);color:#1b2238 !important;padding:10px 28px;border-radius:30px;font-weight:700;text-decoration:none;border:0;margin:8px 0}.fe-btn:hover{filter:brightness(.95)}'
+'.fe-video{position:relative;padding-top:56.25%;margin:14px 0;background:#000}.fe-video iframe,.fe-video video{position:absolute;inset:0;width:100%;height:100%;border:0}'
+'.fe-hr{border:0;border-top:2px solid var(--gold,#cbb58b);margin:24px 0}.fe-sec{padding:50px 0}'
+'.fe-cg{position:fixed;top:0;bottom:0;width:0;border-left:2px dashed #d32f2f;z-index:1955;pointer-events:none;display:none}.fe-cg.ok{border-left:2px solid #1e9e4a}.fe-cb{position:fixed;left:50%;transform:translateX(-50%);z-index:1956;pointer-events:none;display:none;background:#1b2238;color:#fff;padding:5px 14px;border-radius:12px;font-size:13px;box-shadow:0 4px 14px rgba(0,0,0,.3)}.fe-cb.ok{background:#1e9e4a}'
+'@media(max-width:900px){.fe-tools{flex-wrap:nowrap;overflow-x:auto}.fe-g{flex:0 0 auto}}';
/* crossing the tablet/desktop breakpoint: reload once so hero text offsets are applied or dropped correctly */
if(NARROW&&NARROW.addEventListener)NARROW.addEventListener('change',function(){if(!active&&document.querySelector('.slider_img'))setTimeout(function(){if(!active)location.reload()},300)});
})();
