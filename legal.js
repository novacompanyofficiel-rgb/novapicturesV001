// NOVA PICTURES — legal pages: contact email and year come from config.js.
(()=>{
'use strict';
const cfg=window.NOVA_CONFIG||{};
const email=String(cfg.contactEmail||'').trim();
document.querySelectorAll('[data-contact-email]').forEach(a=>{
  if(email){a.href='mailto:'+email;a.textContent=email}
  else{a.removeAttribute('href');a.classList.add('todo-inline')}
});
document.querySelectorAll('[data-year]').forEach(el=>{el.textContent=String(new Date().getFullYear())});
})();
