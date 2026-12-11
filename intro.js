// Заставка: показываем один раз за визит, ~2,4 с, клик — пропустить. Счётчик доходит до 100 % к моменту, когда дом «построен»
(function(){
  var el=document.getElementById('loader'),root=document.documentElement;
  var seen=false;try{seen=sessionStorage.getItem('dmx-intro')}catch(e){}
  if(seen||matchMedia('(prefers-reduced-motion: reduce)').matches){el.remove();return}
  el.hidden = false;
  root.classList.add('domax-intro');
  var pct=document.getElementById('pct'),bar=document.getElementById('pbar'),done=false,ref=null;
  // Часы берём у самой CSS-анимации чертежа, чтобы проценты не обгоняли рисунок, если страница грузится медленно
  function clock(){if(!ref){var a=el.querySelector('.smoke').getAnimations();ref=a[0]||null}return ref&&ref.currentTime!=null?ref.currentTime:0}
  (function tick(){
    var k=Math.min(1,clock()/2050),v=Math.round(100*k);
    pct.textContent=v;bar.style.width=v+'%';
    if(done)return;
    if(k<1)requestAnimationFrame(tick);else setTimeout(hide,400);
  })();
  function hide(){if(done)return;done=true;el.classList.add('out');root.classList.remove('domax-intro');try{sessionStorage.setItem('dmx-intro','1')}catch(e){}setTimeout(function(){el.remove()},800)}
  setTimeout(hide,4000);
  el.addEventListener('click',hide);
})();
