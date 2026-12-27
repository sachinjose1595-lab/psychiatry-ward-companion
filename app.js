const $=s=>document.querySelector(s),main=$('#main'),q=$('#q');
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const D=(title,small,body,open)=>`<details${open?' open':''}><summary>${esc(title)}${small?` <small>${esc(small)}</small>`:''}</summary><div>${body}</div></details>`;
const P=(l,t)=>`<div class="lbl">${l}</div><div>${esc(t)}</div>`;
const pt=n=>{const p=PT[n];return p?`<details class="pt"><summary>Diagnostic pointers</summary><div>${['Core features','Timing','Rule out'].map((l,i)=>P(l,p[i])).join('')}</div></details>`:''};
const chName=id=>DIS.find(d=>d[0]===id)[1];
const basic=(b,o)=>D(b[0],'',`<p>${esc(b[1])}</p>${b[2].map(x=>P(x[0],x[1])).join('')}`,o);
const disorder=(d,o)=>{const links=MED.filter(m=>m[6].includes(d[0])).map(m=>`<button class="chip" data-med="${esc(m[0])}">${esc(m[0])}</button>`).join('');
 return D(d[1],'',`<p>${esc(d[2])}</p>${d[3].map(x=>`<div class="dx"><div class="dxh"><b>${esc(x[0])}</b><span class="dxc">${x[1]}</span></div><div>${esc(x[2])}</div>${pt(x[0])}</div>`).join('')}${P('Rule out',d[4])}${links?`<div class="lbl">Linked medical illnesses</div>${links}`:''}`,o)};
const med=(m,o)=>D(m[0],m[1],P('Psychiatric features',m[2])+P('Why',m[3])+P('Check',m[4])+`<div class="flag"><b>Prescribing and care:</b> ${esc(m[5])}</div>`+(m[7]?`<div class="lbl">Evidence</div><div>${m[7]}</div>`:'')+`<div class="lbl">DSM-5-TR chapters</div>${m[6].map(id=>`<button class="chip" data-ch="${id}">${esc(chName(id))}</button>`).join('')}`,o);
const treat=(t,o)=>D(t[0],'',P('Use',t[1])+P('Watch',t[2]),o);
const head=(h,s)=>`<h1>${h}</h1><p class="sub">${s}</p>`;
let sys='All';
function quiz(){let best='';try{const b=localStorage.getItem('best');if(b)best=` Your best so far: ${esc(b)}/${QUIZ.length}.`}catch(e){}
 return head('Quiz and cases',`${QUIZ.length} questions and ${CASES.length} practice cases. All cases are invented.${best}`)+`<p id="score" aria-live="polite"></p>`+QUIZ.map((x,i)=>`<div data-q="${i}"><h3>${i+1}. ${esc(x[0])}</h3>${x[1].map((o,j)=>`<button class="opt" data-o="${j}">${esc(o)}</button>`).join('')}<p hidden>${esc(x[3])}</p></div>`).join('')+'<h2>Case studies</h2>'+CASES.map(c=>D(c[0],'',`<p>${esc(c[1])}</p><ul>${c[2].map(a=>`<li>${esc(a)}</li>`).join('')}</ul><details><summary>Show discussion</summary><div>${esc(c[3])}</div></details>`)).join('')}
const views={
 basics:()=>head('Psychiatry from the start','Interview, examination, symptoms, risk and medical exclusion.')+BASICS.map((b,i)=>basic(b,i===0)).join(''),
 disorders:()=>head('Disorder library','DSM-5-TR chapters with selected disorders, ICD-10-CM codes and plain summaries.')+`<div class="flag">Diagnostic pointers are original study notes, not the DSM-5-TR criteria. Diagnose from the official manual. WHO publishes <a href="https://www.who.int/publications/i/item/9789240077263">ICD-11 diagnostic requirements</a>, a separate system from DSM.</div>`+DIS.map(d=>disorder(d)).join(''),
 medical:()=>head('Medical illness and the mind',`${MED.length} conditions that cause, mimic or complicate psychiatric illness.`)+`<select id="sys" aria-label="Filter by system">${['All',...new Set(MED.map(m=>m[1]))].map(s=>`<option${s===sys?' selected':''}>${s}</option>`).join('')}</select>`+MED.filter(m=>sys==='All'||m[1]===sys).map((m,i)=>med(m,i===0)).join(''),
 treatment:()=>head('Treatment essentials','Main uses and safety points. Doses are deliberately left to your formulary.')+TREAT.map(t=>treat(t)).join(''),
 quiz};
let answered={},correct=0;
function current(){const h=location.hash.slice(1);return views[h]?h:'basics'}
function render(){
 document.querySelectorAll('#nav a').forEach(a=>a.hash==='#'+current()?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const t=q.value.trim().toLowerCase();
 if(!t){answered={};correct=0;main.innerHTML=views[current()]();return}
 const hit=x=>(JSON.stringify(x)+(x[3]&&x[3][0]&&x[3][0].map?x[3].map(r=>PT[r[0]]||'').join(' '):'')).toLowerCase().includes(t);
 const groups=[['Medical links',MED,med],['Disorders',DIS,disorder],['Basics',BASICS,basic],['Treatment',TREAT,treat]].map(([n,a,f])=>{const r=a.filter(hit);return r.length?`<h2>${n}</h2>`+r.map(x=>f(x)).join(''):''}).join('');
 main.innerHTML=head('Search results',esc(q.value))+(groups||'<p>Nothing matches. Try a shorter word, such as a drug, symptom or code.</p>')}
function openOne(hash,title){q.value='';sys='All';if(location.hash!=='#'+hash)history.replaceState(null,'','#'+hash);render();
 main.querySelectorAll('details').forEach(d=>{const yes=d.querySelector('summary').firstChild.textContent.trim()===title;d.open=yes;if(yes)d.scrollIntoView({block:'center'})})}
main.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.med)return openOne('medical',b.dataset.med);
 if(b.dataset.ch)return openOne('disorders',chName(b.dataset.ch));
 const box=b.closest('[data-q]');if(!box||answered[box.dataset.q])return;
 const i=box.dataset.q,x=QUIZ[i];answered[i]=1;const ok=+b.dataset.o===x[2];if(ok)correct++;else b.classList.add('wrong');
 box.querySelectorAll('.opt')[x[2]].classList.add('right');box.querySelector('p').hidden=false;
 const n=Object.keys(answered).length;$('#score').textContent=`Score: ${correct} of ${n} answered`;
 if(n===QUIZ.length)try{localStorage.setItem('best',Math.max(correct,+localStorage.getItem('best')||0))}catch(e){}});
main.addEventListener('change',e=>{if(e.target.id==='sys'){sys=e.target.value;render()}});
q.addEventListener('input',render);
addEventListener('hashchange',()=>{q.value='';render();scrollTo(0,0)});
$('#nav').addEventListener('click',()=>{if(q.value){q.value='';render()}});
render();
