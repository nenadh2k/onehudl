/* Legal pages · "On this page": highlights the section in view and scrolls smoothly on click. */
(function(){
  function init(){
    var nav=document.querySelector('[aria-label="On this page"] nav');if(!nav||nav.__toc)return false;nav.__toc=1;
    var links=[].slice.call(nav.querySelectorAll('a[href^="#"]')),map=[];
    links.forEach(function(a){var id=decodeURIComponent(a.getAttribute('href').slice(1)),el=id&&document.getElementById(id);if(el)map.push({a:a,el:el});
      a.addEventListener('click',function(e){if(!el)return;e.preventDefault();var y=el.getBoundingClientRect().top+scrollY-96;scrollTo({top:y,behavior:'smooth'});set(a);history.replaceState(null,'','#'+id)})});
    function set(a){links.forEach(function(l){if(l===a)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})}
    var raf=0;function spy(){raf=0;var cur=null;for(var i=0;i<map.length;i++){if(map[i].el.getBoundingClientRect().top-120<=0)cur=map[i];else break}
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)cur=map[map.length-1];set(cur?cur.a:null)}
    addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(spy)},{passive:true});spy();return true;
  }
  var n=0;(function tick(){if(!init()&&n++<40)setTimeout(tick,250)})();
})();
