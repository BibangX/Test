(()=>{
let starSequence=0;

function paintStarProgress(button,progress,{animate=false,title}={}){
 button.querySelector('.step-progress')?.remove();const previous=button.querySelector('.level-stars');const oldCount=previous?Number(previous.dataset.count):progress.stars;previous?.remove();
 const row=document.createElement('span');row.className='level-stars';row.dataset.count=String(progress.stars);row.setAttribute('aria-hidden','true');
 const ns='http://www.w3.org/2000/svg';
 for(let i=0;i<3;i++){
  const slot=document.createElement('span');slot.className='level-star'+(i<progress.stars?' is-earned':'')+(animate&&i>=oldCount&&i<progress.stars?' just-earned':'');
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('focusable','false');
  const defs=document.createElementNS(ns,'defs'),gradient=document.createElementNS(ns,'linearGradient'),id='star-gold-'+(++starSequence);gradient.id=id;gradient.setAttribute('x2','0');gradient.setAttribute('y2','1');
  for(const [offset,color] of [['0%','#fff5b0'],['42%','#ffdc5e'],['100%','#dfa036']]){const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color',color);gradient.append(stop);}defs.append(gradient);svg.append(defs);
  const shape=document.createElementNS(ns,'path');shape.setAttribute('d','M20 3.8 25.1 13.9 36.4 15.5 28.2 23.4 30.2 34.6 20 29.3 9.8 34.6 11.8 23.4 3.6 15.5 14.9 13.9Z');shape.setAttribute('stroke-linejoin','round');shape.setAttribute('stroke-width','2.2');shape.setAttribute('stroke',i<progress.stars?'#9d6325':'#947b52');shape.setAttribute('fill',i<progress.stars?'url(#'+id+')':'#f0dfb8');svg.append(shape);
  if(i<progress.stars){const shine=document.createElementNS(ns,'path');shine.setAttribute('d','M20 8.5 23.4 15.3 31 16.4');shine.setAttribute('fill','none');shine.setAttribute('stroke','#fff8d0');shine.setAttribute('stroke-width','2');shine.setAttribute('stroke-linecap','round');shine.setAttribute('stroke-linejoin','round');svg.append(shine);}
  slot.append(svg);row.append(slot);
 }
 const name=button.querySelector('.level-name');button.insertBefore(row,name||null);button.classList.add('has-level-stars');button.setAttribute('aria-label',(title||name?.textContent||'Level')+': '+progress.stars+' of 3 stars. '+progress.label);button.title=progress.stars+' of 3 stars · '+progress.label;
}
const $=s=>document.querySelector(s),steps=window.OJT_RESOURCES.steps,dialog=$('#level-dialog'),content=$('#level-content'),map=$('.level-world'),nav=$('.resource-jumps');
const style=document.createElement('link');style.rel='stylesheet';style.href='./journey.css';document.head.append(style);
const key='sojt-journey-v2:'+location.pathname.replace(/index\.html$/,'');
let data={},saved=true;
try{data=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{saved=false}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{saved=false}}
const level=s=>document.getElementById('level-'+s.id);
const names=steps.map(s=>level(s)?.querySelector('.level-name')?.textContent||s.title);
const score=s=>[1,2,3].includes(data[s.id])?data[s.id]:0;
const labels=['Not started','Opened','In progress','Done'];
nav.innerHTML='<a href="#steps">Journey</a><a href="#handbook">Handbook</a><a href="#companies">Companies</a><a href="#help">Help</a>';
$('.resource-main').prepend(nav);
if($('.resource-start a'))$('.resource-start a').href='#steps';
if($('#information'))$('#information').hidden=true;
const files=$('#information + .resource-reminders');
const summary=document.createElement('div');summary.className='voyage';
summary.innerHTML='<div class="deck"><strong id="total"></strong><progress aria-label="Levels complete"></progress></div><div class="deck"><button class="resource-action" id="resume"></button><button class="resource-action secondary" id="mode"></button></div><p id="storage"></p><details><summary>How stars work</summary><p>★ Opened · ★★ In progress · ★★★ Done. Confirm your details in Levels 1–2. Level 2 also needs an accepted application. For later levels, mark your own progress after finishing all required tasks. Stars do not verify submissions or grant clearance.</p><button id="restart">Reset checklist and stars</button></details><div id="tasks"></div>';
$('#steps h2').textContent='My OJT journey';
$('#steps .resource-section-description')?.remove();
map.before(summary);
const manual=document.createElement('section');manual.id='handbook';manual.className='resource-section voyage';
manual.innerHTML=`<h2>Captain’s Handbook</h2>
<p>Quick guide based on portal instructions. Check official requirements with your coordinator.</p>
<input type="search" aria-label="Search handbook" placeholder="Search rules and preparation">
<div id="chapters"></div><p id="none" hidden>No topics found. Try “reports” or “travel”.</p>`;
$('#steps').after(manual);
const chapters=[
['Local SOJT · Before you start','Confirm your placement and get deployment approval before starting.',['Complete your student and company details','Check endorsement, MOA and training plan requirements','Attend orientation and verify clearance requirements']],
['International SOJT · Travel planning','Planning prompts only. Ask the coordinator and international office for the official checklist before booking.',['Confirm host acceptance, placement dates and university approvals','Check passport, visa or permit and insurance requirements with the appropriate offices','Confirm travel funding, accommodation, transport and emergency contacts']],
['Documents and Google Drive','Check all signatures. Submit each file separately in Google Forms and wait for its confirmation. Keep private files off public links.'],
['During training · Monthly reports','Keep your logbook current. Submit the signed monthly report by the 5th. Use separate entries for report and logbook with the same month.'],
['Completion and clearance','Check your hours, certificate and supervisor evaluation. Follow Levels 8 and 9 for final requirements. Only the coordinator can confirm clearance.'],
['Help and corrections','Use Level 6 when corrections are requested. For concerns during placement, contact the coordinator through Help.']];
const topics=chapters.map(([title,body,checks=[]],i)=>{
 const d=document.createElement('details');d.innerHTML='<summary></summary><p></p>';d.firstChild.textContent=title;d.lastChild.textContent=body;
 checks.forEach((t,j)=>{const k='prep'+i+j,l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.checked=!!data[k];b.onchange=()=>{data[k]=b.checked;save();paint()};l.append(b,t);d.append(l)});
 if(i===2&&files)d.append(files);
 $('#chapters').append(d);return d
});
manual.querySelector('input').oninput=e=>{const q=e.target.value.toLowerCase().trim();topics.forEach(d=>{d.hidden=!d.textContent.toLowerCase().includes(q);d.open=!!q&&!d.hidden});$('#none').hidden=topics.some(d=>!d.hidden)};
const rows=steps.map((s,i)=>{const b=document.createElement('button');b.onclick=()=>level(s).click();$('#tasks').append(b);return b});
function paint(change){
 let total=0;
 steps.forEach((s,i)=>{
 const n=score(s),b=level(s);if(n===3)total++;
 if(b&&b.querySelector('.level-stars')?.dataset.count!==String(n))paintStarProgress(b,{stars:n,label:labels[n]},{title:names[i],animate:s.id===change});
 rows[i].textContent=(i+1)+'. '+names[i]+' · '+labels[n];rows[i].classList.toggle('done',n===3)
 });
 const next=steps.findIndex(s=>score(s)<3);
 $('#total').textContent=total+' / '+steps.length+' complete · '+Math.round(100*total/steps.length)+'%';
 const p=$('.voyage progress');p.max=steps.length;p.value=total;
 $('#storage').textContent=(saved?'Stars and checklists stay in this browser.':'Storage unavailable. Progress lasts until reload.')+' Personal tracking only. Save form details separately.';
 $('#resume').textContent=next<0?'Review final requirements':(next+1)+' · '+names[next]+' →';
 $('#resume').onclick=()=>level(steps[next<0?steps.length-1:next]).click();
 map.hidden=!!data.list;$('#tasks').hidden=!data.list;$('#mode').textContent=data.list?'Show map':'Show checklist';
}
$('#mode').onclick=()=>{data.list=!data.list;save();paint()};
function reset(){data={};manual.querySelectorAll('[type=checkbox]').forEach(b=>b.checked=false);save();paint()}
$('#restart').onclick=()=>{if(confirm('Reset personal stars and preparation checks? Saved form details and Google responses stay unchanged.'))reset()};
window.addEventListener('sojt-workflow-reset',reset);
function set(id,n){if(data[id]===n)return;data[id]=n;save();paint(id)}
window.addEventListener('sojt-workflow-progress',e=>{
 const {step,stars}=e.detail;
 if(stars>1||!data[step])set(step,stars)
});
function setup(){
 const a=content.querySelector('article');if(!a||!dialog.open)return;
 const id=a.id,i=steps.findIndex(s=>s.id===id);if(i<0)return;
 if(!score(a))set(id,1);
 if(a.dataset.journey){
 const check=a.querySelector('.logbook input');if(check)check.checked=score(a)===3;
 return
}
 a.dataset.journey='1';
 if(i<2){
 const redundant=a.querySelector('.resource-submit');
 if(redundant?.querySelector('[name=signaturesConfirmed]'))redundant.remove();
 return
}
 const hint=document.createElement('details');hint.className='voyage';
 hint.innerHTML='<summary>Before you print or submit</summary><p>Check the spelling of every name, title, pronoun and position against official records. If university details are wrong, ask your coordinator before printing. Get all required signatures, then upload the final file to Drive. Share it with the coordinator as Viewer and paste the file link, not the folder link, into Google Forms.</p>';
 a.querySelector('.resource-step-heading')?.after(hint);
 const panel=document.createElement('section');panel.className='voyage logbook';
 panel.innerHTML='<h4>My progress</h4><p></p><label><input type="checkbox"> <span></span></label><small>Personal reminder only. This does not submit files or confirm approval.</small>';
 panel.querySelector('p').textContent=id==='reports'?'Keep this in progress until every required month is submitted.':id==='scans'?'If no corrections were requested, mark this step done.':'Finish the required tasks and check for confirmation in Google Forms.';
 panel.querySelector('span').textContent=id==='scans'?'No corrections needed, or I sent the requested files.':'I completed all required tasks and submissions for this level.';
 const box=panel.querySelector('input');box.checked=score(a)===3;
 box.onchange=()=>set(id,box.checked?3:2);
 a.append(panel);
 function working(){if(score(a)<2)set(id,2)}
 a.addEventListener('input',e=>{if(e.target!==box&&!e.target.matches('[type=checkbox]')){if(box.checked){box.checked=false;set(id,2)}else working()}});
 a.addEventListener('submit',e=>{if(e.target.closest('.resource-submit'))working()});
 a.addEventListener('click',e=>{if(e.target.closest('a[download]'))working()});
 for(const b of a.querySelectorAll('.resource-submit button[type=submit]'))if(b.textContent===steps[i].submissionLabel)b.textContent='Open submission form ↗';
}
new MutationObserver(setup).observe(content,{childList:true});
dialog.addEventListener('close',()=>{if(data.list&&document.activeElement===document.body)$('#mode').focus()});
const faq=document.createElement('details');faq.className='voyage';
faq.innerHTML='<summary>FAQs · Saving, submissions and corrections</summary><h3>Did my details reach the coordinator?</h3><p>Confirming details prepares documents here. Send the combined student and company information through the linked Google Form.</p><h3>Did my file go through?</h3><p>Look for the confirmation after clicking Submit in Google Forms. Opening a form or earning stars is not a receipt.</p><h3>Need to change a signed file?</h3><p>Update your details, regenerate the document and confirm which signatures need renewing. Ask the coordinator how to send the corrected file.</p>';
$('#help')?.before(faq);
paint();setup();
})();
