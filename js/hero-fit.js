/* scales the hero text block with the hero on large screens (see dept.css) */
(function(){
var h=document.querySelector('.slider_img');if(!h)return;
function fit(){var s=1;if(window.innerWidth>=992){var hh=h.getBoundingClientRect().height;if(hh>50)s=Math.max(.55,Math.min(1.4,hh/816))}
h.style.setProperty('--hs',s.toFixed(3))}
fit();window.addEventListener('resize',fit);window.addEventListener('load',fit);
if(window.ResizeObserver)try{new ResizeObserver(fit).observe(h)}catch(e){}
})();
