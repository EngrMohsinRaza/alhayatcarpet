const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');
const langButton = document.querySelector('#language');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
let currentLanguage = 'en';
try { if (localStorage.getItem('alhayat-language') === 'ar') currentLanguage = 'ar'; } catch(e) {}
function setLanguage(lang){
 currentLanguage=lang;
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-en][data-ar]').forEach(el=>{el.textContent=el.dataset[lang];});
 document.querySelectorAll('[data-alt-en][data-alt-ar]').forEach(el=>{el.alt=lang==='ar'?el.dataset.altAr:el.dataset.altEn;});
 langButton.innerHTML=lang==='en'?'عربي <span>↗</span>':'English <span>↗</span>';
 langButton.setAttribute('aria-label',lang==='en'?'Switch to Arabic':'Switch to English');
 menu.setAttribute('aria-label',lang==='en'?'Open menu':'فتح القائمة');
 nav.setAttribute('aria-label',lang==='en'?'Main navigation':'التنقل الرئيسي');
 closeMenu();
 try{localStorage.setItem('alhayat-language',lang);}catch(e){}
}
langButton.addEventListener('click',()=>setLanguage(currentLanguage==='en'?'ar':'en'));
setLanguage(currentLanguage);
const elements=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});elements.forEach(el=>observer.observe(el));}else{elements.forEach(el=>el.classList.add('visible'));}
