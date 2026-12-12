// RLHF Lab: deterministic, synthetic classroom models. No third-party code.
import {normalizeLabValues} from "./state.mjs";
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const sigmoid=x=>x>=0?1/(1+Math.exp(-x)):Math.exp(x)/(1+Math.exp(x));
const softplus=x=>Math.max(0,x)+Math.log1p(Math.exp(-Math.abs(x)));
const logit=p=>Math.log(p)-Math.log1p(-p);
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
export function bt(a,b,winner='A') {
  const delta=a-b;
  return {p:sigmoid(delta),loss:softplus(winner==='A'?-delta:delta)};
}
export function pg(p,rA,rB,baseline,pick='A',step=.1) {
  // Scores d log π(a) / d θ, with θ = logit P(A).
  const isA=pick==='A', adv=(isA?rA:rB)-baseline;
  const sample=adv*(isA?1-p:-p);
  return {adv,sample,expected:p*(1-p)*(rA-rB),after:sigmoid(logit(p)+step*sample)};
}
export function ppo(p,pOld,adv,eps) {
  const ratio=p/pOld,clipped=clamp(ratio,1-eps,1+eps);
  const raw=ratio*adv,bounded=clipped*adv;
  return {ratio,clipped,raw,bounded,objective:Math.min(raw,bounded),active:bounded<raw};
}
export function dpo(p,pRef,beta,winner='A') {
  // Binary conditional policy: log P(A) - log P(B) = logit P(A).
  const delta=logit(p)-logit(pRef),margin=beta*delta*(winner==='A'?1:-1);
  return {delta,margin,p:sigmoid(margin),loss:softplus(-margin)};
}
export function klChoice(pRef,rA,rB,beta) {
  // Exact optimizer of E[r] - beta KL(π||πref), beta>0, 0<pRef<1.
  const p=sigmoid(logit(pRef)+(rA-rB)/beta);
  const kl=(p===0?0:p*(Math.log(p)-Math.log(pRef)))+(p===1?0:(1-p)*(Math.log1p(-p)-Math.log1p(-pRef)));
  const reward=p*rA+(1-p)*rB;
  return {p,kl,reward,objective:reward-beta*kl};
}
export function grpo(rewards) {
  const avg=mean(rewards),std=Math.sqrt(mean(rewards.map(r=>(r-avg)**2)));
  return {avg,std,adv:rewards.map(r=>std===0?0:(r-avg)/std)};
}
export function verify(answer,mode='strict') {
  // Toy task: return only the numeral 17. Loose = intentionally bad teaching example.
  return mode==='strict'?answer.trim()==='17':answer.includes('17');
}
export function wilson(k,n,z=1.959963984540054) {
  if(!Number.isInteger(k)||!Number.isInteger(n)||n<=0||k<0||k>n) throw new RangeError('0 ≤ k ≤ n, n > 0');
  const p=k/n,d=1+z*z/n;
  const center=(p+z*z/(2*n))/d;
  const half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/d;
  return {p,lo:clamp(center-half,0,1),hi:clamp(center+half,0,1)};
}
export function evaluation(reused,n,cleanAccuracy=.60,reusedAccuracy=.95) {
  // Simulated EXPECTED contaminated rate, not an actual observed evaluation.
  const measured=cleanAccuracy+(reusedAccuracy-cleanAccuracy)*reused;
  const clean=wilson(Math.round(cleanAccuracy*n),n);
  return {measured,clean,delta:measured-cleanAccuracy};
}
const pct=x=>new Intl.NumberFormat('en',{style:'percent',maximumFractionDigits:1}).format(x);
const fmt=x=>new Intl.NumberFormat('en',{maximumFractionDigits:3}).format(x);
const range=(key,label,min,max,step,value)=>({key,label,min,max,step,value});
const select=(key,label,value,options)=>({key,label,value,options});
const labs={
  bt:{title:'The probability of a preference', note:'Add 1 to both rewards. The probability and loss should stay the same: only the reward difference matters.',
    controls:[range('a','Reward A',-4,4,.1,1.5),range('b','Reward B',-4,4,.1,.5),select('w','Observed label','A',[['A','A preferred'],['B','B preferred']])],
    run:v=>{const z=bt(v.a,v.b,v.w);return [['P(A preferred)',pct(z.p)],['Loss for observed label',fmt(z.loss)]]}},
  pg:{title:'One REINFORCE update',note:'Change only the baseline. The sample gradient can change sign, but the expected gradient stays the same. This property does not generally hold for an action-dependent baseline.',
    controls:[range('p','Probability of A',.01,.99,.01,.5),range('a','Reward A',-2,2,.1,1),range('b','Reward B',-2,2,.1,0),range('base','Baseline',-2,2,.1,.5),select('pick','Sampled action','A',[['A','A'],['B','B']])],
    run:v=>{const z=pg(v.p,v.a,v.b,v.base,v.pick);return [['Sample advantage',fmt(z.adv)],['Sample gradient',fmt(z.sample)],['Expected gradient',fmt(z.expected)],['P(A) after one step, η = 0.1',pct(z.after)]]}},
  ppo:{title:'PPO clips positive and negative advantages differently',note:'Set the rollout probability to 0.50, the new probability to 0.40, and the advantage to −1. Lower the new probability to 0.25: the surrogate stops improving at −0.8. This does not impose a hard constraint on the final policy, and the lab omits value and entropy terms.',
    controls:[range('p','New policy probability',.01,.99,.01,.75),range('old','Rollout policy probability',.01,.99,.01,.5),range('a','Advantage',-2,2,.1,1),range('eps','Clipping range ε',.05,.5,.05,.2)],
    run:v=>{const z=ppo(v.p,v.old,v.a,v.eps);return [['New / rollout probability ratio',fmt(z.ratio)],['Unclipped surrogate',fmt(z.raw)],['Surrogate with clipped ratio',fmt(z.bounded)],['PPO term to maximize',fmt(z.objective)],['Does clipping change the term?',z.active?'Yes':'No']]}},
  dpo:{title:'What matters is the change from the reference',note:'Switch the observed preference from A to B. Then make the policy and the reference identical: the margin is zero and the loss is ln 2, even if both policies assign more probability to A.',
    controls:[range('p','P(A) under the policy',.01,.99,.01,.7),range('ref','P(A) under the reference',.01,.99,.01,.5),range('beta','β',.1,3,.1,1),select('w','Observed preference','A',[['A','A preferred'],['B','B preferred']])],
    run:v=>{const z=dpo(v.p,v.ref,v.beta,v.w);return [['Change in log-odds',fmt(z.delta)],['Margin: β × signed change',fmt(z.margin)],['Implied P(observed label)',pct(z.p)],['DPO loss',fmt(z.loss)]]}},
  kl:{title:'Reward versus divergence from the reference policy',note:'There are two possible answers, each with a fixed reward. Compare β = 0.2 with β = 3: a larger β keeps the policy closer to the reference, which does not imply better quality as judged by humans.',
    controls:[range('ref','P(A) under the reference',.01,.99,.01,.5),range('a','Reward A',-2,2,.1,1),range('b','Reward B',-2,2,.1,0),range('beta','Divergence penalty β',.1,3,.1,1)],
    run:v=>{const z=klChoice(v.ref,v.a,v.b,v.beta);return [['Optimal P(A)',pct(z.p)],['KL divergence (nats)',fmt(z.kl)],['Expected reward',fmt(z.reward)],['Expected reward minus penalty',fmt(z.objective)]]}},
  rlvr:{title:'A verifier with a loophole',note:'The task is to return only 17. The loose verifier also rewards 117 and contradictory answers. The strict check is right for this exact output contract, but it does not handle equivalent mathematical expressions.',
    controls:[select('answer','Candidate answer','17 but the answer is 99',[['17','17'],['117','117'],['17 but the answer is 99','17 but the answer is 99'],['16','16']]),select('mode','Verifier','loose',[['loose','Contains “17”'],['strict','Is exactly “17”']])],
    run:v=>[['Verifier reward',verify(v.answer,v.mode)?'1':'0'],['Meets the output contract?',verify(v.answer,'strict')?'Yes':'No']]},
  grpo:{title:'The same reward means different things across groups',note:'Make all rewards equal. The group supplies no relative signal, so all advantages are set to zero here. This lab uses population standard deviation and omits clipping, KL, and token-level updates.',
    controls:[range('a','Rollout A',0,1,1,1),range('b','Rollout B',0,1,1,0),range('c','Rollout C',0,1,1,0),range('d','Rollout D',0,1,1,1)],
    run:v=>{const z=grpo([v.a,v.b,v.c,v.d]);return [['Group mean',fmt(z.avg)],['Standard deviation',fmt(z.std)],['Advantage A / B / C / D',z.adv.map(fmt).join(' / ')]]}},
  eval:{title:'A better result or a contaminated test?',note:'The simulation assumes 60% accuracy on unseen examples and 95% on re-used examples. The 95% Wilson interval applies only to the clean simulated test, assumes independent cases, and does not measure bias or leakage.',
    controls:[range('leak','Share of re-used examples (%)',0,80,5,20),range('n','Cases in the clean test',20,500,20,40)],
    run:v=>{const z=evaluation(v.leak/100,v.n);return [['Expected score on the mixed test',pct(z.measured)],['Score on the clean test',pct(z.clean.p)],['95% CI for the clean test',pct(z.clean.lo)+' – '+pct(z.clean.hi)],['Expected inflation',fmt(z.delta*100)+' percentage points']]}},
};
export const labDefinitions=labs;

export function mountLabs(root=document,{read=(_,fallback)=>fallback,write=()=>{}}={}){
  const element=(tag,cls,label)=>{const e=root.ownerDocument?.createElement(tag)??root.createElement(tag);if(cls)e.className=cls;if(label!==undefined)e.textContent=label;return e};
  for(const node of root.querySelectorAll('[data-lab]')){
    const lab=labs[node.dataset.lab]; if(!lab||node.dataset.mounted)continue;
    node.dataset.mounted='true';
    const panel=element('section','rl-lab'),controls=element('div','rl-controls'),out=element('dl','rl-results');
    panel.append(element('h3',null,lab.title),controls,out,element('p','rl-note',lab.note));
    const id=node.dataset.lab,values=normalizeLabValues(lab.controls,read(id,{}));
    const cells=lab.run(values).map(([label,value])=>{
      const row=element('div','rl-result'),dd=element('dd',null,value);
      row.append(element('dt',null,label),dd);out.append(row);return dd;
    });
    out.setAttribute('aria-live','polite');
    const sync=()=>lab.run(values).forEach(([,value],i)=>{if(cells[i].textContent!==value)cells[i].textContent=value});
    for(const c of lab.controls){
      const label=element('label','rl-control'),header=element('span','rl-control-title'),input=element(c.options?'select':'input');
      const current=element('span','rl-value',c.options?'':fmt(values[c.key]));
      current.setAttribute('aria-hidden','true');
      header.append(element('span',null,c.label),current);
      label.append(header);
      if(c.options){
        for(const [key,name] of c.options){const option=element('option',null,name);option.value=key;input.append(option)}
      }else{
        input.type='range';input.min=c.min;input.max=c.max;input.step=c.step;
      }
      input.value=values[c.key];label.append(input);
      if(!c.options)input.setAttribute('aria-valuetext',fmt(values[c.key]));
      const change=()=>{values[c.key]=c.options?input.value:Number(input.value);if(!c.options){current.textContent=fmt(values[c.key]);input.setAttribute('aria-valuetext',current.textContent)}write(id,values);sync()};
      input.addEventListener(c.options?'change':'input',change);
      controls.append(label);
    }
    node.append(panel);
  }
}
