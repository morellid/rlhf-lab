import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalState,normalizeLabValues} from '../dist/state.mjs';

const mock=(entries=[])=>{
  const data=new Map(entries);
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
};

test('reopens quiz, draft and lab state and preserves the previous key prefix',()=>{
  const storage=mock([['rlhf-done','["reward"]']]);
  const a=createLocalState(()=>storage);
  assert.deepEqual(a.read('done',[]),['reward']);
  assert.equal(a.write('quiz-reward',{choice:2,checked:2}),true);
  assert.equal(a.write('lab-bt',{a:2.4,w:'B'}),true);
  assert.equal(a.write('plan','Freeze the holdout.'),true);
  const reopened=createLocalState(()=>storage);
  assert.deepEqual(reopened.read('quiz-reward',null),{choice:2,checked:2});
  assert.deepEqual(reopened.read('lab-bt',null),{a:2.4,w:'B'});
  assert.equal(reopened.read('plan',''),'Freeze the holdout.');
});

test('missing, corrupt or blocked browser storage does not break the course',()=>{
  const bad=createLocalState(()=>mock([['rlhf-bad','{broken']]));
  assert.equal(bad.read('bad','default'),'default');
  const blocked=createLocalState(()=>{throw Error('Storage blocked');});
  assert.equal(blocked.read('plan',''),'');
  assert.equal(blocked.write('plan','Available in this tab'),false);
  assert.equal(blocked.read('plan',''),'Available in this tab');
});

test('invalid saved controls independently fall back to valid defaults',()=>{
  const controls=[{key:'a',min:0,max:4,step:.1,value:1},{key:'pick',options:[['A','A'],['B','B']],value:'A'}];
  assert.deepEqual(normalizeLabValues(controls,{a:1.6,pick:'B',extra:12}),{a:1.6,pick:'B'});
  assert.deepEqual(normalizeLabValues(controls,{a:1.64,pick:'Z'}),{a:1,pick:'A'});
  assert.deepEqual(normalizeLabValues(controls,{a:Infinity,pick:null}),{a:1,pick:'A'});
});
