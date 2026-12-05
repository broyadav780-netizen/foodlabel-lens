const foods={noodles:{name:'Instant noodles',calories:410,sugar:3,sodium:840,fibre:2,swap:'Masala oats',swapText:'Illustrative alternative only. Compare current package labels and serving sizes.'},oats:{name:'Masala oats',calories:176,sugar:1,sodium:184,fibre:5,swap:'Plain oats + vegetables',swapText:'Illustrative alternative only. Compare current package labels and serving sizes.'},biscuit:{name:'Cream biscuits',calories:240,sugar:14,sodium:160,fibre:1,swap:'Roasted chana',swapText:'Illustrative alternative only. Compare current package labels and serving sizes.'}};
const sampleIcons={noodles:'≋',oats:'◒',biscuit:'◌'};let profile=[];try{const saved=JSON.parse(localStorage.getItem('foodlabel-lens-profile')||'[]');if(Array.isArray(saved))profile=saved.filter(x=>['diabetes','heart','kidney','allergy'].includes(x));}catch{}document.querySelectorAll('.checklist input').forEach(x=>x.checked=profile.includes(x.value));document.querySelectorAll('.profile-options button').forEach(x=>x.classList.toggle('selected',profile.includes(x.dataset.profile)));const samples=document.querySelector('#samples');
samples.innerHTML=Object.entries(foods).map(([key,f])=>`<button class="sample" data-food="${key}"><span>${sampleIcons[key]}</span><b>${f.name}</b><small>Try analysis →</small></button>`).join('');
document.querySelectorAll('#startScan,#demoScan').forEach(b=>b.addEventListener('click',()=>document.querySelector('#scanner').scrollIntoView()));
document.querySelector('#openProfile').addEventListener('click',()=>document.querySelector('#profileDialog').showModal());
document.querySelectorAll('.profile-options button').forEach(b=>b.addEventListener('click',()=>{profile=[b.dataset.profile];localStorage.setItem('foodlabel-lens-profile',JSON.stringify(profile));document.querySelectorAll('.checklist input').forEach(x=>x.checked=profile.includes(x.value));document.querySelectorAll('.profile-options button').forEach(x=>x.classList.toggle('selected',profile.includes(x.dataset.profile)));b.classList.add('selected');toast(`${b.querySelector('b').textContent} lens selected`)}));
const nutrientFields=[{id:'calories',label:'Calories',max:10000},{id:'sugar',label:'Sugar',max:1000},{id:'sodium',label:'Sodium',max:50000},{id:'fibre',label:'Fibre',max:1000}];
function showInputError(message){const error=document.querySelector('#inputError');error.textContent=message;error.hidden=false;document.querySelector('#result').classList.add('hidden')}
function clearInputError(){const error=document.querySelector('#inputError');error.textContent='';error.hidden=true}
function readManualValues(){for(const field of nutrientFields){const input=document.querySelector(`#${field.id}`);const raw=input.value.trim();const value=Number(raw);if(!raw||!Number.isFinite(value)||value<0||value>field.max){showInputError(`${field.label} must be between 0 and ${field.max} per serving.`);input.focus();return null}}clearInputError();return Object.fromEntries(nutrientFields.map(({id})=>[id,Number(document.querySelector(`#${id}`).value)]))}
samples.addEventListener('click',e=>{const b=e.target.closest('.sample');if(!b)return;const f=foods[b.dataset.food];['foodName','calories','sugar','sodium','fibre'].forEach(k=>document.querySelector('#'+k).value=f[k==='foodName'?'name':k]);clearInputError();analyse(f)});
document.querySelector('#analyse').addEventListener('click',()=>{const values=readManualValues();if(!values)return;analyse({name:document.querySelector('#foodName').value.trim()||'This food',...values,swap:'A less processed alternative',swapText:'Compare similar packs and choose the option with lower sodium and added sugar.'})});
document.querySelector('#saveProfile').addEventListener('click',()=>{profile=[...document.querySelectorAll('.checklist input:checked')].map(x=>x.value);localStorage.setItem('foodlabel-lens-profile',JSON.stringify(profile));document.querySelectorAll('.profile-options button').forEach(x=>x.classList.toggle('selected',profile.includes(x.dataset.profile)));toast(profile.length?'Profile saved - your checks are personalised.':'No profile selected - showing general guidance.');});
function analyse(f){
  const score=Math.max(18,Math.min(96,Math.round(100-Math.min(35,f.sugar*2.3)-Math.min(35,f.sodium/22)+Math.min(15,f.fibre*3)-Math.max(0,(f.calories-250)/18))));
  const flags=[];
  if(f.fibre>=4)flags.push(['good',`+ ${f.fibre}g fibre`]);
  if(f.sugar>8)flags.push(['alert',`${f.sugar}g sugar`]);
  if(f.sodium>300)flags.push(['watch',`${f.sodium}mg sodium`]);
  if(profile.includes('diabetes')&&f.sugar>5)flags.push(['alert','Reminder: review sugar values']);
  if(profile.includes('heart')&&f.sodium>200)flags.push(['watch','Reminder: review sodium values']);
  if(profile.includes('kidney')&&f.sodium>200)flags.push(['watch','Reminder: review sodium values']);
  if(profile.includes('allergy'))flags.push(['watch','Check the package ingredient and allergen statement; this app does not detect them.']);
  if(!flags.length)flags.push(['good','No threshold reminder for these entered values']);
  document.querySelector('#score').textContent=score;
  document.querySelector('#scoreRing').style.background=`conic-gradient(var(--lime) 0 ${score}%,#3e6d5e ${score}%)`;
  document.querySelector('#verdict').textContent=score>70?'Higher illustrative indicator':score>45?'Mid-range illustrative indicator':'Lower illustrative indicator';
  document.querySelector('#resultTitle').textContent=`${f.name}: entered-value comparison`;
  document.querySelector('#resultText').textContent='This unvalidated prototype indicator uses only the numbers entered or selected. It is not a medical assessment. Verify package values and serving sizes before comparing products.';
  document.querySelector('#flags').innerHTML=flags.map(x=>`<span class="flag ${x[0]}">${x[1]}</span>`).join('');
  document.querySelector('#swapTitle').textContent=f.swap;
  document.querySelector('#swapText').textContent=f.swapText;
  document.querySelector('#result').classList.remove('hidden');
  document.querySelector('#result').scrollIntoView({behavior:'smooth',block:'center'});
}
function toast(t){const n=document.querySelector('#toast');n.textContent=t;n.classList.add('show');clearTimeout(window.t);window.t=setTimeout(()=>n.classList.remove('show'),2600)}
