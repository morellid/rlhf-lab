import test from 'node:test';
import assert from 'node:assert/strict';
import {exercises,gradeExercise,ready,releaseGate,releaseRows,restoreExercise} from '../dist/exercises.mjs';

const pipeline={format:'sft',tone:'pref',logic:'rlvr',stock:'tool'};
const data={a1:'train',a2:'train',b1:'dev',b2:'dev',c1:'train',d1:'dev',h1:'test'};
const synthetic={order:'swap',sample:'mix',labels:'weak',unclear:'abstain'};
const evalAnswer={a:'no',b:'no',c:'no',next:'diagnose'};
for(const [id,answers] of Object.entries({pipeline,data,synthetic,eval:evalAnswer})){
  test(id+': fully justified result, incomplete answers ungraded',()=>{
    const result=gradeExercise(id,answers);
    assert.equal(result.score,result.total);
    assert.ok(result.checks.every(c=>c.why.length>25));
    assert.equal(gradeExercise(id,{}),null);
  });
}
test('pipeline: swapping interventions fails the matching criteria',()=>{
  const results=gradeExercise('pipeline',{...pipeline,tone:'sft',stock:'rlvr'});
  assert.deepEqual(results.checks.map(c=>c.pass),[true,false,true,false]);
});
test('data: two leaks are detected despite three nonempty splits',()=>{
  const result=gradeExercise('data',{...data,a2:'dev',b2:'test'});
  assert.deepEqual(result.checks.map(c=>c.pass),[false,false,true,true]);
});
test('data: holdout cannot be used for development; splits need proper roles',()=>{
  const result=gradeExercise('data',{...data,h1:'dev'});
  assert.deepEqual(result.checks.map(c=>c.pass),[true,true,false,false]);
  assert.equal(gradeExercise('data',{...data,a1:'dev',a2:'dev',b1:'train',b2:'train'}).score,4);
});
test('synthetic: agreement of a judge is not independent human evidence',()=>{
  const result=gradeExercise('synthetic',{...synthetic,sample:'flip',labels:'human',unclear:'fill'});
  assert.deepEqual(result.checks.map(c=>c.pass),[true,false,false,false]);
});
test('eval: table rules reject all candidates for distinct reasons',()=>{
  assert.deepEqual(releaseRows.slice(1).map(row=>releaseGate(row)),[
    [true,false,true],[true,true,false],[false,true,true],
  ]);
  assert.equal(gradeExercise('eval',{...evalAnswer,b:'yes',next:'lower'}).score,2);
});
test('state restore: whitelist options; preserve stale but valid feedback; drop incomplete submissions',()=>{
  assert.deepEqual(restoreExercise('pipeline',{draft:{format:'pref',extra:'tool',stock:'invalid'},submitted:pipeline}),{
    draft:{format:'pref'},submitted:pipeline,
  });
  assert.deepEqual(restoreExercise('pipeline',{draft:['format','sft'],submitted:{format:'sft'}}),{draft:{},submitted:null});
  assert.equal(ready(exercises.pipeline,{...pipeline,stock:'bad'}),false);
});
