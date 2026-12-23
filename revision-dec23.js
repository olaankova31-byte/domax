/* Neutral demo privacy notification, not consent or tracker control. */
(function(){
  let dismissed=false;
  try { dismissed=localStorage.getItem('domax-preview-privacy-dismissed')==='1'; } catch(_) {}
  if(dismissed)return;
  const notice=document.createElement('aside');
  notice.className='domax-privacy-notice';
  notice.setAttribute('aria-label','Политика конфиденциальности');
  notice.innerHTML='<p>Информация об использовании файлов cookie и обработке персональных данных доступна в <a href="privacy-policy.html" target="_blank" rel="noopener">Политике конфиденциальности</a>.</p><button class="button" type="button">Понятно</button>';
  document.body.append(notice);
  document.body.classList.add('has-cookie-notice');
  const measure=()=>{
    const height=notice.getBoundingClientRect().height;
    if(height>0)document.body.style.setProperty('--domax-cookie-bar-height',height+'px');
  };
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null;
  if(observer)observer.observe(notice);
  window.addEventListener('resize',measure);
  measure();
  notice.querySelector('button').addEventListener('click',()=>{
    try { localStorage.setItem('domax-preview-privacy-dismissed','1'); } catch(_) {}
    if(observer)observer.disconnect();
    window.removeEventListener('resize',measure);
    notice.remove();
    document.body.style.removeProperty('--domax-cookie-bar-height');
    document.body.classList.remove('has-cookie-notice');
  });
})();