/* Menyn fungerar utan JavaScript; JS gör den hopfällbar på mobil. */
document.documentElement.classList.add('js');
const menu=document.querySelector('[data-menu]'),nav=document.querySelector('#navigation');
if(menu&&nav){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true'; menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.focus()}})}
/* Hästarkivet: filtrera efter kategori och namn, med synlig resultatstatus. */
const cards=[...document.querySelectorAll('[data-horse]')], filters=[...document.querySelectorAll('[data-filter]')], search=document.querySelector('#horse-search'), count=document.querySelector('#horse-count');
let category='alla';
function filterHorses(){const q=(search?.value||'').trim().toLocaleLowerCase('sv-SE');let n=0;for(const c of cards){const yes=(category==='alla'||c.dataset.horse===category)&&c.dataset.name.toLocaleLowerCase('sv-SE').includes(q);c.hidden=!yes;if(yes)n++}if(count)count.textContent=n===1?'1 häst visas':n+' hästar visas';}
for(const f of filters)f.addEventListener('click',()=>{category=f.dataset.filter;for(const b of filters)b.setAttribute('aria-pressed',String(b===f));filterHorses()});
search?.addEventListener('input',filterHorses);
if(cards.length)filterHorses();


if(window.DALBRATEN_BOOKING_MODE==="server"){const p=document.querySelector("#privacy-mode");if(p)p.textContent="När du skickar bokningsförfrågan överförs de uppgifter du fyllt i till Dalbråtens bokningsmejl. Formuläret lagrar inte uppgifterna i en databas.";}
