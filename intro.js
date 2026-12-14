// Заставка: показываем один раз за визит, ~2,4 с, клик — пропустить. Счётчик доходит до 100 % к моменту, когда дом «построен»
(function(){
  var el=document.getElementById('loader'),root=document.documentElement;
  var seen=false;try{seen=sessionStorage.getItem('dmx-intro')}catch(e){}
  if(seen||matchMedia('(prefers-reduced-motion: reduce)').matches){el.remove();return}
  el.hidden = false;
  root.classList.add('domax-intro');
  var pct=document.getElementById('pct'),bar=document.getElementById('pbar'),done=false;
  // Часы берём у самой CSS-анимации чертежа, чтобы проценты не обгоняли рисунок, если страница грузится медленно
  var lastLine=el.querySelector('svg').lastElementChild;
  var drawing=lastLine.getAnimations()[0];
  var duration=drawing ? drawing.effect.getComputedTiming().endTime : 0;
  (function tick(){
    if(done)return;
    var k=duration ? Math.min(1,(drawing.currentTime||0)/duration) : 1,v=Math.round(100*k);
    pct.textContent=v;bar.style.width=v+'%';
    if(k<1)requestAnimationFrame(tick);else setTimeout(hide,400);
  })();
  function hide(){if(done)return;done=true;el.classList.add('out');root.classList.remove('domax-intro');try{sessionStorage.setItem('dmx-intro','1')}catch(e){}setTimeout(function(){el.remove()},800)}
  setTimeout(hide,4000);
  el.addEventListener('click',hide);
})();
