/* Neutral demo privacy notification, not consent or tracker control. */
(function(){
  let dismissed=false;
  try { dismissed=localStorage.getItem('domax-preview-privacy-dismissed')==='1'; } catch(_) {}
  if(dismissed)return;
  const notice=document.createElement('aside');
  notice.className='domax-privacy-notice';
  notice.setAttribute('aria-label','Политика конфиденциальности');
  notice.innerHTML='<p>Информация об использовании файлов cookie и обработке персональных данных доступна в <a href="https://domax-samara.ru/wp-content/uploads/2025/12/politica-konfidencialnosti.pdf" target="_blank" rel="noopener">Политике конфиденциальности</a>.</p><button class="button" type="button">Понятно</button>';
  document.body.append(notice);
  document.body.classList.add('has-cookie-notice');
  notice.querySelector('button').addEventListener('click',()=>{
    try { localStorage.setItem('domax-preview-privacy-dismissed','1'); } catch(_) {}
    notice.remove();
    document.body.classList.remove('has-cookie-notice');
  });
})();