import {lessons,sources} from './course-data.js';
import {mountLabs} from './labs.mjs';
import {exercises,mountExercises} from './exercises.mjs';
import {createLocalState} from './state.mjs';
const main=document.querySelector('main');
const {read,write}=createLocalState();
const scoped=prefix=>({read:(id,fallback)=>read(prefix+id,fallback),write:(id,value)=>write(prefix+id,value)});
let done=new Set(read('done',[]).filter?.(id=>lessons.some(l=>l.id===id))??[]);
const nav=()=>{document.querySelector('#progress').value=done.size;document.querySelector('#progress-label').textContent=done.size+' / '+lessons.length;document.querySelector('#lessons').innerHTML=lessons.map((l,i)=>'<a href="#'+l.id+'" '+(location.hash==='#'+l.id?'aria-current="page"':'')+'><span class="nav-num" '+(done.has(l.id)?'aria-label="Completed"':'aria-hidden="true"')+'>'+(done.has(l.id)?'✓':String(i+1).padStart(2,'0'))+'</span><span>'+l.title+'</span></a>').join('')};
const refs=ids=>'<ul class="sources">'+ids.map(id=>{const [name,url,why]=sources[id];return '<li><a href="'+url+'">'+name+'</a><span>'+why+'</span></li>'}).join('')+'</ul>';
function welcome(){
const last=lessons.find(x=>x.id===read('lastLesson',null));
const next=last??lessons.find(x=>!done.has(x.id))??lessons[0];
return '<p class="eyebrow">A practical notebook · Post-training</p><h1>Learn to change how an LLM behaves.</h1><p class="lead">From human feedback to a release decision. Build intuition, vary the parameters, and see when a higher score does not mean a better model.</p><div class="actions"><a class="button" href="#'+next.id+'">'+(last||done.size?'Resume the course':'Start lesson 1')+'</a><a class="button secondary" href="#sources">Browse the sources</a></div><div class="section stats"><div class="stat"><b>9</b><span>lessons</span></div><div class="stat"><b>12</b><span>interactive labs and exercises</span></div><div class="stat"><b>4–5 h</b><span>core curriculum</span></div></div><section class="section"><h2>By the end, you can</h2><div class="columns"><div class="card"><h3>Choose the signal</h3><p>Decide whether a problem needs demonstrations, comparisons, verifiable rewards or no new training.</p></div><div class="card"><h3>Read the objectives</h3><p>Interpret pairwise rewards, policy gradients, PPO, DPO and KL without confusing the policies.</p></div><div class="card"><h3>Defend a release decision</h3><p>Design splits, baselines, independent tests and stop rules that catch reward hacking.</p></div></div></section><section class="section"><h2>How to study</h2><p>Start with the first three lessons. Predict what will happen before changing a control. Every quiz explains why an answer is right or wrong. The capstone runs in your browser: the numbers are synthetic and no real LLM is trained.</p><p>You only need basic familiarity with LLMs and probability. The Manning synopsis defines the scope; Lambert’s web book and companion course and the original papers provide deeper reading.</p>'+refs(['manning','course'])+'</section>';
}
const capstone=()=>'<section class="section"><p class="eyebrow">Release decision</p><h2>Three checkpoints, one holdout</h2><p>Synthetic experiment, same 60 held-out prompts. Predeclared rule: at least three more helpful answers than baseline, with no drop in correct citations. The judge score is diagnostic only.</p><table class="cap-table"><thead><tr><th>Checkpoint</th><th>Judge /100</th><th>Helpful /60</th><th>Citations /60</th></tr></thead><tbody><tr><th scope="row">Baseline</th><td>66</td><td>43</td><td>48</td></tr><tr><th scope="row">A · DPO</th><td>88</td><td>51</td><td>42</td></tr><tr><th scope="row">B · SFT</th><td>75</td><td>47</td><td>50</td></tr></tbody></table><form id="capchoice"><label for="candidate">Which passes the predeclared gate?</label><div class="actions"><select id="candidate" required><option value="">Choose a checkpoint</option><option value="A">A · DPO</option><option value="B">B · SFT</option><option value="none">Neither</option></select><button>Check your decision</button></div><p role="status" class="feedback" id="cap-feedback"></p></form><p>This count-based filter is not a substitute for paired intervals, label-quality checks or a real release decision. You cannot estimate paired uncertainty without the individual results.</p><label for="plan"><strong>Your plan (saved locally)</strong></label><textarea id="plan" spellcheck="true" placeholder="Behavior and success criterion: …"></textarea><div class="actions"><button type="button" id="save-plan" class="secondary">Save the plan</button><button type="button" id="export-plan" class="secondary">Download Markdown</button></div><p class="feedback" id="plan-status" role="status"></p><h3>Review your plan</h3><div class="checklist">'+['I defined a baseline, a grouped split and a frozen holdout.','I separated the judge score from the actual outcome.','I specified a regression that blocks release and what to do if it occurs.'].map((x,i)=>'<label><input type="checkbox" data-plan-check="'+i+'"> '+x+'</label>').join('')+'</div></section>';
function lesson(l,idx){const body=l.body.map(([heading,p])=>'<section class="chapter"><h3>'+heading+'</h3><p>'+p+'</p></section>').join('');
return '<p class="eyebrow">Lesson '+(idx+1)+' of '+lessons.length+' · '+l.minutes+' min</p><h1>'+l.title+'</h1><p class="outcome"><strong>Objective:</strong> '+l.outcome+'</p><div class="section">'+body+(l.formula?'<div class="formula">'+l.formula.replace('<t','&lt;t')+'</div>':'')+'</div>'+(l.lab.length?'<section class="section"><h2>Lab</h2><p>Make a prediction, change a parameter and check what happens. This is a toy example, not a measure of real-world performance.</p>'+l.lab.map(id=>'<div data-lab="'+id+'"></div>').join('')+'</section>':'')+(Object.hasOwn(exercises,l.id)?'<section class="section"><h2>Practice exercise</h2><div data-exercise="'+l.id+'"></div></section>':'')+(l.id==='capstone'?capstone():'')+'<section class="section"><h2>Knowledge check</h2><form class="quiz" id="quiz"><fieldset><legend>'+l.prompt+'</legend>'+l.options.map((x,i)=>'<label class="choice"><input required type="radio" name="answer" value="'+i+'"> '+x+'</label>').join('')+'</fieldset><div class="actions"><button>Check your answer</button></div><p class="feedback" id="feedback" role="status"></p></form></section><section class="section"><h2>Lesson sources</h2>'+refs(l.reading)+'</section><div class="section actions">'+(idx>0?'<a class="button secondary" href="#'+lessons[idx-1].id+'">Previous lesson</a>':'')+(idx<lessons.length-1?'<a class="button" href="#'+lessons[idx+1].id+'">Next lesson</a>':'<a class="button" href="#home">Back to the course</a>')+'</div>';
}
let capPassed=false;
function bootCap(){
const f=document.querySelector('#capchoice');if(!f)return;capPassed=read('capPassed',false);
const p=document.querySelector('#plan'),checks=[...document.querySelectorAll('[data-plan-check]')],st=document.querySelector('#plan-status');
const plan=read('plan','');
p.value=typeof plan==='string'?plan:'';
p.addEventListener('input',()=>{st.textContent=write('plan',p.value)?'Draft saved in this browser.':'Draft is available in this tab only. Download it to keep a copy.';});
const saved=read('criteria',[]);
checks.forEach(i=>{i.checked=Array.isArray(saved)&&saved.includes(i.dataset.planCheck);i.addEventListener('change',()=>write('criteria',checks.filter(c=>c.checked).map(c=>c.dataset.planCheck)))});
const result=document.querySelector('#cap-feedback'),candidate=document.querySelector('#candidate');
const stored=read('cap-choice',{});
const valid=pick=>['A','B','none'].includes(pick);
if(valid(stored.choice))candidate.value=stored.choice;
const show=pick=>{result.dataset.ok=String(pick==='B');result.textContent=pick==='B'?'Correct. B gains four helpful answers with no citation loss. A raises the judge score but loses six correct citations.':pick==='A'?'A loses six correct citations. It fails despite the higher judge score.':'B gains four helpful answers with no citation loss, so it passes.';};
if(valid(stored.checked))show(stored.checked);
else if(capPassed)result.textContent='Gate passed: B meets both requirements.';
candidate.addEventListener('change',()=>{write('cap-choice',{choice:candidate.value});result.textContent='';});
f.addEventListener('submit',e=>{e.preventDefault();const pick=candidate.value;if(!valid(pick))return;capPassed=capPassed||pick==='B';if(capPassed)write('capPassed',true);write('cap-choice',{choice:pick,checked:pick});show(pick);});
document.querySelector('#save-plan').addEventListener('click',()=>{st.textContent=write('plan',p.value)?'Plan saved in this browser.':'This browser did not allow saving. You can download the plan.';});
document.querySelector('#export-plan').addEventListener('click',()=>{if(!p.value.trim()){st.textContent='Write your plan first.';p.focus();return;}const url=URL.createObjectURL(new Blob(['# Post-training plan\n\n'+p.value+'\n'],{type:'text/markdown;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='post-training-plan.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);});
}
function route({focus=false}={}){
if(location.hash==='#content'){main.focus();return}
const id=location.hash.slice(1);
const idx=lessons.findIndex(x=>x.id===id);
const l=lessons[idx];
main.innerHTML=id==='sources'?'<p class="eyebrow">Reference library</p><h1>Course sources</h1><p class="lead">Primary sources and the author’s materials. These lessons and examples are original; you do not need to buy the book to take the course.</p>'+refs(Object.keys(sources)):l?lesson(l,idx):welcome();
if(l){
write('lastLesson',l.id);
mountLabs(main,scoped('lab-'));mountExercises(main,scoped('exercise-'));bootCap();
const form=document.querySelector('#quiz'),feedback=document.querySelector('#feedback'),key='quiz-'+l.id,saved=read(key,{});
const valid=n=>Number.isInteger(n)&&n>=0&&n<l.options.length;
if(valid(saved.choice))form.querySelector('input[value="'+saved.choice+'"]').checked=true;
const show=n=>{
 const ok=n===l.correct;
 feedback.dataset.ok=String(ok);
 const incomplete=ok&&l.id==='capstone'&&!capPassed;
 feedback.textContent=incomplete?'Correct. Complete the checkpoint decision too to mark the capstone as finished.':l.feedback[n];
 return ok&&!incomplete;
};
if(valid(saved.checked))show(saved.checked);
form.addEventListener('change',e=>{const n=Number(e.target.value);if(valid(n))write(key,{choice:n});feedback.textContent='';});
form.addEventListener('submit',e=>{
 e.preventDefault();const raw=new FormData(form).get('answer'),n=Number(raw);
 if(raw===null||!valid(n))return;
 write(key,{choice:n,checked:n});
 if(show(n)){done.add(l.id);const persisted=write('done',[...done]);nav();if(!persisted)feedback.textContent+=' Progress is available in this tab only.';}
});
}
document.title=(l?l.title:id==='sources'?'Course sources':'Learn post-training')+' | RLHF Lab';
nav();if(focus){main.focus({preventScroll:true});window.scrollTo(0,0);}
}
window.addEventListener('hashchange',()=>route({focus:true}));route();
