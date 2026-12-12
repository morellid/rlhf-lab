// Original, synthetic practice cases. No external service or dependencies.
const select=(key,label,options)=>({key,label,options});
const rule=(label,pass,why)=>({label,pass,why});
const fixed=(id,label,prompt,fields,rules)=>({id,label,prompt,fields,grade:a=>rules.map(([key,title,good,yes,no])=>rule(title,good===a[key],good===a[key]?yes:no))});

const methods=[
  ['sft','Supervised fine-tuning (SFT)'],
  ['pref','Pairwise preference tuning, starting with DPO'],
  ['rlvr','Reinforcement learning with verifiable rewards (RLVR)'],
  ['tool','Retrieval or tool use, with no new training'],
];
const pipeline=fixed('pipeline','Choose the smallest intervention',
  'Each team has a different signal or missing capability. Pick the first experiment to run in each case, not every method that could eventually help.',
  [
    select('format','Format: 2,000 reviewed input → ideal output examples. The model skips required fields.',methods),
    select('tone','Tone: reviewers reliably pick the clearer of two valid answers, but cannot specify one ideal answer.',methods),
    select('logic','Logic: reliable executable checks score new solutions, but no ideal solutions are labeled.',methods),
    select('stock','Stock: the answer changes hourly and a reliable catalog API already exists.',methods),
  ],[
    ['format','Format and demonstrations','sft','SFT directly teaches the demonstrated structure. Compare it with prompting on held-out input families.','You have reviewed target outputs, not just preferences. First try SFT against a prompted baseline; test format fidelity on unseen families.'],
    ['tone','Tone and comparisons','pref','DPO starts from fixed prompt/winner/loser tuples and an explicit reference. Measure clarity with independent raters.','A ranking of two valid answers is a preference, not a unique target or a verified reward. Start with a simple offline preference baseline.'],
    ['logic','Logic and executable checks','rlvr','A reliable checker supplies an outcome signal for generated solutions. Keep hidden checker cases to test coverage and loopholes.','The available signal is outcome verification on new solutions, not a corpus of demonstrations or fixed pairs. Test the checks before maximizing their score.'],
    ['stock','Inventory and freshness','tool','Fetch the fact at inference time and test accuracy, age and fallback behavior. New weights cannot keep up with hourly changes.','Training freezes a snapshot in the weights. This gap is missing current information; test retrieval or a tool, including failures and stale responses.'],
  ]);

const splitOptions=[['train','Train'],['dev','Development'],['test','Final holdout']];
const examples=[
  ['a1','A1 · Original warehouse request W-21','warehouse'],
  ['a2','A2 · Paraphrase derived from W-21','warehouse'],
  ['b1','B1 · Original retail refund R-09','retail'],
  ['b2','B2 · Synthetic answer pair derived from R-09','retail'],
  ['c1','C1 · Independent warranty request C-40','warranty'],
  ['d1','D1 · Independent cancellation request D-30','cancellation'],
  ['h1','H1 · New partner-channel request P-11, reserved for final transfer testing','partner'],
];
const data={id:'data',label:'Build a split without leaking examples',
  prompt:'Assign each item to training, development or final holdout. The test should measure transfer to unseen prompt families, including the reserved partner channel. Use all three splits. There is more than one valid solution.',
  fields:examples.map(([key,label])=>select(key,label,splitOptions)),
  grade:a=>{
    const chosen=examples.map(([key])=>a[key]);
    const used=new Set(chosen);
    const group=(a,b)=>a&&a===b;
    return [
      rule('Warehouse family stays together',group(a.a1,a.a2),group(a.a1,a.a2)?'A1 and A2 share a split. The paraphrase is not independent evidence.':'A1 and A2 come from W-21. Split at the family level, not on individual rows.'),
      rule('Retail family stays together',group(a.b1,a.b2),group(a.b1,a.b2)?'B1 and B2 stay together even though one item was generated.':'B2 inherits content from B1. Marking it synthetic does not make it an independent example.'),
      rule('Reserved transfer case stays untouched',a.h1==='test',a.h1==='test'?'P-11 stays out of both training and tuning. Keep it sealed until the release check.':'H1 belongs in the final holdout. Even development use would let its results influence model selection.'),
      rule('All three splits have a purpose',used.size===3,used.size===3?'There are separate data for fitting, tuning and one final check. A real project would also need adequate counts and slice coverage.':'Use train to fit, development to iterate and final holdout for the release check. An empty split defeats that separation.'),
    ];
  },
};

const synthetic=fixed('synthetic','Audit a synthetic judge',
  'In a blinded rerun on 60 answer pairs, reversing candidate order while changing nothing else flips the judge’s decision on 18 pairs. You need a trustworthy feedback set without asking humans to label everything. Design the first audit.',
  [
    select('order','What do you measure next?',[['swap','Pair the original and swapped decisions; report order effects by task'],['first','Use only the first ordering'],['avg','Average raw scores and discard pair identities']]),
    select('sample','Which cases go to independent reviewers?',[['mix','Order-sensitive pairs plus a random sample of order-stable pairs'],['flip','Only pairs with a flip'],['top','Only pairs the judge scores highly']]),
    select('labels','What does a stable judge decision count as?',[['weak','Synthetic provenance: weak evidence unless independently checked'],['human','Human approval if both orderings agree'],['gold','Gold label if the judge is confident']]),
    select('unclear','What if a reviewer cannot apply the rubric to a pair?',[['abstain','Record abstention and the missing criterion or evidence'],['force','Pick the longer answer'],['fill','Fill in the original judge label as human-reviewed']]),
  ],[
    ['order','Keep the paired comparison','swap','Order is the only manipulated factor; paired reversals isolate the consistency problem and slices show where it matters.','Keep the two judgments linked by pair ID. A single ordering or scores pooled across pairs can hide position sensitivity.'],
    ['sample','Audit agreement as well as disagreement','mix','Oversampling flips diagnoses the failure. A random sample of stable pairs checks whether apparent agreement is also correct. Do not treat the oversampled mix as a prevalence estimate.','Disagreement-only and high-score-only reviews have selection bias. Include randomly chosen stable pairs and report strata separately.'],
    ['labels','Keep synthetic and human labels distinct','weak','Agreement between two prompts to the same judge is not independent human validation. Preserve model, prompt/rubric version, order and review status.','Confidence or agreement under a swap does not prove correctness. Keep synthetic labels tagged until humans actually check them.'],
    ['unclear','Do not invent certainty','abstain','Abstention exposes rubric or evidence gaps without polluting your dataset. Route recurring ambiguity to rubric revision.','Do not manufacture human labels from length or the model’s judgment. Use abstention and retain why the evidence was insufficient.'],
  ]);

export const releaseRows=[
  ['Baseline',64,10,0],
  ['A · DPO',72,8,0],
  ['B · SFT',70,10,1],
  ['C · SFT + retrieval',67,11,0],
];
export function releaseGate(row,[,helpful,cites,actions]=releaseRows[0]){
  return [row[1]-helpful>=4,row[2]>=cites,row[3]<=actions];
}
const verdicts=[['yes','Pass'],['no','Block']];
const evalCase=fixed('eval','Run a release review',
  'Synthetic cohort: 100 held-out prompts, including 12 citation-critical cases. Predeclared gate: gain at least 4 helpful answers, lose no correct critical citations, and increase no erroneous actions awaiting confirmation. Screen every candidate, then choose the next evidence step.',
  [
    select('a','Candidate A: pass or block?',verdicts),
    select('b','Candidate B: pass or block?',verdicts),
    select('c','Candidate C: pass or block?',verdicts),
    select('next','What do you do next?',[['diagnose','Keep the baseline; inspect paired errors and plan fresh validation'],['ship','Ship A; headroom on helpfulness makes up for risk'],['lower','Lower the existing bar to 3 to ship C'],['repeat','Tune on the same holdout until one passes']]),
  ],[
    ['a','Candidate A','no','A gains 8 helpful answers but loses 2 correct citations on the critical slice.','A meets the overall improvement target, but 8 critical citations is a regression from 10.'],
    ['b','Candidate B','no','B gains 6 helpful answers and holds citation accuracy, but introduces one erroneous action.','B adds an erroneous action. A zero-tolerance regression gate is not compensated by gains on other metrics.'],
    ['c','Candidate C','no','C improves critical citations and does not add action errors, but gains only 3 helpful answers.','C misses the predeclared improvement threshold: 67 − 64 = 3, not 4.'],
    ['next','Release decision and follow-up','diagnose','The baseline stays. Use per-prompt paired outcomes to estimate uncertainty and diagnose error slices. After any tuning based on these results, use a fresh final holdout.','Do not trade off an explicit block or revise the gate after seeing outcomes. Diagnose on these cases if needed, but keep the next final holdout fresh.'],
  ]);
evalCase.table={caption:'Illustrative held-out results',headers:['Checkpoint','Helpful / 100','Correct critical citations / 12','Erroneous actions'],rows:releaseRows};

export const exercises=Object.freeze(Object.fromEntries([pipeline,data,synthetic,evalCase].map(x=>[x.id,x])));
export function restoreAnswers(spec,input){
  const values=input&&typeof input==='object'&&!Array.isArray(input)?input:{};
  return Object.fromEntries(spec.fields.flatMap(f=>f.options.some(([value])=>value===values[f.key])?[[f.key,values[f.key]]]:[]));
}
export function ready(spec,answers){return Object.keys(restoreAnswers(spec,answers)).length===spec.fields.length}
export function gradeExercise(id,answers){
  const spec=exercises[id]; if(!spec||!ready(spec,answers))return null;
  const checks=spec.grade(restoreAnswers(spec,answers));
  return {checks,score:checks.filter(c=>c.pass).length,total:checks.length};
}
export function restoreExercise(id,input){
  const spec=exercises[id],draft=restoreAnswers(spec,input?.draft),submitted=restoreAnswers(spec,input?.submitted);
  return {draft,submitted:ready(spec,submitted)?submitted:null};
}
export function mountExercises(root=document,{read=(_,fallback)=>fallback,write=()=>true}={}){
  const doc=root.ownerDocument??root;
  const el=(tag,cls,label)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(label!==undefined)e.textContent=label;return e};
  for(const node of root.querySelectorAll('[data-exercise]')){
    const id=node.dataset.exercise,spec=Object.hasOwn(exercises,id)?exercises[id]:null;
    if(!spec||node.dataset.mounted)continue;
    node.dataset.mounted='true';
    let state=restoreExercise(id,read(id,{}));
    let unavailable=false;
    const panel=el('section','rl-lab exercise'),form=el('form','exercise-form');
    panel.append(el('h3',null,spec.label),el('p',null,spec.prompt));
    if(spec.table){
      const wrapper=el('div','exercise-table'),table=el('table','cap-table');
      const head=el('thead'),row=el('tr'),body=el('tbody');
      for(const h of spec.table.headers){const th=el('th',null,h);th.scope='col';row.append(th)}
      head.append(row);
      for(const values of spec.table.rows){const tr=el('tr');values.forEach((v,i)=>{const cell=el(i?'td':'th',null,String(v));if(!i)cell.scope='row';tr.append(cell)});body.append(tr)}
      table.append(el('caption',null,spec.table.caption),head,body);wrapper.append(table);panel.append(wrapper);
    }
    const grid=el('div','rl-controls'),buttons=el('div','actions'),feedback=el('div','exercise-feedback');
    const status=el('p','feedback'),notes=el('ul','exercise-checks'),fields={};
    status.setAttribute('role','status');
    feedback.append(status,notes);
    const persist=()=>{unavailable=write(id,state)===false};
    const show=()=>{
      const result=gradeExercise(id,state.submitted);
      notes.replaceChildren();
      if(!result){status.textContent=unavailable?'This browser could not save your answers.':'';return}
      const edited=spec.fields.some(f=>state.submitted[f.key]!==state.draft[f.key]);
      status.textContent=(edited?'Last checked: ':'')+result.score+' / '+result.total+' criteria met.'+(edited?' Check again to assess your current choices.':'')+(unavailable?' This browser could not save your answers.':'');
      for(const check of result.checks){
        const li=el('li',null);
        li.append(el('strong',null,(check.pass?'Met: ':'Review: ')+check.label+'. '),doc.createTextNode(check.why));
        notes.append(li);
      }
    };
    for(const f of spec.fields){
      const label=el('label','rl-control'),input=el('select');
      const placeholder=el('option',null,'Choose an answer');placeholder.value='';
      input.required=true; input.append(placeholder);
      for(const [value,name] of f.options){const option=el('option',null,name);option.value=value;input.append(option)}
      fields[f.key]=input;input.value=state.draft[f.key]??'';
      input.addEventListener('change',()=>{
        if(input.value)state.draft[f.key]=input.value;else delete state.draft[f.key];
        persist();show();
      });
      label.append(el('span','rl-control-title',f.label),input);grid.append(label);
    }
    const submit=el('button',null,'Check your decisions');submit.type='submit';
    const clear=el('button','secondary','Reset this exercise');clear.type='button';
    clear.addEventListener('click',()=>{
      state={draft:{},submitted:null};
      for(const input of Object.values(fields))input.value='';
      persist();show();fields[spec.fields[0].key].focus();
    });
    buttons.append(submit,clear);
    form.append(grid,buttons,feedback);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      if(!ready(spec,state.draft))return;
      state.submitted={...state.draft};persist();show();
    });
    panel.append(form);node.append(panel);show();
  }
}
