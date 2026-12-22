/* Inga personuppgifter skickas i förhandsversionen. Produktionsläge kräver konfigurerad mailserver. */
const form=document.querySelector('#booking-form');
const status=document.querySelector('#booking-feedback');
const submit=form?.querySelector('button[type=submit]');
const date=form?.elements.date;
const start=form?.elements.start;const end=form?.elements.end;
function localToday(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
if(date)date.min=localToday();
function timeCheck(){if(!end||!start)return;end.setCustomValidity(start.value&&end.value&&start.value>=end.value?'Sluttiden måste vara efter starttiden.':'')}
start?.addEventListener('input',timeCheck);end?.addEventListener('input',timeCheck);
function feedback(message,type){status.hidden=false;status.className='form-feedback '+type;status.textContent=message;status.focus()}
if(form)form.addEventListener('submit',async e=>{
 e.preventDefault();timeCheck();if(!form.reportValidity())return;
 const data=new FormData(form);
 if(window.DALBRATEN_PREVIEW!==false){
  feedback('Förhandsvisning: formuläret är korrekt ifyllt. Ingen e-post har skickats och ingen bokning har gjorts.\n\nÖnskad tid: '+data.get('date')+', '+data.get('start')+'–'+data.get('end')+'.','success');return;
 }
 submit.disabled=true;submit.textContent='Skickar…';
 try{
  const res=await fetch('booking.php',{method:'POST',body:data,headers:{'Accept':'application/json'}});
  const payload=await res.json();
  if(!res.ok||payload.ok!==true)throw new Error(payload.message||'Din förfrågan kunde inte skickas.');
  feedback('Tack! Din bokningsförfrågan har skickats. Invänta svar från Dalbråten innan du betraktar tiden som bokad.','success');form.reset();date.min=localToday();
 }catch(err){feedback((err.message||'Det gick inte att skicka.')+' Försök igen senare eller mejla kjell@dalbraten.se.','error')}
 finally{submit.disabled=false;submit.textContent='Skicka bokningsförfrågan'}
});
if(submit)submit.disabled=false;
if(window.DALBRATEN_PREVIEW===false){document.querySelector('#booking-demo')?.setAttribute('hidden','')}
