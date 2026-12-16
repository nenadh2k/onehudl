/* Contact · "What happens next" reply card: animated four-scene sequence (message -> slots -> booked), loops while on screen.
   Ported 1:1 from the original site; mounts into [data-nxs-host]. */
(function replyStory(){
  /* Contact "What happens next" illustration, rebuilt as one compact story (half the old height). Owns the card: the older reply
     layers stay in the DOM but are hidden. Scenes, one at a time: Sylvia's photo -> the chat -> screen clears -> booking, step by step
     (day, time, confirm) -> booked, with a burst. Loops while on screen. */
  var Q='';
  var R='[data-nxs-host]',S=R+' .nxs-stage',L=':where(:root:not(:has([data-theme="dark"]))) ',K=':where(:root:has([data-theme="dark"])) ';
  var E='cubic-bezier(.22,1,.36,1)',B='cubic-bezier(.34,1.45,.64,1)';
  var css=
    R+'{position:relative !important;height:244px !important;min-height:0 !important;padding:0 !important;border-radius:24px !important;overflow:hidden !important;animation:none !important;transform:none !important}'+
    L+R+'{background:#ffffff !important;box-shadow:inset 0 0 0 1px rgba(16,22,40,.07),0 40px 80px -42px rgba(16,22,40,.32) !important}'+
    K+R+'{background:#12151c !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 40px 80px -40px rgba(0,0,0,.7) !important}'+
    R+' > :not(.nxs-stage){display:none !important}'+
    S+'{position:absolute;inset:0;font-size:14px;line-height:1.4;--ink:#101628;--sub:#5b6372;--line:rgba(16,22,40,.08);--soft:#f2f4f9;--acc:#2B4FD8;--acct:#2B4FD8;--tile:#ffffff;--tilei:#101628}'+
    K+S+'{--ink:#f2f2f5;--sub:#9aa3b2;--line:rgba(255,255,255,.08);--soft:rgba(255,255,255,.06);--acc:#2B4FD8;--acct:#8EA6FF;--tile:rgba(255,255,255,.08);--tilei:#f2f2f5}'+
    S+' .nxs-sc{position:absolute;inset:0;box-sizing:border-box;padding:22px;display:flex;flex-direction:column;opacity:0;visibility:hidden;transform:translateY(12px) scale(.98);transition:opacity .45s '+E+',transform .6s '+E+',visibility 0s linear .6s}'+
    S+' .nxs-sc.on{opacity:1;visibility:visible;transform:none;transition:opacity .6s '+E+' .2s,transform .8s '+E+' .2s,visibility 0s}'+
    S+' .nxs-sc.gone{transform:translateY(-10px) scale(.98)}'+
    S+' .ms{font-family:"Material Symbols Rounded";font-weight:400;font-style:normal;line-height:1;font-feature-settings:"liga";-webkit-font-feature-settings:"liga"}'+
    S+' .nxs-up{opacity:0;transform:translateY(8px);transition:opacity .5s '+E+',transform .6s '+E+'}'+
    S+' .on .nxs-up{opacity:1;transform:none}'+
    /* A · photo */
    S+' .nxs-a{align-items:center;justify-content:center;text-align:center;gap:3px}'+
    S+' .nxs-ph{position:relative;width:84px;height:84px;margin-bottom:12px}'+
    S+' .nxs-ph img{position:relative;z-index:1;display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;transform:scale(.55);opacity:0;transition:transform .9s '+B+' .2s,opacity .4s ease .2s}'+
    S+' .on .nxs-ph img{transform:none;opacity:1}'+
    S+' .nxs-rp{position:absolute;inset:0;border-radius:50%;border:1.5px solid var(--acct);opacity:0}'+
    S+' .on .nxs-rp{animation:nxsRip 2.4s ease-out .7s infinite}'+S+' .on .nxs-rp + .nxs-rp{animation-delay:1.5s}'+
    S+' .nxs-dot{position:absolute;z-index:2;right:3px;bottom:3px;width:16px;height:16px;border-radius:50%;background:#2fbf71;transform:scale(0);transition:transform .5s '+B+' 1s}'+
    L+S+' .nxs-dot{box-shadow:0 0 0 3px #ffffff}'+K+S+' .nxs-dot{box-shadow:0 0 0 3px #12151c}'+
    S+' .on .nxs-dot{transform:none}'+
    S+' .nxs-a strong{font-family:var(--font-head);font-size:18px;font-weight:500;letter-spacing:-.01em;color:var(--ink);transition-delay:.55s}'+
    S+' .nxs-a span.nxs-up{font-size:13px;color:var(--sub);transition-delay:.7s}'+
    /* B · chat */
    S+' .nxs-hd{display:flex;align-items:center;gap:10px}'+
    S+' .nxs-hd img{width:32px;height:32px;border-radius:50%;object-fit:cover;flex:none}'+
    S+' .nxs-hd strong{display:block;font-size:14px;font-weight:600;color:var(--ink);line-height:1.2}'+
    S+' .nxs-st{display:grid;font-size:12px;line-height:16px}'+S+' .nxs-st > span{grid-area:1/1;transition:opacity .3s ease}'+
    S+' .nxs-st > span:first-child{color:var(--acct)}'+S+' .nxs-st > span:last-child{color:var(--sub);opacity:0}'+
    S+' .nxs-b.typed .nxs-st > span:first-child{opacity:0}'+S+' .nxs-b.typed .nxs-st > span:last-child{opacity:1}'+
    S+' .nxs-bl,'+S+' .nxs-br{position:relative}'+S+' .nxs-bl{margin-top:14px}'+S+' .nxs-br{margin-top:10px;display:flex;flex-direction:column;align-items:flex-end}'+
    S+' .nxs-ty{position:absolute;top:0;display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 13px;opacity:0;transform:scale(.8);transition:opacity .25s ease,transform .35s '+B+'}'+
    S+' .nxs-bl .nxs-ty{left:0;border-radius:16px 16px 16px 4px;background:var(--soft);transform-origin:0 100%}'+
    S+' .nxs-br .nxs-ty{right:0;border-radius:16px 16px 4px 16px;background:var(--acc);transform-origin:100% 100%}'+
    S+' .nxs-ty i{width:6px;height:6px;border-radius:50%;background:var(--sub);animation:nxsDot 1s ease-in-out infinite}'+S+' .nxs-br .nxs-ty i{background:rgba(255,255,255,.85)}'+
    S+' .nxs-ty i:nth-child(2){animation-delay:.15s}'+S+' .nxs-ty i:nth-child(3){animation-delay:.3s}'+
    S+' .nxs-b.t1:not(.m1) .nxs-bl .nxs-ty,'+S+' .nxs-b.t2:not(.m2) .nxs-br .nxs-ty{opacity:1;transform:none}'+
    S+' .nxs-msg,'+S+' .nxs-me{opacity:0;transform:scale(.92);transition:opacity .3s ease,transform .5s '+B+'}'+
    S+' .nxs-msg{width:fit-content;max-width:90%;box-sizing:border-box;padding:11px 14px;border-radius:16px 16px 16px 4px;background:var(--soft);color:var(--ink);transform-origin:0 100%}'+
    S+' .nxs-me{width:fit-content;padding:10px 14px;border-radius:16px 16px 4px 16px;background:var(--acc);color:#ffffff;transform-origin:100% 100%}'+
    S+' .nxs-b.m1 .nxs-msg,'+S+' .nxs-b.m2 .nxs-me{opacity:1;transform:none}'+
    S+' .nxs-msg i,'+S+' .nxs-me i{font-style:normal;opacity:0;filter:blur(3px);transition:opacity .35s ease,filter .35s ease;transition-delay:calc(var(--w) * 45ms)}'+
    S+' .nxs-b.m1 .nxs-msg i,'+S+' .nxs-b.m2 .nxs-me i{opacity:1;filter:none}'+
    S+' .nxs-seen{display:inline-flex;align-items:center;gap:3px;margin-top:5px;padding-right:2px;font-size:11px;color:var(--sub);opacity:0;transition:opacity .3s ease}'+
    S+' .nxs-seen .ms{font-size:14px;color:var(--acct);transform:scale(0);transition:transform .4s '+B+' .1s}'+
    S+' .nxs-b.m3 .nxs-seen{opacity:1}'+S+' .nxs-b.m3 .nxs-seen .ms{transform:none}'+
    /* C · booking, step by step */
    S+' .nxs-ct{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}'+
    S+' .nxs-ct strong{display:block;font-size:14px;font-weight:600;color:var(--ink);line-height:1.2}'+S+' .nxs-ct small{display:block;margin-top:2px;font-size:12px;color:var(--sub)}'+
    S+' .nxs-pg{display:flex;gap:4px;padding-top:6px}'+S+' .nxs-pg i{position:relative;width:22px;height:4px;border-radius:4px;background:var(--line);overflow:hidden}'+
    S+' .nxs-pg i::after{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--acc);transform:scaleX(0);transform-origin:0 50%;transition:transform .6s '+E+'}'+
    S+' .nxs-c.s1 .nxs-pg i:nth-child(1)::after,'+S+' .nxs-c.s2 .nxs-pg i:nth-child(-n+2)::after,'+S+' .nxs-c.s3 .nxs-pg i::after{transform:none}'+
    S+' .nxs-body{position:relative;flex:1;margin-top:14px}'+
    S+' .nxs-step{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;opacity:0;transform:translateX(28px);transition:opacity .4s ease,transform .6s '+E+'}'+
    S+' .nxs-c.s1 .nxs-st1,'+S+' .nxs-c.s2 .nxs-st2,'+S+' .nxs-c.s3 .nxs-st3{opacity:1;transform:none;transition-delay:.12s}'+
    S+' .nxs-c.s2 .nxs-st1,'+S+' .nxs-c.s3 .nxs-st1,'+S+' .nxs-c.s3 .nxs-st2{transform:translateX(-28px)}'+
    S+' .nxs-lb{font-size:12px;font-weight:600;color:var(--sub)}'+
    S+' .nxs-grid{position:relative;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:8px}'+
    S+' .nxs-tl{position:relative;z-index:1;height:58px;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11.5px;font-weight:500;color:var(--sub);box-shadow:inset 0 0 0 1px var(--line);transition:color .3s ease}'+
    S+' .nxs-tl b{font-size:18px;font-weight:600;letter-spacing:-.02em;color:var(--ink);line-height:1;transition:color .3s ease}'+
    S+' .nxs-grid.tm .nxs-tl{height:46px;flex-direction:row;gap:4px;font-size:11.5px}'+S+' .nxs-grid.tm .nxs-tl b{font-size:16px}'+
    S+' .nxs-tl.sel{color:rgba(255,255,255,.78)}'+S+' .nxs-tl.sel b{color:#ffffff}'+
    S+' .nxs-hl{position:absolute;z-index:0;left:0;top:0;height:100%;width:calc((100% - (var(--n) - 1) * 8px) / var(--n));border-radius:12px;background:var(--acc);box-shadow:0 12px 24px -12px rgba(43,79,216,.85);opacity:0;transform:translateX(calc(var(--i,0) * (100% + 8px))) scale(var(--sc,1));transition:transform .75s '+B+',opacity .3s ease}'+
    S+' .nxs-hl.on{opacity:1}'+S+' .nxs-hl.press{--sc:.9;transition:transform .14s ease,opacity .3s ease}'+
    S+' .nxs-sum{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:14px;background:var(--soft)}'+
    S+' .nxs-cal{width:40px;height:44px;flex:none;border-radius:10px;overflow:hidden;display:flex;flex-direction:column;background:var(--tile);box-shadow:inset 0 0 0 1px var(--line)}'+
    S+' .nxs-cal span{height:14px;display:flex;align-items:center;justify-content:center;background:var(--acc);color:#ffffff;font-size:9.5px;font-weight:600}'+
    S+' .nxs-cal b{flex:1;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:600;color:var(--tilei)}'+
    S+' .nxs-sum strong{display:block;font-size:13px;font-weight:600;color:var(--ink)}'+S+' .nxs-sum small{display:block;margin-top:2px;font-size:12px;color:var(--sub)}'+
    S+' .nxs-btn{position:relative;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--acc);color:#ffffff;font-size:13px;font-weight:600;box-shadow:0 12px 24px -14px rgba(43,79,216,.9);transition:transform .14s ease,background-color .3s ease}'+
    S+' .nxs-btn > span{grid-area:1/1;display:inline-flex;align-items:center;gap:8px;transition:opacity .25s ease,transform .35s '+E+'}'+
    S+' .nxs-btn > span:nth-child(n+2){opacity:0;transform:translateY(6px)}'+
    S+' .nxs-btn.press{transform:scale(.97)}'+
    S+' .nxs-btn.load > span:first-child,'+S+' .nxs-btn.ok > span:first-child{opacity:0;transform:translateY(-6px)}'+
    S+' .nxs-btn.load:not(.ok) > span:nth-child(2){opacity:1;transform:none}'+S+' .nxs-btn.ok > span:nth-child(3){opacity:1;transform:none}'+
    S+' .nxs-spin{width:14px;height:14px;border-radius:50%;border:2px solid rgba(255,255,255,.35);border-top-color:#ffffff;animation:nxsSpin .7s linear infinite}'+
    S+' .nxs-btn .ms{font-size:18px;font-variation-settings:"FILL" 1}'+
    /* D · booked */
    S+' .nxs-d{align-items:center;justify-content:center;text-align:center;gap:4px}'+
    S+' .nxs-ok{position:relative;width:60px;height:60px;margin-bottom:12px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--acc);box-shadow:0 16px 30px -12px rgba(43,79,216,.8);transform:scale(0);transition:transform .7s '+B+' .25s}'+
    S+' .on .nxs-ok{transform:none}'+
    S+' .nxs-ok .ms{position:relative;z-index:1;font-size:34px;color:#ffffff;font-variation-settings:"wght" 600;clip-path:inset(0 100% 0 0);transition:clip-path .45s ease .75s}'+
    S+' .on .nxs-ok .ms{clip-path:inset(0 0 0 0)}'+
    S+' .nxs-bu{position:absolute;inset:-4px;border-radius:50%;border:2px solid var(--acc);opacity:0}'+
    S+' .on .nxs-bu{animation:nxsBurst 1s ease-out .6s both}'+S+' .on .nxs-bu + .nxs-bu{animation-delay:.8s}'+
    S+' .nxs-sp{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;opacity:0}'+
    S+' .on .nxs-sp{animation:nxsSpark .9s '+E+' .65s both}'+
    S+' .nxs-d strong{font-family:var(--font-head);font-size:22px;font-weight:500;letter-spacing:-.02em;color:var(--ink);transition-delay:.85s}'+
    S+' .nxs-d > span.nxs-up{font-size:13px;color:var(--sub);font-variant-numeric:tabular-nums;transition-delay:1s}'+
    S+' .nxs-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:12px}'+
    S+' .nxs-chips span{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px 0 8px;border-radius:1000px;font-size:11.5px;font-weight:600;color:var(--ink);background:var(--soft)}'+
    S+' .nxs-chips .ms{font-size:15px;color:var(--acct);font-variation-settings:"FILL" 1}'+
    S+' .on .nxs-chips span:nth-child(1){transition-delay:1.2s}'+S+' .on .nxs-chips span:nth-child(2){transition-delay:1.35s}'+S+' .on .nxs-chips span:nth-child(3){transition-delay:1.5s}'+
    S+' .nxs-ok .ms,'+S+' .nxs-btn .ms{--oh-accent:#ffffff !important;color:#ffffff !important;-webkit-text-fill-color:#ffffff !important}'+
    S+' .nxs-seen .ms,'+S+' .nxs-chips .ms{--oh-accent:var(--acct) !important;color:var(--acct) !important;-webkit-text-fill-color:var(--acct) !important}'+
    '@keyframes nxsRip{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.75);opacity:0}}'+
    '@keyframes nxsDot{0%,100%{transform:translateY(0);opacity:.45}50%{transform:translateY(-3px);opacity:1}}'+
    '@keyframes nxsSpin{to{transform:rotate(360deg)}}'+
    '@keyframes nxsBurst{0%{transform:scale(.85);opacity:.7}100%{transform:scale(1.9);opacity:0}}'+
    '@keyframes nxsSpark{0%{transform:rotate(var(--a)) translateY(-26px) scale(0);opacity:1}55%{opacity:1}100%{transform:rotate(var(--a)) translateY(-54px) scale(1);opacity:0}}'+
    '@media (prefers-reduced-motion:reduce){'+S+' *{transition:none !important;animation:none !important}}';
  var st=document.createElement('style');st.setAttribute('data-sp','replystory');st.textContent=css;document.head.appendChild(st);
  function words(s){return s.split(' ').map(function(w,i){return '<i style="--w:'+i+'">'+w+'</i>'}).join(' ')}
  function tiles(a){return a.map(function(x){return '<span class="nxs-tl">'+x[0]+'<b>'+x[1]+'</b></span>'}).join('')}
  var SP=['#2B4FD8','oklch(72% .15 58)','oklch(66% .12 165)'];
  var sparks='';for(var k=0;k<8;k++)sparks+='<i class="nxs-sp" style="--a:'+(k*45+22)+'deg;background:'+SP[k%3]+'"></i>';
  var HTML=
    '<div class="nxs-sc nxs-a"><span class="nxs-ph"><i class="nxs-rp"></i><i class="nxs-rp"></i><img src="assets/img/1187db49fc5cd8324e44cbf787690aa1.jpg" alt=""><i class="nxs-dot"></i></span>'+
      '<strong class="nxs-up">Sylvia Estrada</strong><span class="nxs-up">Co-founder · read your request</span></div>'+
    '<div class="nxs-sc nxs-b"><div class="nxs-hd"><img src="assets/img/1187db49fc5cd8324e44cbf787690aa1.jpg" alt=""><span><strong>Sylvia Estrada</strong><span class="nxs-st"><span>typing…</span><span>Online now</span></span></span></div>'+
      '<div class="nxs-bl"><span class="nxs-ty"><i></i><i></i><i></i></span><div class="nxs-msg">'+words('Thanks for reaching out! Could I show you a 30-minute walkthrough this week?')+'</div></div>'+
      '<div class="nxs-br"><span class="nxs-ty"><i></i><i></i><i></i></span><div class="nxs-me">'+words('Thursday works for us.')+'</div><span class="nxs-seen">Seen<span class="ms">done_all</span></span></div></div>'+
    '<div class="nxs-sc nxs-c"><div class="nxs-ct"><span><strong>Book a walkthrough</strong><small>30 min · with Sylvia · Zoom</small></span><span class="nxs-pg"><i></i><i></i><i></i></span></div>'+
      '<div class="nxs-body">'+
        '<div class="nxs-step nxs-st1"><span class="nxs-lb">Pick a day</span><div class="nxs-grid" style="--n:5"><i class="nxs-hl"></i>'+tiles([['Mon','14'],['Tue','15'],['Wed','16'],['Thu','17'],['Fri','18']])+'</div></div>'+
        '<div class="nxs-step nxs-st2"><span class="nxs-lb">Pick a time · Thu, Dec 17</span><div class="nxs-grid tm" style="--n:4"><i class="nxs-hl"></i>'+tiles([['am','11:00'],['pm','1:00'],['pm','2:00'],['pm','3:30']])+'</div></div>'+
        '<div class="nxs-step nxs-st3"><span class="nxs-lb">Confirm</span><div class="nxs-sum"><span class="nxs-cal"><span>Thu</span><b>17</b></span><span><strong>Thu, Dec 17 · 2:00 PM ET</strong><small>Walkthrough on your own software</small></span></div>'+
          '<div class="nxs-btn"><span>Confirm walkthrough</span><span><i class="nxs-spin"></i>Booking…</span><span><span class="ms">check_circle</span>Confirmed</span></div></div>'+
      '</div></div>'+
    '<div class="nxs-sc nxs-d"><span class="nxs-ok"><i class="nxs-bu"></i><i class="nxs-bu"></i>'+sparks+'<span class="ms">check</span></span>'+
      '<strong class="nxs-up">Walkthrough booked</strong><span class="nxs-up">Thu, Dec 17 · 2:00 PM ET</span>'+
      '<span class="nxs-chips"><span class="nxs-up"><span class="ms">check_circle</span>Invite sent</span><span class="nxs-up"><span class="ms">check_circle</span>Reminder set</span><span class="nxs-up"><span class="ms">check_circle</span>Zoom link</span></span></div>';
  function setup(){
    var r=document.querySelector('[data-nxs-host]');if(!r||r.__nxs)return;r.__nxs=1;
    var stage=document.createElement('div');stage.className='nxs-stage';stage.setAttribute('role','presentation');stage.innerHTML=HTML;r.appendChild(stage);
    var sc=[].slice.call(stage.querySelectorAll('.nxs-sc')),A=sc[0],Bc=sc[1],C=sc[2],D=sc[3];
    var g1=stage.querySelector('.nxs-st1 .nxs-grid'),g2=stage.querySelector('.nxs-st2 .nxs-grid'),btn=stage.querySelector('.nxs-btn');
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches){Bc.classList.add('on','t1','m1','t2','m2','m3','typed');return}
    var T=[],vis=false,cyc=0;
    function clear(){T.forEach(clearTimeout);T=[]}
    function at(ms,f){T.push(setTimeout(f,ms))}
    function show(el){sc.forEach(function(s){if(s===el){s.classList.remove('gone');s.classList.add('on')}else if(s.classList.contains('on')){s.classList.remove('on');s.classList.add('gone')}})}
    function hl(g,i,on){var h=g.querySelector('.nxs-hl');h.style.setProperty('--i',i);if(on)h.classList.add('on');track(g)}
    function track(g){var h=g.querySelector('.nxs-hl'),tl=g.querySelectorAll('.nxs-tl'),t0=performance.now();cancelAnimationFrame(g.__raf);(function step(){var hr=h.getBoundingClientRect(),vis=h.classList.contains('on')&&parseFloat(getComputedStyle(h).opacity)>.6;[].forEach.call(tl,function(t){var r=t.getBoundingClientRect(),ov=Math.max(0,Math.min(r.right,hr.right)-Math.max(r.left,hr.left));t.classList.toggle('hov',vis&&ov>r.width*0.45)});if(performance.now()-t0<1400)g.__raf=requestAnimationFrame(step)})()}
    function pick(g,i){var h=g.querySelector('.nxs-hl');h.classList.add('press');setTimeout(function(){h.classList.remove('press');g.querySelectorAll('.nxs-tl')[i].classList.add('sel')},150)}
    function reset(){
      sc.forEach(function(s){s.classList.remove('on','gone')});
      Bc.classList.remove('t1','m1','t2','m2','m3','typed');C.classList.remove('s1','s2','s3');btn.classList.remove('press','load','ok');
      [g1,g2].forEach(function(g){var h=g.querySelector('.nxs-hl');h.classList.remove('on','press');h.style.setProperty('--i',0);[].forEach.call(g.querySelectorAll('.nxs-tl'),function(t){t.classList.remove('hov')});[].forEach.call(g.querySelectorAll('.sel'),function(x){x.classList.remove('sel')})});
    }
    function cycle(){clear();var me=++cyc;reset();void stage.offsetWidth;
      at(60,function(){show(A)});
      at(2700,function(){show(Bc);Bc.classList.add('t1')});
      at(4000,function(){Bc.classList.add('m1')});
      at(5600,function(){Bc.classList.add('t2')});
      at(6500,function(){Bc.classList.add('m2','typed')});
      at(7000,function(){Bc.classList.add('m3')});
      at(8400,function(){show(C);C.classList.add('s1')});
      at(9000,function(){hl(g1,0,true)});
      at(9400,function(){hl(g1,3)});
      at(10200,function(){pick(g1,3)});
      at(10900,function(){C.classList.remove('s1');C.classList.add('s2')});
      at(11500,function(){hl(g2,0,true)});
      at(11900,function(){hl(g2,2)});
      at(12600,function(){pick(g2,2)});
      at(13300,function(){C.classList.remove('s2');C.classList.add('s3')});
      at(14300,function(){btn.classList.add('press')});
      at(14450,function(){btn.classList.remove('press');btn.classList.add('load')});
      at(15300,function(){btn.classList.add('ok')});
      at(16000,function(){show(D)});
      at(20200,function(){sc.forEach(function(s){if(s.classList.contains('on')){s.classList.remove('on');s.classList.add('gone')}})});
      at(21000,function(){if(vis&&!document.hidden&&me===cyc)cycle()});
    }
    new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting&&!vis){vis=true;cycle()}else if(!en.isIntersecting&&vis){vis=false;clear()}})},{threshold:.35}).observe(r);
    document.addEventListener('visibilitychange',function(){if(!document.hidden&&vis&&!T.length)cycle()});
  }
  setup();setTimeout(setup,400);setTimeout(setup,1200);setTimeout(setup,2800);setTimeout(setup,5000);
})();
