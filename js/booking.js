/* Bokningsförfrågningar: e-postutkast på statisk hosting eller PHP på webbhotellet. */
const form=document.querySelector('#booking-form');
const status=document.querySelector('#booking-feedback');
const submit=form?.querySelector('button[type=submit]');
const date=form?.elements.date;
const start=form?.elements.start,end=form?.elements.end;
const draft=document.querySelector('#booking-draft');
const draftText=document.querySelector('#draft-text');
const mailLink=document.querySelector('#open-booking-email');
const copyButton=document.querySelector('#copy-draft');
const copyFeedback=document.querySelector('#copy-feedback');
const serverMode=window.DALBRATEN_BOOKING_MODE==='server';
const recipient='kjell@dalbraten.se';

function localToday(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
if(date)date.min=localToday();
function timeCheck(){if(!end||!start)return;end.setCustomValidity(start.value&&end.value&&start.value>=end.value?'Sluttiden måste vara efter starttiden.':'')}
start?.addEventListener('input',timeCheck);end?.addEventListener('input',timeCheck);
function feedback(message,type){status.hidden=false;status.className='form-feedback '+type;status.textContent=message;status.focus()}

function bookingMessage(data){
 return [
  'Hej Dalbråten!', '',
  'Jag vill göra en bokningsförfrågan för ridhuset.',
  '',
  'Namn: '+data.get('name'),
  'E-post: '+data.get('email'),
  'Telefon: '+(data.get('phone')||'Ej angivet'),
  'Datum: '+data.get('date'),
  'Tid: '+data.get('start')+'–'+data.get('end'),
  'Aktivitet: '+data.get('activity'),
  'Meddelande: '+(data.get('message')||'Inget meddelande'),
  '',
  'Med vänliga hälsningar,',data.get('name')
 ].join('\n');
}
function createDraft(data){
 const body=bookingMessage(data);
 const subject='Bokningsförfrågan ridhuset – '+data.get('date');
 // Mottagare är fast; subject och body kodas så besökarens inmatning aldrig blir e-posthandhuvuden.
 mailLink.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 draftText.value=body;
 copyFeedback.textContent='';
 draft.hidden=false;
 feedback('Din förfrågan är klar. Öppna mejlet och skicka det från ditt e-postprogram. Ingen tid är bokad ännu.','success');
}
copyButton?.addEventListener('click',async ()=>{
 try{await navigator.clipboard.writeText(draftText.value);copyFeedback.textContent='Bokningsförfrågan kopierad.'}
 catch{draftText.focus();draftText.select();copyFeedback.textContent='Texten är markerad. Kopiera den med Ctrl+C eller via din enhets kopieringsfunktion.'}
});
if(form){
 submit.disabled=false;
 if(serverMode){
  document.querySelector('#booking-instructions').textContent='Fyll i dina uppgifter och skicka bokningsförfrågan. Du får svar via e-post.';
  submit.textContent='Skicka bokningsförfrågan';
 }
 // Ändringar i formuläret innebär att det gamla mejlutkastet inte längre är aktuellt.
 form.addEventListener('input',e=>{if(e.target!==draftText){draft.hidden=true;status.hidden=true;}});
 form.addEventListener('submit',async e=>{
  e.preventDefault();timeCheck();if(!form.reportValidity())return;
  const data=new FormData(form);
  if(data.get('company')){feedback('Förfrågan kunde inte behandlas.','error');return}
  if(!serverMode){createDraft(data);return;}
  submit.disabled=true;submit.textContent='Skickar…';
  try{
   const res=await fetch('booking.php',{method:'POST',body:data,headers:{'Accept':'application/json'}});
   const payload=await res.json();
   if(!res.ok||payload.ok!==true)throw new Error(payload.message||'Din förfrågan kunde inte skickas.');
   feedback('Tack! Din bokningsförfrågan har skickats. Invänta svar från Dalbråten innan du betraktar tiden som bokad.','success');form.reset();date.min=localToday();
  }catch(err){
   feedback((err.message||'Det gick inte att skicka.')+' Du kan också kontakta oss via '+recipient+'.','error');
  }finally{submit.disabled=false;submit.textContent='Skicka bokningsförfrågan'}
 });
}
